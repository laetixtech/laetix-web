// Small helpers shared by every part of the studio.
export const $ = (s, el = document) => el.querySelector(s);
export const $$ = (s, el = document) => [...el.querySelectorAll(s)];

export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

/** localStorage that never throws (private mode, full storage). Every key starts with "laetix-desk-". */
export const store = {
  get(k, d) { try { const v = localStorage.getItem(`laetix-desk-${k}`); return v ? JSON.parse(v) : d; } catch { return d; } },
  set(k, v) {
    try { localStorage.setItem(`laetix-desk-${k}`, JSON.stringify(v)); return true; } catch { return false; }
  },
  keys() { try { return Object.keys(localStorage).filter((k) => k.startsWith('laetix-desk-') && k !== 'laetix-desk-key'); } catch { return []; } },
};

export const session = {
  get() { try { return sessionStorage.getItem('laetix-desk-key') || ''; } catch { return ''; } },
  set(v) { try { v ? sessionStorage.setItem('laetix-desk-key', v) : sessionStorage.removeItem('laetix-desk-key'); } catch { /* ignore */ } },
};

/** Shared state the pages read: the password for API calls and whether sending works. */
export const desk = {
  key: session.get(),
  canSend: false,
  statusTitle: '',
  sender: { fromName: 'Philip at LAETIX', fromLocal: 'info', replyTo: 'info@laetixtechnologies.com', testTo: '', ...store.get('sender', {}) },
};

/** Tell other pages something changed (sent history, contacts, designs). */
export const emit = (name, detail) => document.dispatchEvent(new CustomEvent(`desk:${name}`, { detail }));
export const on = (name, fn) => document.addEventListener(`desk:${name}`, (e) => fn(e.detail));

let toastTimer;
export function toast(msg, bad = false) {
  const t = $('[data-toast]');
  t.textContent = msg; t.className = `toast is-on${bad ? ' is-bad' : ''}`;
  clearTimeout(toastTimer); toastTimer = setTimeout(() => { t.className = 'toast'; }, bad ? 7000 : 4000);
}

/** A confirm dialog that resolves true or false. */
export function ask(title, body, items = [], okLabel = 'Send now') {
  const d = $('[data-confirm]');
  $('[data-confirm-title]').textContent = title;
  $('[data-confirm-body]').textContent = body;
  $('[data-confirm-list]').innerHTML = items.map((t) => `<li>${esc(t)}</li>`).join('');
  $('[data-confirm-list]').hidden = !items.length;
  $('[data-confirm-ok]').textContent = okLabel;
  d.returnValue = '';
  d.showModal();
  return new Promise((resolve) => d.addEventListener('close', () => resolve(d.returnValue === 'ok'), { once: true }));
}

/** Save a Blob or data URL as a file. */
export function download(data, name) {
  const url = typeof data === 'string' ? data : URL.createObjectURL(data);
  const a = Object.assign(document.createElement('a'), { href: url, download: name });
  document.body.append(a); a.click(); a.remove();
  if (typeof data !== 'string') setTimeout(() => URL.revokeObjectURL(url), 2000);
}

export const slug = (s) => String(s || 'laetix').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60) || 'laetix';
export const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
