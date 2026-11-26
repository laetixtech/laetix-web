// POST /api/contact — the website's "Let's build it right" form.
// Sends the enquiry to the LAETIX inbox (reply goes straight to the visitor) and a short,
// fixed confirmation to the visitor. The confirmation never repeats the visitor's message,
// so the form cannot be used to send someone else's words to a stranger.
import { resendBatch, EMAIL_RE, INBOX, DEFAULT_FROM } from './_lib.js';
import { renderEmail } from '../src/email/render.js';
import { SENDER } from '../src/email/templates.js';

const hits = new Map(); // best-effort limit per warm instance: 5 sends per IP per 10 minutes
function limited(ip) {
  const now = Date.now();
  const list = (hits.get(ip) || []).filter((t) => now - t < 600_000);
  list.push(now); hits.set(ip, list);
  return list.length > 5;
}

const clean = (s, max) => String(s || '').replace(/[\u0000-\u0008\u000B-\u001F\u007F]/g, '').trim().slice(0, max);

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') return res.status(405).json({ error: 'Use POST.' });
  if (!process.env.RESEND_API_KEY) return res.status(503).json({ error: 'not-configured' });

  const b = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : req.body || {};
  if (b.website) return res.json({ ok: true }); // honeypot filled: a bot, pretend it worked

  const ip = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim() || 'unknown';
  if (limited(ip)) return res.status(429).json({ error: 'Too many messages. Please email us directly.' });

  const name = clean(b.name, 80).replace(/https?:\/\/\S+/g, '');
  const email = clean(b.email, 160);
  const company = clean(b.company, 120);
  const needs = clean(b.needs, 200);
  const message = clean(b.message, 5000);
  if (name.length < 2 || !EMAIL_RE.test(email) || message.length < 10) return res.status(400).json({ error: 'Please fill in your name, email and a short message.' });

  const first = name.split(/\s+/)[0];

  const notify = renderEmail({
    subject: `New enquiry: ${name}${company ? ` (${company})` : ''}`,
    preheader: message.slice(0, 120),
    eyebrow: 'Website enquiry',
    headline: `${name.replace(/\*/g, '')} wants to *talk.*`,
    paragraphs: [message],
    summary: [
      { label: 'Name', value: name },
      { label: 'Email', value: email },
      company && { label: 'Business', value: company },
      needs && { label: 'Looking for', value: needs },
      { label: 'Reply', value: 'Just press reply. It goes straight to them.' },
    ].filter(Boolean),
    signature: { name: 'LAETIX website', role: 'Contact form at laetixtechnologies.com' },
  });

  const confirm = renderEmail({
    subject: 'We got your message',
    preheader: 'Thanks for writing to LAETIX. Philip will reply within one working day.',
    eyebrow: 'Message received',
    headline: `Thanks, ${first.replace(/\*/g, '')}. We are *on it.*`,
    greeting: `Hi ${first},`,
    paragraphs: [
      'Thanks for getting in touch with LAETIX Technologies. Your message reached us, and Philip will reply personally within one working day, usually much sooner.',
      'If anything is urgent, you can reach him on WhatsApp right away.',
    ],
    cta: { label: 'Chat on WhatsApp', url: `https://wa.me/${SENDER.whatsapp}` },
    signoff: 'Speak soon,',
    signature: { ...SENDER, photo: true },
  });

  const r = await resendBatch([
    { from: `LAETIX website <${INBOX}>`, to: [INBOX], reply_to: `${name.replace(/[<>",]/g, '')} <${email}>`, subject: `New enquiry: ${name}${company ? ` (${company})` : ''}`, html: notify.html, text: notify.text, tags: [{ name: 'source', value: 'website_form' }] },
    { from: DEFAULT_FROM, to: [email], reply_to: INBOX, subject: 'We got your message', html: confirm.html, text: confirm.text, tags: [{ name: 'source', value: 'website_form_confirm' }] },
  ]);
  if (!r.ok) {
    console.error('Resend error', r.status, JSON.stringify(r.data));
    return res.status(502).json({ error: 'send-failed' });
  }
  return res.json({ ok: true });
}

