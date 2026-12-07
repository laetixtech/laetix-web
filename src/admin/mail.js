// Email: compose, test, send and the sent log with live delivery status.
import { TEMPLATES, parseRecipients, compose, merge } from '../email/templates.js';
import { $, $$, esc, store, desk, toast, ask, emit, on, session } from './ui.js';

const SAMPLE = { email: 'ada@example.com', name: 'Ada Obi', company: 'Acme Foods', note: 'I had a look at the Acme Foods website on my phone. The menu is hard to read on a small screen, and that is where most of your Instagram visitors arrive.' };
const FIELDS = ['subject', 'preheader', 'eyebrow', 'greeting', 'headline', 'body', 'highlights', 'summary', 'steps', 'ctaLabel', 'ctaUrl', 'secondaryLabel', 'secondaryUrl', 'signoff', 'optOut'];
const EMAIL_RE = /^[^\s@<>,;"]+@[^\s@<>,;"]+\.[^\s@<>,;"]{2,}$/;

let draft = store.get('draft', null) || { template: 'intro', recipients: '', ...structuredClone(TEMPLATES.intro) };
let view = { device: 'desktop', theme: 'light', as: 0 };
export let history = store.get('sent', []);

const save = () => store.set('draft', draft);
const recipients = () => parseRecipients(draft.recipients || '');
const valid = () => recipients().filter((r) => !r.error);
const previewRecipient = () => valid()[view.as] || SAMPLE;

/* ───────── Templates ───────── */
function renderTemplates() {
  $('[data-tpls]').innerHTML = Object.entries(TEMPLATES).map(([id, t]) => `
    <button type="button" role="radio" class="tpl${draft.template === id ? ' is-on' : ''}" aria-checked="${draft.template === id}" data-tpl="${id}">
      <strong>${t.label}</strong><span>${t.hint}</span>
    </button>`).join('');
}

/* ───────── Fields ───────── */
function fillFields() {
  $$('[data-f]').forEach((el) => {
    const v = draft[el.dataset.f];
    if (el.type === 'checkbox') el.checked = !!v; else el.value = v ?? '';
  });
  $('[data-recipients]').value = draft.recipients || '';
  $('[data-test-to]').value = store.get('test-to', '') || desk.sender.testTo || '';
}

/* ───────── Recipients ───────── */
function renderRecipients() {
  const list = recipients();
  $('[data-rcpts]').innerHTML = list.map((r) => r.error
    ? `<li class="bad">${esc(r.raw)} <em>${r.error}</em></li>`
    : `<li><strong>${esc(r.name || r.email)}</strong>${r.name ? ` <span>${esc(r.email)}</span>` : ''}${r.company ? ` <span>· ${esc(r.company)}</span>` : ''}${r.note ? ' <span class="has-note" title="Has a personal note">note</span>' : ''}</li>`).join('');
  const ok = valid();
  const opts = ok.length ? ok : [SAMPLE];
  view.as = Math.min(view.as, opts.length - 1);
  const sel = $('[data-preview-as]');
  sel.innerHTML = opts.map((r, i) => `<option value="${i}">${ok.length ? '' : 'Sample: '}${esc(r.name || r.email)}${r.company ? ` (${esc(r.company)})` : ''}</option>`).join('');
  sel.value = String(view.as);
  const n = ok.length;
  $('[data-send]').textContent = n ? `Send to ${n} ${n === 1 ? 'person' : 'people'}` : 'Send';
}

/** Load recipients from elsewhere (a contact list). */
export function useRecipients(text) {
  draft.recipients = text;
  $('[data-recipients]').value = text;
  save(); renderRecipients(); renderPreview();
}

/* ───────── Preview ───────── */
let timer;
const schedulePreview = () => { clearTimeout(timer); timer = setTimeout(renderPreview, 120); };

export function renderPreview() {
  const r = previewRecipient();
  const mail = compose(draft, r, { forceDark: view.theme === 'dark', forceLight: view.theme === 'light' });
  const frame = $('[data-frame]');
  const y = frame.contentWindow?.scrollY || 0;
  frame.srcdoc = mail.html;
  frame.onload = () => {
    const doc = frame.contentDocument;
    doc.querySelectorAll('a').forEach((a) => { a.target = '_blank'; a.rel = 'noopener'; });
    frame.style.height = `${doc.documentElement.scrollHeight}px`;
    frame.contentWindow.scrollTo(0, y);
  };
  $('[data-pv-from]').textContent = desk.sender.fromName;
  $('[data-pv-from-addr]').textContent = `<${desk.sender.fromLocal}@laetixtechnologies.com>`;
  $('[data-pv-to]').textContent = r.email;
  $('[data-pv-subject]').textContent = mail.subject || '(no subject)';
  $('[data-pv-pre]').textContent = merge(draft.preheader, r);
  $('[data-frame-wrap]').className = `frame-wrap is-${view.device} is-${view.theme}`;
}

/* ───────── API ───────── */
async function api(body) {
  const res = await fetch('/api/send', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-admin-key': desk.key },
    body: JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({}));
  if (res.status === 401) { session.set(''); throw new Error('Your session ended. Lock and sign in again.'); }
  if (!res.ok) throw new Error(data.error || `The server answered ${res.status}.`);
  return data;
}

const send = (messages) => api({ messages, from: `${desk.sender.fromName} <${desk.sender.fromLocal}@laetixtechnologies.com>`, replyTo: desk.sender.replyTo });

/* ───────── Attachments (kept in memory only, never saved) ───────── */
let attachments = []; // { filename, content (base64), size }
const MAX_ATTACH = 3 * 1024 * 1024;
const kb = (n) => (n > 1048576 ? `${(n / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(n / 1024))} KB`);
function renderAttachments() {
  const box = $('[data-attach-list]');
  box.innerHTML = attachments.length
    ? attachments.map((a, i) => `<span class="attach-chip">${esc(a.filename)} <small>${kb(a.size)}</small><button type="button" data-unattach="${i}" aria-label="Remove ${esc(a.filename)}">×</button></span>`).join('')
    : '<span class="muted">No attachments. PDF, images, Word or Excel, up to 3 MB in total.</span>';
}
const readFile = (f) => new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(String(r.result).split(',')[1]); r.onerror = no; r.readAsDataURL(f); });
const withFiles = (m) => (attachments.length ? { ...m, attachments: attachments.map(({ filename, content }) => ({ filename, content })) } : m);

function checkReady() {
  if (!desk.canSend) { toast(desk.statusTitle || 'Sending is off here.', true); return false; }
  if (!String(draft.subject || '').trim()) { toast('Add a subject first.', true); $('[data-f="subject"]').focus(); return false; }
  return true;
}

function logSent(messages, ids, kind) {
  const when = new Date().toISOString();
  const label = TEMPLATES[draft.template]?.label || draft.template;
  history = [...messages.map((m, i) => ({ when, to: m.to, subject: m.subject, template: kind === 'test' ? `${label} (test)` : label, id: ids?.[i], status: 'sent' })), ...history].slice(0, 500);
  store.set('sent', history);
  renderHistory();
  emit('sent', history);
}

/* ───────── Sent log ───────── */
const STATUS = {
  sent: ['Sent', 'is-wait'], queued: ['Queued', 'is-wait'], scheduled: ['Scheduled', 'is-wait'],
  delivered: ['Delivered', 'is-ok'], opened: ['Opened', 'is-ok'], clicked: ['Clicked', 'is-ok'],
  delivery_delayed: ['Delayed', 'is-warn'], bounced: ['Bounced', 'is-bad'], complained: ['Marked spam', 'is-bad'],
  failed: ['Failed', 'is-bad'], canceled: ['Canceled', 'is-bad'], suppressed: ['Suppressed', 'is-bad'],
};
function renderHistory() {
  $('[data-sent-count]').textContent = history.length;
  $('[data-sent-empty]').hidden = history.length > 0;
  const fmt = new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' });
  $('[data-sent-rows]').innerHTML = history.map((h) => {
    const [label, cls] = STATUS[h.status] || STATUS.sent;
    return `<tr><td>${fmt.format(new Date(h.when))}</td><td>${esc(h.to)}</td><td>${esc(h.subject)}</td><td>${esc(h.template)}</td><td><span class="pill ${cls}">${label}</span></td></tr>`;
  }).join('');
}

export async function refreshStatus(quiet = false) {
  const ids = history.filter((h) => h.id && !['delivered', 'opened', 'clicked', 'bounced', 'complained', 'failed'].includes(h.status)).slice(0, 25).map((h) => h.id);
  if (!ids.length) { if (!quiet) toast('Everything is already up to date.'); return; }
  if (!desk.canSend) { if (!quiet) toast('Sign in on the live site to check delivery.', true); return; }
  try {
    const { statuses = {} } = await api({ action: 'status', ids });
    history = history.map((h) => (statuses[h.id] ? { ...h, status: statuses[h.id] } : h));
    store.set('sent', history); renderHistory(); emit('sent', history);
    const bad = history.filter((h) => ids.includes(h.id) && ['bounced', 'complained', 'failed', 'suppressed'].includes(h.status));
    if (!quiet) toast(bad.length ? `${bad.length} email${bad.length > 1 ? 's' : ''} did not arrive. See the Status column.` : 'Delivery status updated.', bad.length > 0);
  } catch (err) { if (!quiet) toast(err.message, true); }
}

/* ───────── Wiring ───────── */
export function initMail() {
  $('[data-tpls]').addEventListener('click', (e) => {
    const b = e.target.closest('[data-tpl]');
    if (!b || b.dataset.tpl === draft.template) return;
    const t = TEMPLATES[b.dataset.tpl];
    const edited = FIELDS.some((f) => draft[f] !== TEMPLATES[draft.template]?.[f]);
    if (edited && !confirm(`Switch to "${t.label}"? Your edits to this message will be replaced.`)) return;
    draft = { ...draft, template: b.dataset.tpl, ...structuredClone(t) };
    delete draft.label; delete draft.hint;
    fillFields(); renderTemplates(); save(); renderPreview();
  });

  $$('[data-f]').forEach((el) => el.addEventListener('input', () => {
    draft[el.dataset.f] = el.type === 'checkbox' ? el.checked : el.value;
    save(); schedulePreview();
  }));
  $('[data-recipients]').addEventListener('input', (e) => { draft.recipients = e.target.value; save(); renderRecipients(); schedulePreview(); });
  $('[data-test-to]').addEventListener('change', (e) => store.set('test-to', e.target.value.trim()));

  $('[data-attach]').addEventListener('change', async (e) => {
    for (const f of [...e.target.files]) {
      const total = attachments.reduce((s, a) => s + a.size, 0) + f.size;
      if (total > MAX_ATTACH) { toast(`${f.name} is too big. Keep attachments under 3 MB in total.`, true); continue; }
      try { attachments.push({ filename: f.name, size: f.size, content: await readFile(f) }); } catch { toast(`Could not read ${f.name}.`, true); }
    }
    e.target.value = ''; renderAttachments();
  });
  $('[data-attach-list]').addEventListener('click', (e) => {
    const i = e.target.closest('[data-unattach]')?.dataset.unattach;
    if (i !== undefined) { attachments.splice(+i, 1); renderAttachments(); }
  });

  let lastText = $('[data-f="body"]');
  $$('input[data-f], textarea[data-f]').forEach((el) => el.addEventListener('focus', () => { if (el.type !== 'checkbox') lastText = el; }));
  $('[data-insert]').addEventListener('mousedown', (e) => e.preventDefault());
  $('[data-insert]').addEventListener('click', (e) => {
    const tag = e.target.closest('[data-tag]')?.dataset.tag;
    if (!tag) return;
    const el = lastText;
    const [a, b] = [el.selectionStart ?? el.value.length, el.selectionEnd ?? el.value.length];
    el.value = el.value.slice(0, a) + tag + el.value.slice(b);
    el.focus(); el.setSelectionRange(a + tag.length, a + tag.length);
    el.dispatchEvent(new Event('input'));
  });

  $('[data-preview-as]').addEventListener('change', (e) => { view.as = +e.target.value; renderPreview(); });
  const seg = (sel, on) => $$(sel).forEach((b) => b.classList.toggle('is-on', b === on));
  $$('[data-device]').forEach((b) => b.addEventListener('click', () => { view.device = b.dataset.device; seg('[data-device]', b); renderPreview(); }));
  $$('[data-theme]').forEach((b) => b.addEventListener('click', () => { view.theme = b.dataset.theme; seg('[data-theme]', b); renderPreview(); }));

  $('[data-copy-html]').addEventListener('click', async () => {
    const { html } = compose(draft, previewRecipient());
    try { await navigator.clipboard.writeText(html); toast('Email HTML copied.'); } catch { toast('Copy failed. Your browser blocked the clipboard.', true); }
  });

  // Test: goes to the address typed next to the button, never a hidden setting.
  $('[data-send-test]').addEventListener('click', async (e) => {
    if (!checkReady()) return;
    const input = $('[data-test-to]');
    const to = input.value.trim();
    if (!EMAIL_RE.test(to)) { toast('Type the address the test should go to.', true); input.focus(); return; }
    store.set('test-to', to);
    const r = previewRecipient();
    const mail = compose(draft, r);
    const btn = e.currentTarget; btn.disabled = true; btn.textContent = 'Sending...';
    try {
      const m = withFiles({ ...mail, to, subject: `[Test] ${mail.subject}`, template: draft.template });
      const data = await send([m]);
      logSent([m], data.ids, 'test');
      toast(`Test sent to ${to}. Not in the inbox in a minute? Check spam or Promotions.`);
      setTimeout(() => refreshStatus(true), 8000);
    } catch (err) { toast(err.message, true); }
    btn.disabled = false; btn.textContent = 'Send test';
  });

  $('[data-send]').addEventListener('click', async (e) => {
    // Grab the button now: after the confirm dialog (an await) e.currentTarget is null,
    // which used to throw silently so nothing was sent.
    const btn = e.currentTarget;
    if (!checkReady()) return;
    const list = recipients();
    const ok = list.filter((r) => !r.error);
    if (!ok.length) { toast('Add at least one email address in step 01.', true); $('[data-recipients]').focus(); return; }
    if (ok.length > 50) { toast('Send at most 50 at a time. Resend\'s free plan allows 100 a day.', true); return; }
    const skipped = list.length - ok.length;
    const go = await ask(
      `Send to ${ok.length} ${ok.length === 1 ? 'person' : 'people'}?`,
      `Subject: "${compose(draft, ok[0]).subject}". Each person gets their own copy with their name filled in.${attachments.length ? ` Attached: ${attachments.map((a) => a.filename).join(', ')}.` : ''}${skipped ? ` ${skipped} line${skipped > 1 ? 's' : ''} without an email address will be skipped.` : ''}`,
      ok.slice(0, 8).map((r) => `${r.name ? `${r.name} · ` : ''}${r.email}`).concat(ok.length > 8 ? [`and ${ok.length - 8} more`] : []),
    );
    if (!go) return;
    btn.disabled = true; btn.textContent = 'Sending...';
    try {
      const messages = ok.map((r) => withFiles({ ...compose(draft, r), template: draft.template }));
      const data = await send(messages);
      logSent(messages, data.ids, 'send');
      toast(`Sent to ${ok.length} ${ok.length === 1 ? 'person' : 'people'}. Delivery status updates in Sent.`);
      setTimeout(() => refreshStatus(true), 10000);
    } catch (err) { toast(err.message, true); }
    btn.disabled = false; renderRecipients();
  });

  $('[data-refresh-status]').addEventListener('click', () => refreshStatus());
  on('sender', () => { renderPreview(); if (!$('[data-test-to]').value) $('[data-test-to]').value = desk.sender.testTo || ''; });
}

export function renderMail() { fillFields(); renderTemplates(); renderRecipients(); renderHistory(); renderPreview(); renderAttachments(); }
export const sentCount = () => history.filter((h) => !/\(test\)$/.test(h.template)).length;
