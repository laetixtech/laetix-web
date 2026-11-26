import '@fontsource-variable/inter-tight';
import '@fontsource-variable/newsreader/opsz-italic.css';
import '@fontsource-variable/geist-mono';
import './admin.css';
import { TEMPLATES, parseRecipients, compose, merge } from '../email/templates.js';

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const store = {
  get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* private mode */ } },
};
const session = {
  get() { try { return sessionStorage.getItem('laetix-desk-key') || ''; } catch { return ''; } },
  set(v) { try { v ? sessionStorage.setItem('laetix-desk-key', v) : sessionStorage.removeItem('laetix-desk-key'); } catch { /* ignore */ } },
};

const SAMPLE = { email: 'ada@example.com', name: 'Ada Obi', company: 'Acme Foods', note: 'I had a look at the Acme Foods website on my phone. The menu is hard to read on a small screen, and that is where most of your Instagram visitors arrive.' };
const DEFAULT_SENDER = { fromName: 'Philip at LAETIX', fromLocal: 'info', replyTo: 'info@laetixtechnologies.com', testTo: 'info@laetixtechnologies.com' };
const FIELDS = ['subject', 'preheader', 'eyebrow', 'greeting', 'headline', 'body', 'highlights', 'summary', 'steps', 'ctaLabel', 'ctaUrl', 'secondaryLabel', 'secondaryUrl', 'signoff', 'optOut'];

let key = session.get();
let canSend = false;
let sender = { ...DEFAULT_SENDER, ...store.get('laetix-desk-sender', {}) };
let draft = store.get('laetix-desk-draft', null) || { template: 'intro', recipients: '', ...TEMPLATES.intro };
let view = { device: 'desktop', theme: 'light', as: 0 };
let history = store.get('laetix-desk-sent', []);

/* ───────── Sign in ───────── */
async function ping(pw) {
  try {
    const res = await fetch('/api/send', { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-admin-key': pw }, body: JSON.stringify({ action: 'ping' }) });
    const data = await res.json().catch(() => ({}));
    return { status: res.status, data };
  } catch {
    return { status: 0, data: {} };
  }
}

function openDesk(mode) {
  $('[data-login]').hidden = true;
  $('[data-app]').hidden = false;
  const s = $('[data-status]');
  canSend = mode === 'ready';
  s.className = `status is-${mode}`;
  s.textContent = { ready: 'Resend connected', 'no-resend': 'Add RESEND_API_KEY in Vercel', preview: 'Preview only' }[mode];
  s.title = {
    ready: 'Emails send through Resend from your domain.',
    'no-resend': 'The password works, but Vercel has no RESEND_API_KEY yet. You can write and preview; sending is off.',
    preview: 'The sending service is not reachable here (local preview, or ADMIN_PASSWORD not set in Vercel). You can write and preview; sending is off.',
  }[mode];
  renderAll();
}

$('[data-login-form]').addEventListener('submit', async (e) => {
  e.preventDefault();
  const pw = $('#pw').value;
  const err = $('[data-login-err]');
  const btn = e.submitter || $('[data-login-form] button');
  btn.disabled = true; err.textContent = '';
  const r = await ping(pw);
  btn.disabled = false;
  if (r.status === 200) { key = pw; session.set(pw); return openDesk(r.data.resend ? 'ready' : 'no-resend'); }
  if (r.status === 401) { err.textContent = 'That password is not right.'; return; }
  // 404 = no functions (local dev), 503 = ADMIN_PASSWORD missing in Vercel
  err.innerHTML = r.status === 503
    ? 'ADMIN_PASSWORD is not set in Vercel yet. <button type="button" class="link-btn" data-preview-mode>Open in preview mode</button>'
    : 'The sending service is not reachable here. <button type="button" class="link-btn" data-preview-mode>Open in preview mode</button>';
  $('[data-preview-mode]').addEventListener('click', () => openDesk('preview'));
});

$('[data-lock]').addEventListener('click', () => { session.set(''); key = ''; location.reload(); });

/* ───────── Templates ───────── */
function renderTemplates() {
  $('[data-tpls]').innerHTML = Object.entries(TEMPLATES).map(([id, t]) => `
    <button type="button" role="radio" class="tpl${draft.template === id ? ' is-on' : ''}" aria-checked="${draft.template === id}" data-tpl="${id}">
      <strong>${t.label}</strong><span>${t.hint}</span>
    </button>`).join('');
}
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

/* ───────── Fields ───────── */
function fillFields() {
  $$('[data-f]').forEach((el) => {
    const v = draft[el.dataset.f];
    if (el.type === 'checkbox') el.checked = !!v; else el.value = v ?? '';
  });
  $('[data-recipients]').value = draft.recipients || '';
}
$$('[data-f]').forEach((el) => el.addEventListener('input', () => {
  draft[el.dataset.f] = el.type === 'checkbox' ? el.checked : el.value;
  save(); schedulePreview();
}));
$('[data-recipients]').addEventListener('input', (e) => { draft.recipients = e.target.value; save(); renderRecipients(); schedulePreview(); });

let lastText = $('[data-f="body"]');
$$('input[data-f], textarea[data-f]').forEach((el) => el.addEventListener('focus', () => { if (el.type !== 'checkbox') lastText = el; }));
$('[data-insert]').addEventListener('mousedown', (e) => e.preventDefault()); // keep the caret where it was
$('[data-insert]').addEventListener('click', (e) => {
  const tag = e.target.closest('[data-tag]')?.dataset.tag;
  if (!tag) return;
  const el = lastText;
  const [a, b] = [el.selectionStart ?? el.value.length, el.selectionEnd ?? el.value.length];
  el.value = el.value.slice(0, a) + tag + el.value.slice(b);
  el.focus(); el.setSelectionRange(a + tag.length, a + tag.length);
  el.dispatchEvent(new Event('input'));
});

const save = () => store.set('laetix-desk-draft', draft);

/* ───────── Recipients ───────── */
const recipients = () => parseRecipients(draft.recipients || '');
const valid = () => recipients().filter((r) => !r.error);

function renderRecipients() {
  const list = recipients();
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  $('[data-rcpts]').innerHTML = list.map((r) => r.error
    ? `<li class="bad">${esc(r.raw)} <em>${r.error}</em></li>`
    : `<li><strong>${esc(r.name || r.email)}</strong>${r.name ? ` <span>${esc(r.email)}</span>` : ''}${r.company ? ` <span>· ${esc(r.company)}</span>` : ''}${r.note ? ' <span class="has-note" title="Has a personal note">note</span>' : ''}</li>`).join('');
  const ok = valid();
  const sel = $('[data-preview-as]');
  const opts = ok.length ? ok : [SAMPLE];
  view.as = Math.min(view.as, opts.length - 1);
  sel.innerHTML = opts.map((r, i) => `<option value="${i}">${ok.length ? '' : 'Sample: '}${esc(r.name || r.email)}${r.company ? ` (${esc(r.company)})` : ''}</option>`).join('');
  sel.value = String(view.as);
  const n = ok.length;
  $('[data-send]').textContent = n ? `Send to ${n} ${n === 1 ? 'person' : 'people'}` : 'Send';
}
$('[data-preview-as]').addEventListener('change', (e) => { view.as = +e.target.value; renderPreview(); });

/* ───────── Preview ───────── */
const previewRecipient = () => (valid()[view.as] || SAMPLE);
let timer;
function schedulePreview() { clearTimeout(timer); timer = setTimeout(renderPreview, 120); }

function renderPreview() {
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
  $('[data-pv-from]').textContent = sender.fromName;
  $('[data-pv-from-addr]').textContent = `<${sender.fromLocal}@laetixtechnologies.com>`;
  $('[data-pv-to]').textContent = r.email;
  $('[data-pv-subject]').textContent = mail.subject || '(no subject)';
  $('[data-pv-pre]').textContent = merge(draft.preheader, r);
  $('[data-frame-wrap]').className = `frame-wrap is-${view.device} is-${view.theme}`;
}

$$('[data-device]').forEach((b) => b.addEventListener('click', () => { view.device = b.dataset.device; setSeg('[data-device]', b); renderPreview(); }));
$$('[data-theme]').forEach((b) => b.addEventListener('click', () => { view.theme = b.dataset.theme; setSeg('[data-theme]', b); renderPreview(); }));
function setSeg(sel, on) { $$(sel).forEach((b) => b.classList.toggle('is-on', b === on)); }

$('[data-copy-html]').addEventListener('click', async () => {
  const { html } = compose(draft, previewRecipient());
  try { await navigator.clipboard.writeText(html); toast('Email HTML copied.'); } catch { toast('Copy failed. Your browser blocked the clipboard.', true); }
});

/* ───────── Sending ───────── */
async function send(messages) {
  const res = await fetch('/api/send', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-admin-key': key },
    body: JSON.stringify({ messages, from: `${sender.fromName} <${sender.fromLocal}@laetixtechnologies.com>`, replyTo: sender.replyTo }),
  });
  const data = await res.json().catch(() => ({}));
  if (res.status === 401) { session.set(''); throw new Error('Your session ended. Lock and sign in again.'); }
  if (!res.ok) throw new Error(data.error || `Sending failed (${res.status}).`);
  return data;
}

function checkReady() {
  if (!canSend) { toast($('[data-status]').title, true); return false; }
  if (!draft.subject.trim()) { toast('Add a subject first.', true); $('[data-f="subject"]').focus(); return false; }
  return true;
}

function ask(title, body, items) {
  const d = $('[data-confirm]');
  $('[data-confirm-title]').textContent = title;
  $('[data-confirm-body]').textContent = body;
  $('[data-confirm-list]').innerHTML = items.map((t) => `<li>${t.replace(/</g, '&lt;')}</li>`).join('');
  d.showModal();
  return new Promise((resolve) => d.addEventListener('close', () => resolve(d.returnValue === 'ok'), { once: true }));
}

$('[data-send-test]').addEventListener('click', async (e) => {
  if (!checkReady()) return;
  const r = previewRecipient();
  const mail = compose(draft, r);
  const btn = e.currentTarget; btn.disabled = true; btn.textContent = 'Sending test...';
  try {
    await send([{ ...mail, to: sender.testTo, subject: `[Test] ${mail.subject}`, template: draft.template }]);
    toast(`Test sent to ${sender.testTo}, written as if for ${r.name || r.email}.`);
  } catch (err) { toast(err.message, true); }
  btn.disabled = false; btn.textContent = 'Send me a test';
});

$('[data-send]').addEventListener('click', async (e) => {
  if (!checkReady()) return;
  const list = recipients();
  const ok = list.filter((r) => !r.error);
  if (!ok.length) { toast('Add at least one email address in step 01.', true); $('[data-recipients]').focus(); return; }
  if (ok.length > 50) { toast('Send at most 50 at a time. Resend\'s free plan allows 100 a day.', true); return; }
  const skipped = list.length - ok.length;
  const go = await ask(
    `Send to ${ok.length} ${ok.length === 1 ? 'person' : 'people'}?`,
    `Subject: "${compose(draft, ok[0]).subject}". Each person gets their own copy with their name filled in.${skipped ? ` ${skipped} line${skipped > 1 ? 's' : ''} without an email address will be skipped.` : ''}`,
    ok.slice(0, 8).map((r) => `${r.name ? `${r.name} · ` : ''}${r.email}`).concat(ok.length > 8 ? [`and ${ok.length - 8} more`] : []),
  );
  if (!go) return;
  const btn = e.currentTarget; btn.disabled = true; btn.textContent = 'Sending...';
  try {
    const messages = ok.map((r) => ({ ...compose(draft, r), template: draft.template }));
    const data = await send(messages);
    const when = new Date().toISOString();
    history = [...messages.map((m, i) => ({ when, to: m.to, subject: m.subject, template: TEMPLATES[draft.template]?.label || draft.template, id: data.ids?.[i] })), ...history].slice(0, 500);
    store.set('laetix-desk-sent', history);
    renderHistory();
    toast(`Sent to ${ok.length} ${ok.length === 1 ? 'person' : 'people'}.`);
  } catch (err) { toast(err.message, true); }
  btn.disabled = false; renderRecipients();
});

/* ───────── Sent ───────── */
function renderHistory() {
  $('[data-sent-count]').textContent = history.length;
  $('[data-sent-empty]').hidden = history.length > 0;
  const fmt = new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' });
  $('[data-sent-rows]').innerHTML = history.map((h) => `<tr><td>${fmt.format(new Date(h.when))}</td><td>${h.to}</td><td>${h.subject.replace(/</g, '&lt;')}</td><td>${h.template}</td></tr>`).join('');
}
$$('[data-tab]').forEach((t) => t.addEventListener('click', () => {
  $$('[data-tab]').forEach((x) => { x.classList.toggle('is-on', x === t); x.setAttribute('aria-selected', x === t); });
  $$('[data-panel]').forEach((p) => { p.hidden = p.dataset.panel !== t.dataset.tab; });
  if (t.dataset.tab === 'compose') renderPreview();
}));

/* ───────── Settings ───────── */
$('[data-open-settings]').addEventListener('click', () => {
  const f = $('[data-settings-form]');
  Object.entries(sender).forEach(([k, v]) => { if (f.elements[k]) f.elements[k].value = v; });
  $('[data-settings]').showModal();
});
$('[data-settings]').addEventListener('close', () => {
  if ($('[data-settings]').returnValue !== 'save') return;
  const f = $('[data-settings-form]');
  sender = { fromName: f.elements.fromName.value.trim(), fromLocal: f.elements.fromLocal.value.trim(), replyTo: f.elements.replyTo.value.trim(), testTo: f.elements.testTo.value.trim() };
  store.set('laetix-desk-sender', sender);
  renderPreview(); toast('Sender saved.');
});

/* ───────── Toast ───────── */
let toastTimer;
function toast(msg, bad = false) {
  const t = $('[data-toast]');
  t.textContent = msg; t.className = `toast is-on${bad ? ' is-bad' : ''}`;
  clearTimeout(toastTimer); toastTimer = setTimeout(() => { t.className = 'toast'; }, bad ? 7000 : 4000);
}

/* ───────── Boot ───────── */
function renderAll() { fillFields(); renderTemplates(); renderRecipients(); renderHistory(); renderPreview(); }

(async () => {
  if (!key) { $('#pw').focus(); return; }
  const r = await ping(key);
  if (r.status === 200) openDesk(r.data.resend ? 'ready' : 'no-resend');
  else { session.set(''); $('#pw').focus(); }
})();
