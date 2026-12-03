// Post studio: pick a layout, type the words, download a PNG sized for LinkedIn, Instagram or stories.
import { toPng, toJpeg, getFontEmbedCSS } from 'html-to-image';
import logoLight from '../../brand/laetix-logo-light-transparent.svg?raw';
import logoDark from '../../brand/laetix-logo-dark-transparent.svg?raw';
import { $, $$, esc, store, toast, ask, emit, download, slug, uid } from './ui.js';

export const SIZES = {
  square: { w: 1080, h: 1080, label: 'Square', note: '1080 × 1080 · LinkedIn and Instagram feed' },
  portrait: { w: 1080, h: 1350, label: 'Portrait', note: '1080 × 1350 · takes the most room in the feed' },
  landscape: { w: 1200, h: 627, label: 'Landscape', note: '1200 × 627 · LinkedIn link and article image' },
  story: { w: 1080, h: 1920, label: 'Story', note: '1080 × 1920 · Instagram and WhatsApp status' },
};

const THEMES = {
  navy: { label: 'Navy', bg: '#082742', dot: '#D2FA00' },
  ink: { label: 'Ink', bg: '#051B2F', dot: '#D2FA00' },
  light: { label: 'Ghost', bg: '#FEFFFA', dot: '#082742' },
  pear: { label: 'Pear', bg: '#D2FA00', dot: '#082742' },
};

const FIELD = {
  eyebrow: { label: 'Small label' },
  headline: { label: 'Headline', rows: 3 },
  body: { label: 'Supporting line', rows: 3 },
  items: { label: 'Points, one per line', rows: 5 },
  quote: { label: 'Quote', rows: 4 },
  name: { label: 'Name' },
  role: { label: 'Role or company' },
  stat: { label: 'Big number' },
  source: { label: 'Source (shown small)' },
  cta: { label: 'Button text' },
  page: { label: 'Slide number' },
  photo: { label: 'Photo', photo: true },
};

const TEMPLATES = {
  statement: {
    label: 'Statement', icon: 'ph-text-aa', fields: ['eyebrow', 'headline', 'body'],
    defaults: { eyebrow: 'Build notes', headline: 'Your app should work on a *weak* network.', body: 'Most people open your product on mobile data. Design for that first and everyone gets a faster app.' },
  },
  list: {
    label: 'Tips list', icon: 'ph-list-numbers', fields: ['eyebrow', 'headline', 'items'],
    defaults: { eyebrow: '3 quick wins', headline: 'Make your website *faster* this week', items: 'Convert every image to WebP\nLazy-load anything below the fold\nShip two font weights, not six' },
  },
  stat: {
    label: 'Big number', icon: 'ph-chart-line-up', fields: ['eyebrow', 'stat', 'headline', 'source'],
    defaults: { eyebrow: 'Speed matters', stat: '53%', headline: 'of mobile visits are abandoned when a page takes over *3 seconds* to load.', source: 'Source: Google' },
  },
  quote: {
    label: 'Quote', icon: 'ph-quotes', fields: ['quote', 'name', 'role', 'photo'],
    defaults: { quote: 'We build software that holds up in the *real world*.', name: 'LAETIX Technologies', role: 'Software studio · Abuja, Nigeria', photo: '' },
  },
  photo: {
    label: 'Photo', icon: 'ph-image', fields: ['photo', 'eyebrow', 'headline', 'cta'],
    defaults: { photo: '/philip/img/vitride-web.webp', eyebrow: 'Now live', headline: 'VitRide is live on the *App Store* and Google Play.', cta: 'Download the app' },
  },
  slide: {
    label: 'Carousel slide', icon: 'ph-cards', fields: ['page', 'headline', 'body'],
    defaults: { page: '01 / 05', headline: 'How we ship an app in *8 weeks*', body: 'A short walkthrough of our process, from the first call to the store release.' },
  },
};

const fresh = (template = 'statement', base = {}) => ({
  id: uid(), name: `${TEMPLATES[template].label} post`, template, size: base.size || 'square', theme: base.theme || 'navy',
  fields: { ...TEMPLATES[template].defaults }, handle: 'laetixtechnologies.com', scale: 100, logo: true, grid: false,
});

let d = store.get('studio-current', null) || fresh();
let designs = store.get('designs', []);
let fontCSS = null;

/* ───────── Rendering ───────── */
const fmt = (s) => esc(s).replace(/\*([^*]+)\*/g, '<em>$1</em>').replace(/\n/g, '<br>');
const pad = (n) => String(n).padStart(2, '0');

function logo(theme) {
  if (theme === 'light') return logoDark;
  if (theme === 'pear') return logoDark.replace(/#D2FA00/gi, '#082742');
  return logoLight;
}

function content(x) {
  const f = x.fields;
  switch (x.template) {
    case 'list':
      return `${f.eyebrow ? `<p class="p-eyebrow">${fmt(f.eyebrow)}</p>` : ''}<h2 class="p-h lg">${fmt(f.headline)}</h2>
        <ol class="p-list">${String(f.items || '').split('\n').filter((s) => s.trim()).map((s, i) => `<li><span>${pad(i + 1)}</span><p>${fmt(s)}</p></li>`).join('')}</ol>`;
    case 'stat':
      return `${f.eyebrow ? `<p class="p-eyebrow">${fmt(f.eyebrow)}</p>` : ''}<p class="p-stat">${fmt(f.stat)}</p><h2 class="p-h md">${fmt(f.headline)}</h2>${f.source ? `<p class="p-source">${fmt(f.source)}</p>` : ''}`;
    case 'quote':
      return `<p class="p-qmark">&ldquo;</p><blockquote class="p-quote">${fmt(f.quote)}</blockquote>
        <div class="p-person">${f.photo ? `<img src="${esc(f.photo)}" alt="" />` : ''}<div><strong>${fmt(f.name)}</strong><span>${fmt(f.role)}</span></div></div>`;
    case 'photo':
      return `<div class="p-photo" style="min-height:${Math.round(SIZES[x.size].h * 0.3)}px">${f.photo ? `<img src="${esc(f.photo)}" alt="" />` : '<span><i class="ph ph-image"></i>Add a photo</span>'}</div>
        <div class="p-text">${f.eyebrow ? `<p class="p-eyebrow">${fmt(f.eyebrow)}</p>` : ''}<h2 class="p-h lg">${fmt(f.headline)}</h2>${f.cta ? `<span class="p-cta">${fmt(f.cta)} <b>&rarr;</b></span>` : ''}</div>`;
    case 'slide':
      return `${f.page ? `<p class="p-page">${fmt(f.page)}</p>` : ''}<h2 class="p-h xl">${fmt(f.headline)}</h2><p class="p-body">${fmt(f.body)}</p>`;
    default:
      return `${f.eyebrow ? `<p class="p-eyebrow">${fmt(f.eyebrow)}</p>` : ''}<h2 class="p-h xl">${fmt(f.headline)}</h2>${f.body ? `<p class="p-body">${fmt(f.body)}</p>` : ''}`;
  }
}

export function postHTML(x) {
  const { w, h } = SIZES[x.size];
  return `<div class="post th-${x.theme} t-${x.template} sz-${x.size}" style="width:${w}px;height:${h}px;--scale:${(x.scale || 100) / 100};--fit:1">
    ${x.grid ? '<div class="p-grid"></div>' : ''}
    <div class="p-in">
      <div class="p-main">${content(x)}</div>
      <div class="p-foot">${x.logo ? `<span class="p-logo">${logo(x.theme)}</span>` : ''}<span class="p-handle">${esc(x.handle || '')}</span>${x.template === 'slide' ? '<span class="p-swipe">Swipe <b>&rarr;</b></span>' : ''}</div>
    </div>
  </div>`;
}

/** Shrink the text until it fits the frame, so long headlines never spill over the footer. */
function autoFit(post) {
  const main = post.querySelector('.p-main');
  let f = 1;
  post.style.setProperty('--fit', '1');
  while (main.scrollHeight > main.clientHeight + 1 && f > 0.42) {
    f -= 0.03;
    post.style.setProperty('--fit', f.toFixed(2));
  }
}

const postEl = () => $('[data-st-post] .post');

function renderPost() {
  $('[data-st-post]').innerHTML = postHTML(d);
  const post = postEl();
  autoFit(post);
  post.querySelectorAll('img').forEach((img) => { if (!img.complete) img.addEventListener('load', () => autoFit(post), { once: true }); });
  layoutStage();
  $('[data-st-size]').textContent = SIZES[d.size].note;
  store.set('studio-current', d);
}

function layoutStage() {
  const box = $('[data-st-canvas]');
  const { w, h } = SIZES[d.size];
  const s = Math.min((box.clientWidth - 40) / w, (box.clientHeight - 40) / h, 1);
  const wrap = $('[data-st-scale]');
  wrap.style.width = `${w * s}px`; wrap.style.height = `${h * s}px`;
  $('[data-st-post]').style.transform = `scale(${s})`;
}

/* ───────── Controls ───────── */
function renderControls() {
  $('[data-st-tpls]').innerHTML = Object.entries(TEMPLATES).map(([id, t]) => `<button type="button" class="st-tpl${d.template === id ? ' is-on' : ''}" data-st-tpl="${id}"><i class="ph ${t.icon}"></i><span>${t.label}</span></button>`).join('');
  $('[data-st-sizes]').innerHTML = Object.entries(SIZES).map(([id, s]) => `<button type="button" class="chip${d.size === id ? ' is-on' : ''}" data-st-size-id="${id}">${s.label}</button>`).join('');
  $('[data-st-themes]').innerHTML = Object.entries(THEMES).map(([id, t]) => `<button type="button" class="sw${d.theme === id ? ' is-on' : ''}" data-st-theme="${id}" title="${t.label}" style="--sw:${t.bg};--dot:${t.dot}"><span></span>${t.label}</button>`).join('');
  $('[data-st-fields]').innerHTML = TEMPLATES[d.template].fields.map((k) => {
    const def = FIELD[k]; const v = d.fields[k] ?? '';
    if (def.photo) {
      return `<div class="field"><span>${def.label}</span><div class="st-photo">
        ${v ? `<img src="${esc(v)}" alt="" />` : '<i class="ph ph-image"></i>'}
        <label class="btn btn-ghost btn-sm file-btn"><i class="ph ph-upload-simple"></i> ${v ? 'Change' : 'Upload'}<input type="file" accept="image/*" data-st-photo="${k}" hidden /></label>
        ${v ? `<button type="button" class="link-btn" data-st-photo-clear="${k}">Remove</button>` : ''}</div></div>`;
    }
    return def.rows
      ? `<label class="field">${def.label}<textarea rows="${def.rows}" data-st-field="${k}">${esc(v)}</textarea></label>`
      : `<label class="field">${def.label}<input data-st-field="${k}" value="${esc(v)}" /></label>`;
  }).join('');
  $('[data-st="handle"]').value = d.handle || '';
  $('[data-st="scale"]').value = d.scale || 100;
  $('[data-st="logo"]').checked = !!d.logo;
  $('[data-st="grid"]').checked = !!d.grid;
  $('[data-st-name]').value = d.name || '';
}

/** Keep uploads small enough for browser storage: longest side 1600px, JPEG. */
async function shrink(file) {
  const bmp = await createImageBitmap(file);
  const k = Math.min(1, 1600 / Math.max(bmp.width, bmp.height));
  const c = Object.assign(document.createElement('canvas'), { width: Math.round(bmp.width * k), height: Math.round(bmp.height * k) });
  c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height);
  return c.toDataURL('image/jpeg', 0.86);
}

/* ───────── Saved designs ───────── */
function renderSaved() {
  $('[data-st-count]').textContent = designs.length ? `(${designs.length})` : '';
  $('[data-st-empty]').hidden = designs.length > 0;
  $('[data-st-thumbs]').innerHTML = designs.map((x) => `
    <div class="thumb${x.id === d.id ? ' is-on' : ''}">
      <button type="button" class="thumb-open" data-st-open="${x.id}" title="Open ${esc(x.name)}">${x.thumb ? `<img src="${x.thumb}" alt="" />` : ''}<span>${esc(x.name)}</span></button>
      <button type="button" class="thumb-del" data-st-del="${x.id}" aria-label="Delete ${esc(x.name)}"><i class="ph ph-x"></i></button>
    </div>`).join('');
  emit('designs', designs.length);
}

async function capture(opts) {
  await document.fonts.ready;
  const node = postEl();
  if (!fontCSS) fontCSS = await getFontEmbedCSS(node).catch(() => '');
  const { w, h } = SIZES[d.size];
  return { node, base: { width: w, height: h, style: { transform: 'none' }, fontEmbedCSS: fontCSS || undefined, cacheBust: true, ...opts } };
}

async function saveDesign(quiet = false) {
  let thumb = '';
  try { const { node, base } = await capture({ pixelRatio: 0.22, quality: 0.8 }); thumb = await toJpeg(node, base); } catch { /* thumbnail is optional */ }
  const entry = { ...structuredClone(d), thumb, updated: Date.now() };
  designs = [entry, ...designs.filter((x) => x.id !== d.id)].slice(0, 40);
  if (!store.set('designs', designs)) {
    designs = designs.map((x, i) => (i ? { ...x, thumb: '' } : x)); // storage is full: drop older thumbnails
    if (!store.set('designs', designs)) { toast('Browser storage is full. Delete some saved designs (photos take the most space).', true); return; }
  }
  renderSaved();
  if (!quiet) toast(`Saved "${d.name}".`);
}

/* ───────── Wiring ───────── */
export function initStudio() {
  $('[data-st-tpls]').addEventListener('click', (e) => {
    const b = e.target.closest('[data-st-tpl]'); if (!b || b.dataset.stTpl === d.template) return;
    const t = b.dataset.stTpl;
    // carry over only what the user actually typed, not the old layout's sample text
    const old = TEMPLATES[d.template].defaults;
    const kept = Object.fromEntries(Object.entries(d.fields).filter(([k, v]) => TEMPLATES[t].fields.includes(k) && k !== 'photo' && v !== old[k]));
    d = { ...d, template: t, fields: { ...TEMPLATES[t].defaults, ...kept } };
    if (/ post$/.test(d.name)) d.name = `${TEMPLATES[t].label} post`;
    renderControls(); renderPost();
  });
  $('[data-st-sizes]').addEventListener('click', (e) => { const b = e.target.closest('[data-st-size-id]'); if (!b) return; d.size = b.dataset.stSizeId; renderControls(); renderPost(); });
  $('[data-st-themes]').addEventListener('click', (e) => { const b = e.target.closest('[data-st-theme]'); if (!b) return; d.theme = b.dataset.stTheme; renderControls(); renderPost(); });

  let t;
  $('[data-st-fields]').addEventListener('input', (e) => {
    const k = e.target.dataset.stField; if (!k) return;
    d.fields[k] = e.target.value; clearTimeout(t); t = setTimeout(renderPost, 60);
  });
  $('[data-st-fields]').addEventListener('change', async (e) => {
    const k = e.target.dataset.stPhoto; if (!k || !e.target.files[0]) return;
    try { d.fields[k] = await shrink(e.target.files[0]); renderControls(); renderPost(); } catch { toast('That file could not be read as an image.', true); }
  });
  $('[data-st-fields]').addEventListener('click', (e) => {
    const k = e.target.closest('[data-st-photo-clear]')?.dataset.stPhotoClear; if (!k) return;
    d.fields[k] = ''; renderControls(); renderPost();
  });

  $$('[data-st]').forEach((el) => el.addEventListener('input', () => {
    const k = el.dataset.st;
    d[k] = el.type === 'checkbox' ? el.checked : el.type === 'range' ? +el.value : el.value;
    renderPost();
  }));
  $('[data-st-name]').addEventListener('input', (e) => { d.name = e.target.value; store.set('studio-current', d); });

  $('[data-st-new]').addEventListener('click', () => { d = fresh(d.template, d); renderControls(); renderPost(); renderSaved(); });
  $('[data-st-dup]').addEventListener('click', async () => {
    d = { ...structuredClone(d), id: uid(), name: `${d.name} copy` };
    renderControls(); renderPost(); await saveDesign(true); toast('Duplicated. Edit this copy for the next slide.');
  });
  $('[data-st-save]').addEventListener('click', () => saveDesign());

  $('[data-st-png]').addEventListener('click', async (e) => {
    const btn = e.currentTarget; btn.disabled = true;
    try {
      const { node, base } = await capture({ pixelRatio: 1 });
      download(await toPng(node, base), `${slug(d.name)}-${SIZES[d.size].w}x${SIZES[d.size].h}.png`);
      toast('PNG downloaded. It is ready to post.');
      saveDesign(true);
    } catch (err) { console.error(err); toast('Could not create the PNG. Try again, or remove the photo and retry.', true); }
    btn.disabled = false;
  });

  $('[data-st-thumbs]').addEventListener('click', async (e) => {
    const open = e.target.closest('[data-st-open]');
    const del = e.target.closest('[data-st-del]');
    if (open) { const x = designs.find((y) => y.id === open.dataset.stOpen); d = structuredClone({ ...x, thumb: undefined }); renderControls(); renderPost(); renderSaved(); }
    if (del) {
      const x = designs.find((y) => y.id === del.dataset.stDel);
      if (!(await ask(`Delete "${x.name}"?`, 'This removes the saved design from this browser.', [], 'Delete'))) return;
      designs = designs.filter((y) => y.id !== x.id); store.set('designs', designs); renderSaved();
    }
  });

  new ResizeObserver(() => layoutStage()).observe($('[data-st-canvas]'));
  renderControls(); renderSaved();
}

export function showStudio() { renderPost(); }
export const designCount = () => designs.length;
