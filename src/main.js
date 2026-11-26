import '@fontsource-variable/inter-tight';
import '@fontsource-variable/newsreader/opsz-italic.css';
import '@fontsource-variable/geist-mono';
import '@phosphor-icons/web/regular';
import 'lenis/dist/lenis.css';
import './style.css';

import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import {
  siTypescript, siReact, siNextdotjs, siNodedotjs, siNestjs, siExpo, siTailwindcss, siPostgresql,
  siMongodb, siFirebase, siSupabase, siFigma, siVercel, siStripe, siDocker, siPrisma, siApple, siAndroid,
} from 'simple-icons';
import { company } from './company.js';

gsap.registerPlugin(ScrollTrigger);

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const root = document.documentElement;
const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
const isPhone = () => window.matchMedia('(pointer: coarse)').matches || window.innerWidth <= 860;
root.classList.add(reduce ? 'no-motion' : 'motion');
if ('scrollRestoration' in history && !location.hash) { history.scrollRestoration = 'manual'; window.scrollTo(0, 0); }

/* ───────── Company data → page ───────── */
function applyCompany() {
  $$('[data-company]').forEach((el) => { const v = company[el.dataset.company]; if (v) el.textContent = v; });
  $$('[data-reg]').forEach((el) => { const v = company.registration[el.dataset.reg]; if (v) el.textContent = v; else el.classList.add('is-empty'); });
  const reg = company.registration;
  const regLink = $('[data-registry-link]');
  if (reg.registryUrl && regLink) { regLink.href = reg.registryUrl; regLink.hidden = false; }
  const legalReg = $('[data-legal-reg]');
  if (legalReg && reg.number) { legalReg.textContent = `Registered${reg.country ? ` in ${reg.country}` : ''}, ${reg.number}`; legalReg.hidden = false; }
  $$('[data-email-link]').forEach((a) => { a.href = `mailto:${company.email}`; });
  const year = $('[data-year]'); if (year) year.textContent = new Date().getFullYear();

  const img = $('[data-cert]');
  const fallback = $('[data-cert-fallback]');
  if (company.certificate && img) {
    img.onload = () => {
      img.hidden = false; fallback.hidden = true;
      // Real certificate: take its own proportions and drop the decorative stamp so nothing covers it.
      const doc = img.closest('.doc');
      doc.style.aspectRatio = `${img.naturalWidth} / ${img.naturalHeight}`;
      doc.classList.add('has-cert');
      ScrollTrigger.refresh();
    };
    img.src = company.certificate;
  }

  const wa = company.whatsapp && `https://wa.me/${company.whatsapp}${company.whatsappMessage ? `?text=${encodeURIComponent(company.whatsappMessage)}` : ''}`;
  const tel = company.phone && `tel:${company.phone.replace(/[^\d+]/g, '')}`;
  const items = [
    { href: `mailto:${company.email}`, icon: 'ph-envelope-simple', label: company.email },
    wa && { href: wa, icon: 'ph-whatsapp-logo', label: 'Chat on WhatsApp', ext: true },
    tel && { href: tel, icon: 'ph-phone', label: company.phone },
  ].filter(Boolean);
  const li = (i) => `<li><a href="${i.href}"${i.ext ? ' target="_blank" rel="noopener"' : ''}><i class="ph ${i.icon}" aria-hidden="true"></i><span>${i.label}</span></a></li>`;
  $('[data-contact-direct]').innerHTML = items.map(li).join('');

  const fLinks = [
    wa && { href: wa, icon: 'ph-whatsapp-logo', label: 'WhatsApp Philip', ext: true },
    tel && { href: tel, icon: 'ph-phone', label: company.phone },
    company.founder?.linkedin && { href: company.founder.linkedin, icon: 'ph-linkedin-logo', label: 'LinkedIn', ext: true },
  ].filter(Boolean);
  const fl = $('[data-founder-links]');
  if (fl) fl.innerHTML = fLinks.map(li).join('');

  const socials = $('[data-socials]');
  const links = [['LinkedIn', company.linkedin], ['Instagram', company.instagram], ['X', company.x],
    wa && ['WhatsApp', wa], tel && [company.phone, tel]].filter((l) => l && l[1]);
  if (links.length) socials.insertAdjacentHTML('beforeend', links.map(([n, u]) => `<a href="${u}"${u.startsWith('http') ? ' target="_blank" rel="noopener"' : ''}>${n}</a>`).join(''));
  else socials.remove();
}

/* ───────── Small things ───────── */
function initClock() {
  const el = $('[data-local-time]');
  const fmt = new Intl.DateTimeFormat(undefined, { hour: '2-digit', minute: '2-digit' });
  const tick = () => { el.textContent = fmt.format(new Date()); };
  tick(); setInterval(tick, 15000);
}

function initMarquee() {
  const icons = [siTypescript, siReact, siNextdotjs, siNodedotjs, siNestjs, siExpo, siTailwindcss, siPostgresql,
    siMongodb, siFirebase, siSupabase, siFigma, siVercel, siStripe, siDocker, siPrisma, siApple, siAndroid];
  const group = (hidden) => `<div class="marquee-group"${hidden ? ' aria-hidden="true"' : ''}>${icons.map((i) =>
    `<span class="tool" ${hidden ? '' : `role="img" aria-label="${i.title}"`} title="${i.title}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${i.path}"/></svg></span>`).join('')}</div>`;
  $('[data-marquee-track]').innerHTML = group(false) + group(true);
}

function initMenu(lenis) {
  const btn = $('[data-menu-toggle]');
  const menu = $('[data-menu]');
  const set = (open) => {
    btn.setAttribute('aria-expanded', String(open));
    btn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    menu.hidden = !open;
    if (open) { lenis?.stop(); if (!reduce) gsap.fromTo($$('a', menu), { yPercent: 50, opacity: 0 }, { yPercent: 0, opacity: 1, stagger: 0.05, duration: 0.7, ease: 'expo.out' }); }
    else lenis?.start();
  };
  btn.addEventListener('click', () => set(btn.getAttribute('aria-expanded') !== 'true'));
  $$('a', menu).forEach((a) => a.addEventListener('click', () => set(false)));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !menu.hidden) set(false); });
}

function initScroll() {
  let lenis = null;
  if (!reduce) {
    lenis = new Lenis({ lerp: 0.09 });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
  }
  $$('a[href^="#"]').forEach((a) => {
    a.addEventListener('click', (e) => {
      const id = a.getAttribute('href');
      const target = id === '#top' ? 0 : $(id);
      if (target === null) return;
      e.preventDefault();
      if (lenis) lenis.scrollTo(target, { duration: 1.6 });
      else if (target === 0) window.scrollTo(0, 0);
      else target.scrollIntoView();
      if (id !== '#top') history.replaceState(null, '', id);
    });
  });
  return lenis;
}

function initNav() {
  const nav = $('[data-nav]');
  ScrollTrigger.create({
    start: 0, end: 'max',
    onUpdate(self) {
      const y = self.scroll();
      nav.classList.toggle('is-scrolled', y > 12);
      const menuOpen = $('[data-menu-toggle]').getAttribute('aria-expanded') === 'true';
      nav.classList.toggle('is-hidden', !menuOpen && y > 500 && self.direction === 1);
    },
  });
}

/* ───────── Cinema: the video is fetched as a blob (always seekable) ───────── */
const cinema = { video: null, ready: false, duration: 0, target: 0, current: 0 };

function loadCinemaVideo(onProgress) {
  const video = $('[data-cinema-video]');
  cinema.video = video;
  const src = isPhone() ? '/media/cinema-m.mp4' : '/media/cinema.mp4';
  return fetch(src).then(async (res) => {
    if (!res.ok || !res.body) throw new Error(`video ${res.status}`);
    const total = Number(res.headers.get('content-length')) || 0;
    const reader = res.body.getReader();
    const chunks = []; let got = 0;
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      chunks.push(value); got += value.length;
      if (total) onProgress?.(got / total);
    }
    video.src = URL.createObjectURL(new Blob(chunks, { type: 'video/mp4' }));
    await new Promise((ok, fail) => { video.onloadeddata = ok; video.onerror = fail; video.load(); });
    cinema.duration = video.duration;
    cinema.ready = true;
    video.currentTime = Math.min(cinema.target, cinema.duration - 0.05);
    video.addEventListener('seeked', () => video.classList.add('is-ready'), { once: true });
    // iOS: a muted video that was never played will not paint seeked frames. Prime it on first touch.
    const prime = () => { video.play().then(() => video.pause()).catch(() => {}); };
    window.addEventListener('touchstart', prime, { once: true, passive: true });
  });
}

function initCinema() {
  const section = $('[data-cinema]');
  const chapters = $$('[data-chapter]', section);
  const hudLabel = $('[data-hud-label]');
  const hudBar = $('[data-hud-bar]');
  if (reduce) return;

  const labels = ['Concept', 'Design', 'Launch'];
  const tl = gsap.timeline({
    defaults: { ease: 'none' },
    scrollTrigger: {
      trigger: section, start: 'top top', end: () => `+=${window.innerHeight * 4.2}`, pin: true, scrub: true, invalidateOnRefresh: true,
      onUpdate: (self) => {
        const p = self.progress;
        cinema.target = p * (cinema.duration || 0);
        gsap.set(hudBar, { scaleX: p });
        const l = labels[Math.min(labels.length - 1, Math.floor(p * labels.length))];
        if (hudLabel.textContent !== l) hudLabel.textContent = l;
      },
    },
  });
  // Chapters fade in and out at their moment in the flight (timeline length = 1).
  const [hero, c1, c2, c3] = chapters;
  const wash = $('[data-cinema-wash]', section);
  tl.to(hero, { opacity: 0, y: -60, duration: 0.09 }, 0.07)
    .to(wash, { opacity: 1, duration: 0.06 }, 0.2)
    .to(wash, { opacity: 0.35, duration: 0.06 }, 0.8)
    .fromTo(c1, { opacity: 0, y: 50 }, { opacity: 1, y: 0, duration: 0.07 }, 0.24)
    .to(c1, { opacity: 0, y: -50, duration: 0.07 }, 0.45)
    .fromTo(c2, { opacity: 0, y: 50 }, { opacity: 1, y: 0, duration: 0.07 }, 0.55)
    .to(c2, { opacity: 0, y: -50, duration: 0.07 }, 0.74)
    .fromTo(c3, { opacity: 0, y: 50 }, { opacity: 1, y: 0, duration: 0.07 }, 0.84)
    .to({}, { duration: 0.09 }, 0.91);

  // Smooth the video toward the scroll target; never queue a seek while one is running.
  gsap.ticker.add(() => {
    const v = cinema.video;
    if (!cinema.ready || !v) return;
    cinema.current += (cinema.target - cinema.current) * 0.18;
    const t = Math.min(Math.max(cinema.current, 0), cinema.duration - 0.04);
    if (!v.seeking && Math.abs(v.currentTime - t) > 0.012) v.currentTime = t;
  });
}

/* ───────── Loader → hero entrance ───────── */
function bootSequence() {
  const loader = $('.loader');
  const count = $('[data-loader-count]');
  const lines = $$('.hero-title .line > span');
  const rest = [$('.chapter-hero .eyebrow'), $('.hero-sub'), $('.cta-row'), $('.nav-inner'), $('.cinema-hud')].filter(Boolean);

  if (reduce) { loader?.remove(); return; }
  loader.style.animation = 'none';
  gsap.set(lines, { yPercent: 112 });
  gsap.set(rest, { opacity: 0, y: 18 });
  gsap.set('.cinema-poster', { scale: 1.12 });

  const shown = { v: 0 };
  let real = 0;
  const render = () => { count.textContent = Math.round(shown.v); };
  const L = $('.loader-l'), px = $('.loader-px');
  gsap.set(L, { scaleY: 0, transformOrigin: '50% 100%' });
  gsap.set(px, { y: -80, opacity: 0 });
  gsap.timeline().to(L, { scaleY: 1, duration: 0.6, ease: 'power3.inOut', delay: 0.1 })
    .to(px, { y: 0, opacity: 1, duration: 0.8, ease: 'bounce.out' }, 0.45);

  const reveal = () => {
    gsap.timeline({ defaults: { ease: 'expo.out' }, onComplete: () => loader.remove() })
      .to(shown, { v: 100, duration: 0.4, ease: 'power2.out', onUpdate: render })
      .to(loader, { clipPath: 'inset(0 0 100% 0)', duration: 1, ease: 'expo.inOut' }, '+=0.1')
      .to('.cinema-poster', { scale: 1, duration: 2.2, ease: 'expo.out' }, '<0.15')
      .to(lines, { yPercent: 0, duration: 1.3, stagger: 0.1 }, '<0.35')
      .to(rest, { opacity: 1, y: 0, duration: 1.1, stagger: 0.07, clearProps: 'transform' }, '<0.3');
  };

  // Count real download progress, but never hold visitors for more than ~2.6s.
  const tick = gsap.ticker.add(() => { shown.v += (Math.min(real, 0.96) * 100 - shown.v) * 0.08; render(); });
  let revealed = false;
  const go = () => { if (revealed) return; revealed = true; gsap.ticker.remove(tick); reveal(); };
  const minTime = new Promise((r) => setTimeout(r, 1300));
  loadCinemaVideo((p) => { real = p; })
    .then(() => { real = 1; })
    .catch((e) => console.warn('Cinema video unavailable, keeping the still.', e));
  Promise.race([
    Promise.all([minTime, new Promise((r) => { const iv = setInterval(() => { if (real >= 1) { clearInterval(iv); r(); } }, 60); })]),
    new Promise((r) => setTimeout(r, 2600)),
  ]).then(go);
}

/* ───────── Headline word reveals ───────── */
function splitWords(el) {
  const wrap = (node) => [...node.childNodes].forEach((n) => {
    if (n.nodeType === 3) {
      const frag = document.createDocumentFragment();
      n.textContent.split(/(\s+)/).forEach((part) => {
        if (!part) return;
        if (/^\s+$/.test(part)) { frag.append(' '); return; }
        const m = document.createElement('span'); m.className = 'wm';
        const s = document.createElement('span'); s.textContent = part; m.append(s); frag.append(m);
      });
      n.replaceWith(frag);
    } else if (n.nodeType === 1) {
      const m = document.createElement('span'); m.className = 'wm';
      n.replaceWith(m); const s = document.createElement('span'); s.append(n); m.append(s);
    }
  });
  wrap(el);
  return $$('.wm > span', el);
}
function initHeadlines() {
  if (reduce) return;
  $$('main h2.display-md, main h2.display-lg').forEach((h) => {
    const words = splitWords(h);
    gsap.set(words, { yPercent: 110 });
    ScrollTrigger.create({ trigger: h, start: 'top 85%', once: true, onEnter: () => gsap.to(words, { yPercent: 0, duration: 1.1, ease: 'expo.out', stagger: 0.05 }) });
  });
}

/* ───────── Services: pinned showcase ───────── */
function initServices() {
  const section = $('[data-services]');
  const items = $$('.svc', section);
  const imgs = $$('[data-svc-frame] img', section);
  const idx = $('[data-svc-index]');
  let active = 0;
  const setActive = (i) => {
    if (i === active) return;
    imgs[active].classList.remove('is-active'); imgs[active].classList.add('is-leaving');
    const prev = imgs[active];
    setTimeout(() => prev.classList.remove('is-leaving'), 1000);
    items[active].classList.remove('is-active');
    active = i;
    imgs[i].classList.add('is-active'); items[i].classList.add('is-active');
    idx.textContent = String(i + 1).padStart(2, '0');
  };

  const mm = gsap.matchMedia();
  mm.add('(min-width: 901px) and (prefers-reduced-motion: no-preference)', () => {
    const st = ScrollTrigger.create({
      trigger: section, start: 'top top', end: () => `+=${window.innerHeight * 3.2}`, pin: '.services-pin', scrub: true,
      onUpdate: (self) => setActive(Math.min(items.length - 1, Math.floor(self.progress * items.length))),
    });
    const onClick = (i) => () => {
      const y = st.start + ((i + 0.5) / items.length) * (st.end - st.start);
      window.__laetixLenis ? window.__laetixLenis.scrollTo(y, { duration: 1.2 }) : window.scrollTo(0, y);
    };
    const handlers = items.map((it, i) => { const h = onClick(i); $('.svc-btn', it).addEventListener('click', h); return h; });
    gsap.fromTo('[data-svc-frame]', { clipPath: 'inset(12% 12% 12% 12%)' }, { clipPath: 'inset(0% 0% 0% 0%)', ease: 'none', scrollTrigger: { trigger: section, start: 'top 85%', end: 'top top', scrub: true } });
    return () => items.forEach((it, i) => $('.svc-btn', it).removeEventListener('click', handlers[i]));
  });
  mm.add('(max-width: 900px), (prefers-reduced-motion: reduce)', () => {
    const handlers = items.map((it, i) => { const h = () => setActive(i); $('.svc-btn', it).addEventListener('click', h); return h; });
    return () => items.forEach((it, i) => $('.svc-btn', it).removeEventListener('click', handlers[i]));
  });
}

/* ───────── Process: vertical scroll, horizontal pan ───────── */
function initProcess() {
  if (reduce) return;
  const section = $('[data-process]');
  const track = $('[data-process-track]');
  const bar = $('[data-process-bar]');
  const distance = () => Math.max(0, track.scrollWidth - window.innerWidth);
  const pan = gsap.to(track, {
    x: () => -distance(), ease: 'none',
    scrollTrigger: {
      trigger: section, start: 'top top', end: () => `+=${distance()}`, pin: '.process-pin', scrub: 0.8, invalidateOnRefresh: true,
      onUpdate: (self) => gsap.set(bar, { scaleX: self.progress }),
    },
  });
  $$('.step', track).forEach((step) => {
    gsap.fromTo($('.step-verb', step), { xPercent: 18 }, { xPercent: -6, ease: 'none', scrollTrigger: { trigger: step, containerAnimation: pan, start: 'left right', end: 'right left', scrub: true } });
    gsap.fromTo(step, { rotate: 3, y: 40 }, { rotate: 0, y: 0, ease: 'none', scrollTrigger: { trigger: step, containerAnimation: pan, start: 'left right', end: 'left 60%', scrub: true } });
  });
}

/* ───────── Bento spotlight ───────── */
function initSpotlight() {
  if (!finePointer) return;
  $$('[data-spot]').forEach((cell) => cell.addEventListener('pointermove', (e) => {
    const r = cell.getBoundingClientRect();
    cell.style.setProperty('--mx', `${e.clientX - r.left}px`);
    cell.style.setProperty('--my', `${e.clientY - r.top}px`);
  }));
}

/* ───────── Certificate ───────── */
function initDoc() {
  if (reduce) return;
  gsap.fromTo('[data-doc-card]', { rotateX: 44, rotateZ: 10, y: 110, scale: 0.86 }, {
    rotateX: 0, rotateZ: 3, y: 0, scale: 1, ease: 'none',
    scrollTrigger: { trigger: '.company', start: 'top 95%', end: 'center 55%', scrub: 0.6 },
  });
  gsap.fromTo('.doc-seal', { scale: 2, opacity: 0, rotate: -50 }, {
    scale: 1, opacity: 1, rotate: -14, duration: 0.55, ease: 'back.out(2.2)',
    scrollTrigger: { trigger: '.company', start: 'center 60%', toggleActions: 'play none none reverse' },
  });
}

/* ───────── Reveals ───────── */
function initReveals() {
  const els = $$('.services-side .svc-list, .services-visual, .why-title + .bento .cell, .company-info > :not(h2), .founder-photo, .founder-body > :not(h2), .tools-title, .faq-list details, .contact-head > :not(h2), .form > *, .process-intro .lede');
  els.forEach((el) => el.setAttribute('data-reveal', ''));
  if (reduce) return;
  ScrollTrigger.batch(els, {
    start: 'top 90%', once: true,
    onEnter: (batch) => gsap.to(batch, { opacity: 1, y: 0, duration: 1.1, ease: 'expo.out', stagger: 0.07, overwrite: true }),
  });
}

function initMagnetic() {
  if (reduce || !finePointer) return;
  $$('[data-magnetic]').forEach((el) => {
    const xTo = gsap.quickTo(el, 'x', { duration: 0.6, ease: 'expo.out' });
    const yTo = gsap.quickTo(el, 'y', { duration: 0.6, ease: 'expo.out' });
    el.addEventListener('pointermove', (e) => { const r = el.getBoundingClientRect(); xTo((e.clientX - (r.left + r.width / 2)) * 0.22); yTo((e.clientY - (r.top + r.height / 2)) * 0.32); });
    el.addEventListener('pointerleave', () => { xTo(0); yTo(0); });
  });
}

/* ───────── Footer curtain + fitted wordmark ───────── */
function initFooter() {
  const footer = $('[data-footer]');
  const fixed = $('.footer-fixed', footer);
  const inner = $('.footer-inner', footer);
  const word = $('.footer-word', footer);
  const fit = () => {
    const cs = getComputedStyle(inner);
    const avail = inner.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
    word.style.setProperty('--fw', '100px');
    const w = word.scrollWidth, h = word.offsetHeight;
    if (!w) return;
    const rest = fixed.offsetHeight - h;
    const byWidth = (100 * avail) / w;
    const byHeight = (100 * (window.innerHeight - rest - 8)) / h;
    word.style.setProperty('--fw', `${Math.max(40, Math.min(byWidth, byHeight))}px`);
  };
  const size = () => footer.style.setProperty('--footer-h', `${fixed.offsetHeight}px`);
  fit(); size();
  document.fonts?.ready.then(() => { fit(); size(); ScrollTrigger.refresh(); });
  window.addEventListener('resize', fit);
  new ResizeObserver(size).observe(fixed);
  if (reduce) return;
  gsap.fromTo($$('.ch', word), { yPercent: 105 }, { yPercent: 0, ease: 'none', stagger: 0.07, scrollTrigger: { trigger: footer, start: 'top bottom', end: 'bottom bottom', scrub: 0.5 } });
}

/* ───────── Contact form ───────── */
function initForm() {
  const form = $('[data-form]');
  const status = $('[data-form-status]');
  const submit = $('[data-submit]');
  const label = $('.btn-label', submit);
  const emailOk = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);

  $('[data-copy-request]')?.addEventListener('click', () => {
    const msg = $('#f-msg');
    if (!msg.value.trim()) msg.value = 'Hello, please send me a copy of your Certificate of Incorporation.';
  });

  const rules = {
    name: (v) => (v.trim().length < 2 ? 'Please tell us your name.' : ''),
    email: (v) => (!v.trim() ? 'We need an email address to reply to.' : !emailOk(v.trim()) ? 'That email address does not look complete.' : ''),
    message: (v) => (v.trim().length < 10 ? 'A sentence or two about the project, please.' : ''),
  };
  const check = (name) => {
    const input = form.elements[name];
    const msg = rules[name](input.value);
    input.closest('.field').classList.toggle('has-error', !!msg);
    input.setAttribute('aria-invalid', msg ? 'true' : 'false');
    $(`#${input.id}-err`).textContent = msg;
    return !msg;
  };
  Object.keys(rules).forEach((n) => {
    const input = form.elements[n];
    input.addEventListener('blur', () => { if (input.value) check(n); });
    input.addEventListener('input', () => { if (input.closest('.field').classList.contains('has-error')) check(n); });
  });

  const success = (title, body) => {
    const box = document.createElement('div');
    box.className = 'form-success'; box.setAttribute('role', 'status');
    box.innerHTML = `<i class="ph ph-check-circle" aria-hidden="true"></i><h3>${title}</h3><p>${body}</p>`;
    form.replaceWith(box);
    if (!reduce) gsap.from(box, { y: 24, opacity: 0, duration: 0.9, ease: 'expo.out' });
    ScrollTrigger.refresh();
  };

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    status.textContent = ''; status.classList.remove('is-error');
    const ok = Object.keys(rules).map(check).every(Boolean);
    if (!ok) { form.querySelector('[aria-invalid="true"]')?.focus(); return; }
    const data = {
      name: form.elements.name.value.trim(), email: form.elements.email.value.trim(), company: form.elements.company.value.trim(),
      needs: $$('input[name="need"]:checked', form).map((i) => i.value).join(', '), message: form.elements.message.value.trim(),
    };
    data.website = form.elements.website?.value || ''; // honeypot: people never see this field
    let useMailApp = !company.formEndpoint;
    if (company.formEndpoint) {
      submit.disabled = true; label.textContent = 'Sending...';
      try {
        const res = await fetch(company.formEndpoint, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(data) });
        // 503/404: the email service is not set up on this deployment yet, so hand over to the visitor's email app.
        if (res.status === 503 || res.status === 404) useMailApp = true;
        else if (!res.ok) throw new Error(String(res.status));
        else return success(`Thanks, ${data.name.split(' ')[0]}.`, 'Your message is with us, and a confirmation is on its way to your inbox. Expect a reply within one working day.');
      } catch {
        submit.disabled = false; label.textContent = 'Send message';
        status.classList.add('is-error');
        status.innerHTML = `The message did not go through. Try again, or email us at <a class="link-under" href="mailto:${company.email}">${company.email}</a>.`;
        return;
      }
    }
    if (!useMailApp) return;
    const subject = `Project enquiry from ${data.name}${data.company ? ` (${data.company})` : ''}`;
    const body = [`Name: ${data.name}`, `Email: ${data.email}`, data.company && `Business: ${data.company}`, data.needs && `Looking for: ${data.needs}`, '', data.message]
      .filter((l) => l !== false && l !== '').join('\n');
    window.location.href = `mailto:${company.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    success('Almost done.', `Your email app should now be open with the message ready. Press send there. If nothing opened, write to <a href="mailto:${company.email}">${company.email}</a>.`);
  });
}

/* ───────── Boot ───────── */
applyCompany();
initClock();
initMarquee();
const lenis = initScroll();
window.__laetixLenis = lenis;
if (import.meta.env.DEV) window.__ST = ScrollTrigger;
initMenu(lenis);
initNav();
// Pinned sections are created in page order so each pushes the ones after it.
initCinema();
initServices();
initProcess();
initHeadlines();
initSpotlight();
initDoc();
initReveals();
initMagnetic();
initFooter();
initForm();
bootSequence();

window.addEventListener('load', () => ScrollTrigger.refresh());
