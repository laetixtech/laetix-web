import '@fontsource-variable/inter-tight';
import '@fontsource-variable/newsreader/opsz-italic.css';
import '@fontsource-variable/geist-mono';
import './philip.css';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

// Headlines: split into words that slide up from a mask.
document.querySelectorAll('[data-split]').forEach((el) => {
  const walk = (node) => {
    [...node.childNodes].forEach((n) => {
      if (n.nodeType === 3) {
        const frag = document.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach((part) => {
          if (!part) return;
          if (/^\s+$/.test(part)) { frag.append(part); return; }
          const w = document.createElement('span'); w.className = 'word';
          const i = document.createElement('span'); i.textContent = part; w.append(i); frag.append(w);
        });
        n.replaceWith(frag);
      } else if (n.nodeType === 1) walk(n);
    });
  };
  walk(el);
  el.querySelectorAll('.word > span').forEach((s, i) => { s.style.transitionDelay = `${i * 45}ms`; });
});

// Reveal on scroll.
const io = new IntersectionObserver((entries) => entries.forEach((e) => {
  if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
}), { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });
document.querySelectorAll('[data-reveal], [data-split]').forEach((el, i) => {
  if (el.matches('[data-reveal]') && el.parentElement) {
    const sibs = [...el.parentElement.children].filter((c) => c.matches('[data-reveal]'));
    el.style.transitionDelay = `${Math.min(sibs.indexOf(el), 4) * 90}ms`;
  }
  io.observe(el);
});

// Nav background after the hero.
const nav = document.querySelector('.nav');
const onScroll = () => nav.classList.toggle('is-solid', scrollY > 40);
addEventListener('scroll', onScroll, { passive: true }); onScroll();

// Count-up stats.
document.querySelectorAll('[data-count]').forEach((el) => {
  const end = +el.dataset.count;
  if (reduce) return;
  const o = { v: 0 };
  ScrollTrigger.create({ trigger: el, start: 'top 85%', once: true,
    onEnter: () => gsap.to(o, { v: end, duration: 1.4, ease: 'power3.out', onUpdate: () => { el.textContent = Math.round(o.v); } }) });
});

// VitRide phones drift sideways as you scroll through the section.
const track = document.querySelector('.phones-track');
if (track && !reduce) {
  gsap.fromTo(track, { x: () => innerWidth * 0.08 }, {
    x: () => -(track.scrollWidth - innerWidth) - innerWidth * 0.04, ease: 'none',
    scrollTrigger: { trigger: '[data-phones]', start: 'top bottom', end: 'bottom top', scrub: 0.6, invalidateOnRefresh: true },
  });
}
