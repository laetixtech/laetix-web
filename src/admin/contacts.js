// Contacts: named lists of "email, name, company, note" lines that load straight into an email.
import { parseRecipients } from '../email/templates.js';
import { $, esc, store, toast, ask, emit, download, slug, uid } from './ui.js';

let lists = store.get('lists', []);
let current = lists[0]?.id || null;

const find = () => lists.find((l) => l.id === current);
const persist = () => { store.set('lists', lists); emit('contacts', count()); };
export const count = () => lists.reduce((n, l) => n + parseRecipients(l.body || '').filter((r) => !r.error).length, 0);
export const allLists = () => lists;

function render() {
  $('[data-lists]').innerHTML = lists.map((l) => {
    const n = parseRecipients(l.body || '').filter((r) => !r.error).length;
    return `<li><button class="${l.id === current ? 'is-on' : ''}" data-list="${l.id}"><strong>${esc(l.name || 'Untitled list')}</strong><span>${n} ${n === 1 ? 'person' : 'people'}</span></button></li>`;
  }).join('');
  const l = find();
  $('[data-list-editor]').hidden = !l;
  $('[data-list-empty]').hidden = !!l;
  if (!l) return;
  if (document.activeElement !== $('[data-list-name]')) $('[data-list-name]').value = l.name || '';
  if (document.activeElement !== $('[data-list-body]')) $('[data-list-body]').value = l.body || '';
  meta();
}

function meta() {
  const rows = parseRecipients(find()?.body || '');
  const ok = rows.filter((r) => !r.error).length;
  const bad = rows.length - ok;
  $('[data-list-meta]').textContent = `${ok} ${ok === 1 ? 'person' : 'people'} ready${bad ? `, ${bad} line${bad > 1 ? 's' : ''} without a valid email` : ''}.`;
}

/** CSV export with quoting, so names with commas survive a round trip through Excel. */
function toCsv(body) {
  const q = (v) => (/[",\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v);
  const rows = parseRecipients(body).filter((r) => !r.error);
  return ['email,name,company,note', ...rows.map((r) => [r.email, r.name, r.company, r.note].map((v) => q(v || '')).join(','))].join('\n');
}

/** Accept a CSV from Excel or Google Sheets: find the email column, then name/company/note if present. */
function fromCsv(text) {
  const lines = text.replace(/\r/g, '').split('\n').filter((l) => l.trim());
  const parse = (line) => {
    const out = []; let cur = ''; let inQ = false;
    for (let i = 0; i < line.length; i++) {
      const c = line[i];
      if (inQ) { if (c === '"' && line[i + 1] === '"') { cur += '"'; i++; } else if (c === '"') inQ = false; else cur += c; }
      else if (c === '"') inQ = true; else if (c === ',') { out.push(cur.trim()); cur = ''; } else cur += c;
    }
    out.push(cur.trim()); return out;
  };
  const head = parse(lines[0] || '').map((h) => h.toLowerCase());
  const hasHead = head.some((h) => /mail|name|company/.test(h));
  const idx = (re, d) => { const i = head.findIndex((h) => re.test(h)); return i >= 0 ? i : d; };
  const cols = hasHead ? { e: idx(/mail/, 0), n: idx(/^name|full name|first/, 1), c: idx(/company|business|org/, 2), o: idx(/note/, 3) } : { e: 0, n: 1, c: 2, o: 3 };
  return lines.slice(hasHead ? 1 : 0).map(parse)
    .filter((f) => /@/.test(f[cols.e] || ''))
    // name and company lose commas (they are the separator); the note is last, so it may keep them
    .map((f) => [f[cols.e], f[cols.n], f[cols.c]].map((v) => (v || '').replace(/,/g, ' ')).concat(f[cols.o] || '').join(', ').replace(/(, )+$/, ''))
    .join('\n');
}

export function initContacts({ onUse }) {
  $('[data-new-list]').addEventListener('click', () => {
    const l = { id: uid(), name: 'New list', body: '' };
    lists = [l, ...lists]; current = l.id; persist(); render();
    $('[data-list-name]').select();
  });
  $('[data-lists]').addEventListener('click', (e) => {
    const b = e.target.closest('[data-list]'); if (!b) return;
    current = b.dataset.list; render();
  });
  $('[data-list-name]').addEventListener('input', (e) => { find().name = e.target.value; persist(); render(); });
  $('[data-list-body]').addEventListener('input', (e) => { find().body = e.target.value; persist(); render(); });
  $('[data-list-use]').addEventListener('click', () => {
    const l = find(); const ok = parseRecipients(l.body || '').filter((r) => !r.error);
    if (!ok.length) { toast('This list has no valid email addresses yet.', true); return; }
    onUse(l.body); toast(`Loaded ${ok.length} ${ok.length === 1 ? 'person' : 'people'} from "${l.name}".`);
  });
  $('[data-list-export]').addEventListener('click', () => {
    const l = find(); download(new Blob([toCsv(l.body || '')], { type: 'text/csv' }), `${slug(l.name)}.csv`);
  });
  $('[data-list-import]').addEventListener('change', async (e) => {
    const file = e.target.files[0]; e.target.value = '';
    if (!file) return;
    const lines = fromCsv(await file.text());
    const l = find();
    l.body = [l.body, lines].filter(Boolean).join('\n');
    persist(); $('[data-list-body]').value = l.body; render();
    toast(`Imported ${lines.split('\n').filter(Boolean).length} lines from ${file.name}.`);
  });
  $('[data-list-delete]').addEventListener('click', async () => {
    const l = find();
    if (!(await ask(`Delete "${l.name}"?`, 'The list is removed from this browser. Download a CSV first if you might need it.', [], 'Delete'))) return;
    lists = lists.filter((x) => x.id !== l.id); current = lists[0]?.id || null; persist(); render();
  });
  render();
}

/** The picker dialog on the Compose page. */
export function openPicker(onUse) {
  const d = $('[data-pick]');
  $('[data-pick-items]').innerHTML = lists.length
    ? lists.map((l) => `<button type="button" data-pick-id="${l.id}"><strong>${esc(l.name)}</strong><span>${parseRecipients(l.body || '').filter((r) => !r.error).length} people</span></button>`).join('')
    : '<p class="muted">No contact lists yet. Create one under Contacts.</p>';
  $('[data-pick-items]').onclick = (e) => {
    const b = e.target.closest('[data-pick-id]'); if (!b) return;
    const l = lists.find((x) => x.id === b.dataset.pickId);
    onUse(l.body || ''); d.close(); toast(`Loaded "${l.name}".`);
  };
  d.showModal();
}
