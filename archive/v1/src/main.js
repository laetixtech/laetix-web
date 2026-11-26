import '@fontsource-variable/bricolage-grotesque/wdth.css';
import '@fontsource-variable/geist';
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
root.classList.add(reduce ? 'no-motion' : 'motion');
// Start from the top on reload so the pinned hero and intro always begin in place.
if ('scrollRestoration' in history && !location.hash) { history.scrollRestoration = 'manual'; window.scrollTo(0, 0); }

const store = {
  get(k) { try { return localStorage.getItem(k); } catch { return null; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch { /* storage blocked */ } },
};

/* ───────────── Company data → page ───────────── */
function applyCompany() {
  $$('[data-company]').forEach((el) => {
    const v = company[el.dataset.company];
    if (v) el.textContent = v;
  });

  $$('[data-reg]').forEach((el) => {
    const v = company.registration[el.dataset.reg];
    if (v) el.textContent = v;
    else el.classList.add('is-empty');
  });

  const reg = company.registration;
  const regLink = $('[data-registry-link]');
  if (reg.registryUrl && regLink) { regLink.href = reg.registryUrl; regLink.hidden = false; }

  const legalReg = $('[data-legal-reg]');
  if (legalReg && reg.number) {
    legalReg.textContent = `Registered${reg.country ? ` in ${reg.country}` : ''}, ${reg.number}`;
    legalReg.hidden = false;
  }

  $$('[data-email-link]').forEach((a) => { a.href = `mailto:${company.email}`; });
  const year = $('[data-year]'); if (year) year.textContent = new Date().getFullYear();

  // Certificate scan, if provided.
  const img = $('[data-cert]');
  const fallback = $('[data-cert-fallback]');
  if (company.certificate && img) {
    img.onload = () => { img.hidden = false; fallback.hidden = true; };
    img.src = company.certificate;
  }

  // Direct contact options.
  const direct = $('[data-contact-direct]');
  const items = [
    { href: `mailto:${company.email}`, icon: 'ph-envelope-simple', label: company.email },
    company.whatsapp && { href: `https://wa.me/${company.whatsapp}`, icon: 'ph-whatsapp-logo', label: 'Message on WhatsApp', ext: true },
  ].filter(Boolean);
  direct.innerHTML = items.map((i) =>
    `<li><a href="${i.href}"${i.ext ? ' target="_blank" rel="noopener"' : ''}><i class="ph ${i.icon}" aria-hidden="true"></i><span>${i.label}</span></a></li>`
  ).join('');

  // Socials in the footer.
  const socials = $('[data-socials]');
  const links = [
    ['LinkedIn', company.linkedin], ['Instagram', company.instagram], ['X', company.x],
    company.whatsapp && ['WhatsApp', `https://wa.me/${company.whatsapp}`],
  ].filter((l) => l && l[1]);
  if (links.length) {
    socials.insertAdjacentHTML('beforeend', links.map(([n, u]) => `<a href="${u}" target="_blank" rel="noopener">${n}</a>`).join(''));
  } else {
    socials.remove();
  }
}

/* ───────────── Theme toggle ───────────── */
function initTheme() {
  const btn = $('[data-theme-toggle]');
  const sysDark = window.matchMedia('(prefers-color-scheme: dark)');
  const current = () => root.dataset.theme || (sysDark.matches ? 'dark' : 'light');
  const meta = $('meta[name="theme-color"]');
  const sync = () => { meta.content = current() === 'dark' ? '#121311' : '#E9EAE4'; };
  sync();
  btn.addEventListener('click', () => {
    const next = current() === 'dark' ? 'light' : 'dark';
    root.dataset.theme = next;
    store.set('laetix-theme', next);
    sync();
  });
  sysDark.addEventListener('change', sync);
}

/* ───────────── Local time (bento) ───────────── */
function initClock() {
  const el = $('[data-local-time]');
  if (!el) return;
  const fmt = new Intl.DateTimeFormat(undefined, { hour: '2-digit', minute: '2-digit' });
  const tick = () => { el.textContent = fmt.format(new Date()); };
  tick();
  setInterval(tick, 15000);
}

/* ───────────── Tools marquee ───────────── */
function initMarquee() {
  const icons = [siTypescript, siReact, siNextdotjs, siNodedotjs, siNestjs, siExpo, siTailwindcss, siPostgresql,
    siMongodb, siFirebase, siSupabase, siFigma, siVercel, siStripe, siDocker, siPrisma, siApple, siAndroid];
  const group = (hidden) => `<div class="marquee-group"${hidden ? ' aria-hidden="true"' : ''}>${icons.map((i) =>
    `<span class="tool" ${hidden ? '' : `role="img" aria-label="${i.title}"`} title="${i.title}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${i.path}"/></svg></span>`
  ).join('')}</div>`;
  $('[data-marquee-track]').innerHTML = group(false) + group(true);
}

/* ───────────── Mobile menu ───────────── */
function initMenu(lenis) {
  const btn = $('[data-menu-toggle]');
  const menu = $('[data-menu]');
  const set = (open) => {
    btn.setAttribute('aria-expanded', String(open));
    btn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    menu.hidden = !open;
    if (open) { lenis?.stop(); gsap.fromTo($$('a', menu), { yPercent: 40, opacity: 0 }, { yPercent: 0, opacity: 1, stagger: .05, duration: .6, ease: 'expo.out' }); }
    else lenis?.start();
  };
  btn.addEventListener('click', () => set(btn.getAttribute('aria-expanded') !== 'true'));
  $$('a', menu).forEach((a) => a.addEventListener('click', () => set(false)));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !menu.hidden) set(false); });
}

/* ───────────── Smooth scroll + anchors ───────────── */
function initScroll() {
  let lenis = null;
  if (!reduce) {
    lenis = new Lenis({ lerp: 0.1, wheelMultiplier: 1 });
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
      if (lenis) lenis.scrollTo(target, { offset: id === '#top' ? 0 : -8, duration: 1.4 });
      else if (target === 0) window.scrollTo(0, 0);
      else target.scrollIntoView();
      if (id !== '#top') history.replaceState(null, '', id);
    });
  });
  return lenis;
}

/* ───────────── Nav state ───────────── */
function initNav() {
  const nav = $('[data-nav]');
  ScrollTrigger.create({
    start: 0, end: 'max',
    onUpdate(self) {
      const y = self.scroll();
      nav.classList.toggle('is-scrolled', y > 12);
      const menuOpen = $('[data-menu-toggle]').getAttribute('aria-expanded') === 'true';
      nav.classList.toggle('is-hidden', !menuOpen && y > 400 && self.direction === 1);
    },
  });
}

/* ───────────── Hero: the frame grows to full screen ───────────── */
function initHero() {
  const hero = $('[data-hero]');
  const media = $('[data-hero-media]');
  const slot = $('[data-hero-slot]');
  const inner = $('.hero-inner', hero);
  const caption = $('.hero-caption', hero);
  let box = { t: 0, r: 0, b: 0, l: 0 };

  const measure = () => {
    const W = hero.clientWidth;
    const H = hero.clientHeight;
    const t = slot.offsetTop;
    const l = slot.offsetLeft + inner.offsetLeft;
    box = { t, l, r: W - (l + slot.offsetWidth), b: H - (t + slot.offsetHeight) };
  };

  const setFrame = (p) => {
    const k = 1 - p;
    media.style.setProperty('--t', `${box.t * k}px`);
    media.style.setProperty('--r', `${box.r * k}px`);
    media.style.setProperty('--b', `${box.b * k}px`);
    media.style.setProperty('--l', `${box.l * k}px`);
    media.style.setProperty('--co', `${10 - 34 * p}px`);
    media.style.setProperty('--s', `${1.18 - 0.18 * p}`);
    media.style.setProperty('--scrim', `${Math.min(1, Math.max(0, (p - 0.45) / 0.4))}`);
    media.style.setProperty('--corner', p > 0.6 ? '#F3F4F0' : 'var(--ink)');
  };

  measure();
  setFrame(0);

  if (reduce) {
    window.addEventListener('resize', () => { measure(); setFrame(0); });
    return;
  }

  const state = { p: 0 };
  const tl = gsap.timeline({
    scrollTrigger: {
      trigger: hero,
      start: 'top top',
      end: '+=140%',
      pin: true,
      scrub: 0.6,
      invalidateOnRefresh: true,
      onRefreshInit: () => { gsap.set(inner, { clearProps: 'transform,opacity' }); },
      onRefresh: () => { measure(); setFrame(state.p); },
    },
  });
  tl.to(state, { p: 1, duration: 1, ease: 'power2.inOut', onUpdate: () => setFrame(state.p) }, 0)
    .to(inner, { yPercent: -10, opacity: 0, duration: 0.4, ease: 'power1.in' }, 0)
    .fromTo(caption, { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 0.3, ease: 'power2.out' }, 0.72);
}

/* ───────────── Intro + hero entrance ───────────── */
function playIntro() {
  const intro = $('.intro');
  const lines = $$('.hero-title .line > span');
  const rest = [$('.hero-sub'), $('.cta-row'), $('.nav-inner')];
  if (reduce) { intro?.remove(); return; }

  const seen = (() => { try { return sessionStorage.getItem('laetix-intro'); } catch { return null; } })();
  try { sessionStorage.setItem('laetix-intro', '1'); } catch { /* ignore */ }

  intro.style.animation = 'none';
  gsap.set(lines, { yPercent: 110 });
  gsap.set(rest, { opacity: 0, y: 16 });
  gsap.set('.hero-media', { opacity: 0 });

  const tl = gsap.timeline({ defaults: { ease: 'expo.out' }, onComplete: () => intro.remove() });
  if (!seen) {
    const c1 = $('.intro-mark .c1'), c2 = $('.intro-mark .c2'), px = $('.intro-mark .px');
    [c1, c2].forEach((p) => { const L = p.getTotalLength(); gsap.set(p, { strokeDasharray: L, strokeDashoffset: L }); });
    gsap.set(px, { scale: 0, transformOrigin: '50% 50%' });
    tl.to([c1, c2], { strokeDashoffset: 0, duration: 0.7, ease: 'power3.inOut' }, 0.1)
      .to(px, { scale: 1, duration: 0.5, ease: 'back.out(2.5)' }, 0.55)
      .to(intro, { yPercent: -100, duration: 0.9, ease: 'expo.inOut' }, 1.0);
  } else {
    tl.to(intro, { opacity: 0, duration: 0.3, ease: 'power1.out' }, 0);
  }
  const at = seen ? 0.1 : 1.45;
  tl.to(lines, { yPercent: 0, duration: 1.2, stagger: 0.09 }, at)
    .to('.hero-media', { opacity: 1, duration: 1.2, ease: 'power2.out' }, at + 0.15)
    .to(rest, { opacity: 1, y: 0, duration: 1, stagger: 0.08, clearProps: 'transform' }, at + 0.3);
}

/* ───────────── Manifesto: words fill as you read ───────────── */
function initManifesto() {
  const p = $('[data-fill]');
  if (!p) return;
  const wrap = (node) => {
    [...node.childNodes].forEach((n) => {
      if (n.nodeType === 3) {
        const frag = document.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach((part) => {
          if (!part) return;
          if (/^\s+$/.test(part)) frag.append(' ');
          else { const s = document.createElement('span'); s.className = 'w'; s.textContent = part; frag.append(s); }
        });
        n.replaceWith(frag);
      } else if (n.nodeType === 1) wrap(n);
    });
  };
  wrap(p);
  if (reduce) return;
  gsap.to($$('.w', p), {
    '--wo': 1, ease: 'none', stagger: 0.1,
    scrollTrigger: { trigger: p, start: 'top 78%', end: 'bottom 42%', scrub: 0.4 },
  });
}

/* ───────────── Services: vertical scroll, horizontal pan ───────────── */
function initPan() {
  if (reduce) return;
  const section = $('[data-pan]');
  const track = $('[data-pan-track]');
  const bar = $('[data-pan-progress]');
  const distance = () => Math.max(0, track.scrollWidth - window.innerWidth);

  const pan = gsap.to(track, {
    x: () => -distance(),
    ease: 'none',
    scrollTrigger: {
      trigger: section,
      start: 'top top',
      end: () => `+=${distance()}`,
      pin: true,
      scrub: 0.8,
      invalidateOnRefresh: true,
      onUpdate: (self) => gsap.set(bar, { scaleX: self.progress }),
    },
  });

  $$('.svc', track).forEach((card) => {
    gsap.fromTo($('img', card), { xPercent: -7 }, {
      xPercent: 7, ease: 'none',
      scrollTrigger: { trigger: card, containerAnimation: pan, start: 'left right', end: 'right left', scrub: true },
    });
  });
}

/* ───────────── Process: sticky stack ───────────── */
function initStack() {
  const cards = $$('.stack-card');
  cards.forEach((c, i) => c.style.setProperty('--i', i));
  if (reduce) return;
  cards.forEach((card, i) => {
    const next = cards[i + 1];
    if (!next) return;
    gsap.to(card, {
      scale: 0.94, '--dim': 0.55, ease: 'none',
      scrollTrigger: { trigger: next, start: 'top bottom', end: 'top 30%', scrub: true },
    });
  });
}

/* ───────────── Certificate: laid down on the desk ───────────── */
function initDoc() {
  if (reduce) return;
  const doc = $('[data-doc-card]');
  const seal = $('.doc-seal');
  gsap.fromTo(doc,
    { rotateX: 42, rotateZ: -9, y: 90, scale: 0.88 },
    { rotateX: 0, rotateZ: -2, y: 0, scale: 1, ease: 'none',
      scrollTrigger: { trigger: '.company', start: 'top 90%', end: 'center 55%', scrub: 0.6 } });
  if (seal) {
    gsap.fromTo(seal, { scale: 1.8, opacity: 0, rotate: -40 }, {
      scale: 1, opacity: 1, rotate: -14, duration: 0.5, ease: 'back.out(2)',
      scrollTrigger: { trigger: '.company', start: 'center 58%', toggleActions: 'play none none reverse' },
    });
  }
}

/* ───────────── Generic reveals ───────────── */
function initReveals() {
  const els = $$('.section-head, .why-title, .cell, .company-info > *, .faq .display-md, .faq-list details, .contact-head > *, .form > *, .tools-title');
  els.forEach((el) => el.setAttribute('data-reveal', ''));
  if (reduce) return;
  ScrollTrigger.batch(els, {
    start: 'top 88%',
    once: true,
    onEnter: (batch) => gsap.to(batch, { opacity: 1, y: 0, duration: 1, ease: 'expo.out', stagger: 0.07, overwrite: true }),
  });
}

/* ───────────── Magnetic primary CTA ───────────── */
function initMagnetic() {
  if (reduce || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  $$('[data-magnetic]').forEach((el) => {
    const xTo = gsap.quickTo(el, 'x', { duration: 0.6, ease: 'expo.out' });
    const yTo = gsap.quickTo(el, 'y', { duration: 0.6, ease: 'expo.out' });
    el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect();
      xTo((e.clientX - (r.left + r.width / 2)) * 0.25);
      yTo((e.clientY - (r.top + r.height / 2)) * 0.35);
    });
    el.addEventListener('pointerleave', () => { xTo(0); yTo(0); });
  });
}

/* ───────────── Footer curtain ───────────── */
function initFooter() {
  const footer = $('[data-footer]');
  const fixed = $('.footer-fixed', footer);
  const word = $('.footer-word', footer);
  const inner = $('.footer-inner', footer);
  // Fit the wordmark exactly to the container width.
  const fit = () => {
    const cs = getComputedStyle(inner);
    const avail = inner.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
    word.style.setProperty('--fw', '100px');
    const w = word.scrollWidth;
    if (w) word.style.setProperty('--fw', `${(100 * avail) / w}px`);
  };
  const size = () => footer.style.setProperty('--footer-h', `${fixed.offsetHeight}px`);

  word.innerHTML = [...word.textContent].map((c) => `<span class="ch">${c}</span>`).join('');
  fit(); size();
  document.fonts?.ready.then(() => { fit(); size(); });
  window.addEventListener('resize', fit);
  new ResizeObserver(size).observe(fixed);
  if (reduce) return;
  gsap.fromTo($$('.ch', word), { yPercent: 100 }, {
    yPercent: 0, ease: 'none', stagger: 0.06,
    scrollTrigger: { trigger: footer, start: 'top bottom', end: 'bottom bottom', scrub: 0.5 },
  });
}

/* ───────────── Contact form ───────────── */
function initForm() {
  const form = $('[data-form]');
  const status = $('[data-form-status]');
  const submit = $('[data-submit]');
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
    const field = input.closest('.field');
    field.classList.toggle('has-error', !!msg);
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
    box.className = 'form-success';
    box.setAttribute('role', 'status');
    box.innerHTML = `<i class="ph ph-check-circle" aria-hidden="true"></i><h3>${title}</h3><p>${body}</p>`;
    form.replaceWith(box);
    if (!reduce) gsap.from(box, { y: 20, opacity: 0, duration: 0.8, ease: 'expo.out' });
    ScrollTrigger.refresh();
  };

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    status.textContent = ''; status.classList.remove('is-error');
    const ok = Object.keys(rules).map(check).every(Boolean);
    if (!ok) { form.querySelector('[aria-invalid="true"]')?.focus(); return; }

    const data = {
      name: form.elements.name.value.trim(),
      email: form.elements.email.value.trim(),
      company: form.elements.company.value.trim(),
      needs: $$('input[name="need"]:checked', form).map((i) => i.value).join(', '),
      message: form.elements.message.value.trim(),
    };

    if (company.formEndpoint) {
      submit.disabled = true; submit.querySelector('span').textContent = 'Sending...';
      try {
        const res = await fetch(company.formEndpoint, {
          method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(data),
        });
        if (!res.ok) throw new Error(String(res.status));
        success(`Thanks, ${data.name.split(' ')[0]}.`, 'Your message is with us. Expect a reply within one working day.');
      } catch {
        submit.disabled = false; submit.querySelector('span').textContent = 'Send message';
        status.classList.add('is-error');
        status.innerHTML = `The message did not go through. Try again, or email us directly at <a class="link-arrow" href="mailto:${company.email}">${company.email}</a>.`;
      }
      return;
    }

    const subject = `Project enquiry from ${data.name}${data.company ? ` (${data.company})` : ''}`;
    const body = [
      `Name: ${data.name}`, `Email: ${data.email}`, data.company && `Business: ${data.company}`,
      data.needs && `Looking for: ${data.needs}`, '', data.message,
    ].filter((l) => l !== false && l !== '').join('\n');
    window.location.href = `mailto:${company.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    success('Almost done.', `Your email app should now be open with the message ready. Press send there. If nothing opened, write to <a class="link-arrow" href="mailto:${company.email}">${company.email}</a>.`);
  });
}

/* ───────────── Boot ───────────── */
applyCompany();
initTheme();
initClock();
initMarquee();
const lenis = initScroll();
if (import.meta.env.DEV) window.__lenis = lenis;
initMenu(lenis);
initNav();
// ScrollTriggers must be created in page order so pinned sections push later triggers down.
initHero();
initManifesto();
initPan();
initStack();
initDoc();
initReveals();
initMagnetic();
initFooter();
initForm();
playIntro();

// Fonts change line lengths; re-measure pinned sections once they are in.
document.fonts?.ready.then(() => ScrollTrigger.refresh());
window.addEventListener('load', () => ScrollTrigger.refresh());
