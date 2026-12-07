// POST /api/send — the mail desk at /admin sends through here.
// Needs two Vercel environment variables: RESEND_API_KEY and ADMIN_PASSWORD.
import { samePassword, safeFrom, resendBatch, sleep, EMAIL_RE, INBOX, DOMAIN } from './_lib.js';

const MAX = 50;

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') return res.status(405).json({ error: 'Use POST.' });

  const { ADMIN_PASSWORD, RESEND_API_KEY } = process.env;
  if (!ADMIN_PASSWORD) return res.status(503).json({ error: 'ADMIN_PASSWORD is not set in Vercel yet.' });
  if (!samePassword(req.headers['x-admin-key'] || '', ADMIN_PASSWORD)) {
    await sleep(900); // slows down guessing
    return res.status(401).json({ error: 'Wrong password.' });
  }

  const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : req.body || {};
  if (body.action === 'ping') return res.json({ ok: true, resend: Boolean(RESEND_API_KEY) });
  if (!RESEND_API_KEY) return res.status(503).json({ error: 'RESEND_API_KEY is not set in Vercel yet.' });

  // Delivery status for the Sent page: { statuses: { id: 'delivered' | 'bounced' | ... } }
  if (body.action === 'status') {
    const ids = (Array.isArray(body.ids) ? body.ids : []).filter((id) => /^[\w-]{8,64}$/.test(id)).slice(0, 25);
    const statuses = {};
    await Promise.all(ids.map(async (id) => {
      const r = await fetch(`https://api.resend.com/emails/${id}`, { headers: { Authorization: `Bearer ${RESEND_API_KEY}` } }).catch(() => null);
      const d = r && r.ok ? await r.json().catch(() => null) : null;
      if (d?.last_event) statuses[id] = d.last_event;
    }));
    return res.json({ ok: true, statuses });
  }

  const messages = Array.isArray(body.messages) ? body.messages : [];
  if (!messages.length) return res.status(400).json({ error: 'No messages to send.' });
  if (messages.length > MAX) return res.status(400).json({ error: `Send at most ${MAX} emails at a time.` });

  const from = safeFrom(body.from);
  const replyTo = EMAIL_RE.test(body.replyTo || '') ? body.replyTo : INBOX;
  const bad = messages.find((m) => !EMAIL_RE.test(m.to || '') || !m.subject || !m.html);
  if (bad) return res.status(400).json({ error: `Check this recipient: ${bad.to || '(missing address)'}. Each email needs an address, a subject and content.` });

  const emails = messages.map((m) => ({
    from,
    to: [m.to],
    subject: String(m.subject).slice(0, 250),
    html: m.html,
    text: m.text || undefined,
    reply_to: replyTo,
    headers: {
      'List-Unsubscribe': `<mailto:${INBOX}?subject=unsubscribe>`,
      'X-Entity-Ref-ID': `${Date.now()}-${Math.random().toString(36).slice(2)}`, // stops Gmail from threading separate sends
    },
    tags: [{ name: 'source', value: 'mail_desk' }, ...(m.template ? [{ name: 'template', value: String(m.template).replace(/[^\w-]/g, '') }] : [])],
  }));

  // Attachments: Resend's batch endpoint can't carry files, so those emails go one by one.
  const files = (m) => (Array.isArray(m.attachments) ? m.attachments : [])
    .filter((a) => a && typeof a.content === 'string' && /^[\w .()+-]{1,120}\.(pdf|png|jpe?g|docx|xlsx)$/i.test(a.filename || ''))
    .slice(0, 5).map((a) => ({ filename: a.filename, content: a.content }));
  if (messages.some((m) => files(m).length)) {
    const size = messages.reduce((s, m) => s + files(m).reduce((t, a) => t + a.content.length, 0), 0);
    if (size > 4_000_000 * Math.max(1, messages.length)) return res.status(413).json({ error: 'Attachments are too big. Keep them under 3 MB.' });
    const ids = [];
    for (let i = 0; i < emails.length; i++) {
      const one = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: { Authorization: `Bearer ${RESEND_API_KEY}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...emails[i], attachments: files(messages[i]) }),
      });
      const d = await one.json().catch(() => ({}));
      if (!one.ok) return res.status(one.status || 502).json({ error: d.message || d.error || `Resend answered ${one.status}.`, ids });
      ids.push(d.id);
      if (i < emails.length - 1) await sleep(250); // stay under Resend's rate limit
    }
    return res.json({ ok: true, ids });
  }

  const r = await resendBatch(emails);
  if (!r.ok) {
    const msg = r.data?.message || r.data?.error || `Resend answered ${r.status}.`;
    const hint = /domain/i.test(msg) ? ` Make sure ${DOMAIN} shows "Verified" in Resend > Domains.` : '';
    return res.status(r.status || 502).json({ error: msg + hint, details: r.data });
  }
  return res.json({ ok: true, ids: (r.data?.data || []).map((d) => d.id) });
}
