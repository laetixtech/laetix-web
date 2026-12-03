import '@fontsource-variable/inter-tight';
import '@fontsource-variable/newsreader/opsz-italic.css';
import '@fontsource-variable/geist-mono';
import '@phosphor-icons/web/regular';
import './admin.css';
import './studio.css';
import { $, $$, esc, store, session, desk, toast, emit, on, download } from './ui.js';
import { initMail, renderMail, renderPreview, useRecipients, refreshStatus, history, sentCount } from './mail.js';
import { initContacts, openPicker, count as contactCount } from './contacts.js';
import { initStudio, showStudio, designCount } from './studio.js';
import { initBrand } from './brand.js';

const PAGES = ['overview', 'compose', 'sent', 'contacts', 'studio', 'brand', 'settings'];

/* ───────── Sign in ───────── */
async function ping(pw) {
  try {
    const res = await fetch('/api/send', { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-admin-key': pw }, body: JSON.stringify({ action: 'ping' }) });
    return { status: res.status, data: await res.json().catch(() => ({})) };
  } catch { return { status: 0, data: {} }; }
}

let booted = false;
function openDesk(mode) {
  $('[data-login]').hidden = true;
  $('[data-app]').hidden = false;
  desk.canSend = mode === 'ready';
  desk.statusTitle = {
    ready: 'Emails send through Resend from your domain.',
    'no-resend': 'The password works, but Vercel has no RESEND_API_KEY yet. You can write and preview; sending is off.',
    preview: 'Preview mode: the sending service is not reachable here. Everything else works.',
  }[mode];
  const s = $('[data-status]');
  s.className = `status is-${mode}`;
  s.textContent = { ready: 'Email connected', 'no-resend': 'Add RESEND_API_KEY', preview: 'Preview mode' }[mode];
  s.title = desk.statusTitle;
  $('[data-ov-status]').textContent = { ready: 'On', 'no-resend': 'Key missing', preview: 'Preview' }[mode];
  $('[data-ov-status]').className = `stat-n stat-dot is-${mode}`;
  if (!booted) {
    booted = true;
    initMail(); initContacts({ onUse: (text) => { useRecipients(text); go('compose'); } }); initStudio(); initBrand(); initSettings();
    renderMail();
  }
  renderOverview();
  go((location.hash || '#overview').slice(1), true);
  if (desk.canSend) refreshStatus(true);
}

$('[data-login-form]').addEventListener('submit', async (e) => {
  e.preventDefault();
  const pw = $('#pw').value;
  const err = $('[data-login-err]');
  const btn = e.submitter || $('[data-login-form] button');
  btn.disabled = true; err.textContent = '';
  const r = await ping(pw);
  btn.disabled = false;
  if (r.status === 200) { desk.key = pw; session.set(pw); return openDesk(r.data.resend ? 'ready' : 'no-resend'); }
  if (r.status === 401) { err.textContent = 'That password is not right.'; return; }
  err.innerHTML = r.status === 503
    ? 'ADMIN_PASSWORD is not set in Vercel yet. <button type="button" class="link-btn" data-preview-mode>Open in preview mode</button>'
    : 'The sending service is not reachable here. <button type="button" class="link-btn" data-preview-mode>Open in preview mode</button>';
  $('[data-preview-mode]').addEventListener('click', () => openDesk('preview'));
});
$('[data-lock]').addEventListener('click', () => { session.set(''); desk.key = ''; location.hash = ''; location.reload(); });

/* ───────── Navigation ───────── */
function go(page, replace = false) {
  if (!PAGES.includes(page)) page = 'overview';
  $$('[data-page]').forEach((p) => { p.hidden = p.dataset.page !== page; });
  $$('.nav-i').forEach((b) => b.classList.toggle('is-on', b.dataset.go === page));
  const url = `#${page}`;
  if (location.hash !== url) history_[replace ? 'replaceState' : 'pushState'](null, '', url);
  document.title = `${$(`.nav-i[data-go="${page}"] span`)?.textContent || 'Studio'} | LAETIX studio`;
  if (page === 'compose') renderPreview();
  if (page === 'studio') showStudio();
  if (page === 'overview') renderOverview();
  $('.main').scrollTo?.(0, 0); window.scrollTo(0, 0);
}
const history_ = window.history;
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-go]');
  if (b) { e.preventDefault(); go(b.dataset.go); }
});
addEventListener('popstate', () => { if (booted) go(location.hash.slice(1), true); });
$('[data-pick-list]').addEventListener('click', () => openPicker(useRecipients));

/* ───────── Overview ───────── */
function renderOverview() {
  const now = new Date();
  const h = now.getHours();
  $('[data-hello]').innerHTML = `Good ${h < 12 ? 'morning' : h < 17 ? 'afternoon' : 'evening'}, <em>Philip.</em>`;
  $('[data-today]').textContent = new Intl.DateTimeFormat(undefined, { weekday: 'long', day: 'numeric', month: 'long' }).format(now);
  $('[data-ov-sent]').textContent = sentCount();
  $('[data-ov-designs]').textContent = designCount();
  $('[data-ov-contacts]').textContent = contactCount();
  $('[data-contacts-count]').textContent = contactCount();
  const recent = history.slice(0, 6);
  const fmt = new Intl.DateTimeFormat(undefined, { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' });
  $('[data-ov-recent]').innerHTML = recent.map((r) => `<li><span class="mini-to">${esc(r.to)}</span><span class="mini-sub">${esc(r.subject)}</span><span class="mini-when">${fmt.format(new Date(r.when))}</span></li>`).join('');
  $('[data-ov-recent-empty]').hidden = recent.length > 0;
}
on('sent', renderOverview); on('contacts', renderOverview); on('designs', renderOverview);

/* ───────── Settings ───────── */
function initSettings() {
  const f = $('[data-settings-form]');
  Object.entries(desk.sender).forEach(([k, v]) => { if (f.elements[k]) f.elements[k].value = v; });
  f.addEventListener('submit', (e) => {
    e.preventDefault();
    desk.sender = { fromName: f.elements.fromName.value.trim(), fromLocal: f.elements.fromLocal.value.trim().toLowerCase(), replyTo: f.elements.replyTo.value.trim(), testTo: f.elements.testTo.value.trim() };
    store.set('sender', desk.sender); emit('sender', desk.sender); toast('Sender saved.');
  });
  $('[data-backup]').addEventListener('click', () => {
    const data = Object.fromEntries(store.keys().map((k) => [k, localStorage.getItem(k)]));
    download(new Blob([JSON.stringify({ app: 'laetix-studio', saved: new Date().toISOString(), data }, null, 1)], { type: 'application/json' }), `laetix-studio-backup-${new Date().toISOString().slice(0, 10)}.json`);
  });
  $('[data-restore]').addEventListener('change', async (e) => {
    const file = e.target.files[0]; e.target.value = '';
    if (!file) return;
    try {
      const json = JSON.parse(await file.text());
      if (json.app !== 'laetix-studio') throw new Error();
      Object.entries(json.data).forEach(([k, v]) => { if (k.startsWith('laetix-desk-')) localStorage.setItem(k, v); });
      toast('Backup restored. Reloading...'); setTimeout(() => location.reload(), 900);
    } catch { toast('That file is not a LAETIX studio backup.', true); }
  });
}

/* ───────── Boot ───────── */
(async () => {
  if (!desk.key) { $('#pw').focus(); return; }
  const r = await ping(desk.key);
  if (r.status === 200) openDesk(r.data.resend ? 'ready' : 'no-resend');
  else { session.set(''); desk.key = ''; $('#pw').focus(); }
})();
