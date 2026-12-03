// Brand kit: logo files, colours, type and the email signature.
import { $, toast } from './ui.js';

const LOGOS = [
  { name: 'Logo on navy', file: 'laetix-logo-on-navy', bg: '#082742', png: '-2400.png' },
  { name: 'Logo on white', file: 'laetix-logo-on-white', bg: '#FEFFFA', png: '-2400.png' },
  { name: 'Logo on pear', file: 'laetix-logo-on-pear', bg: '#D2FA00', png: '-2400.png' },
  { name: 'Logo, transparent, light text', file: 'laetix-logo-light-transparent', bg: '#0B3150', png: '-2400.png', clear: true },
  { name: 'Logo, transparent, dark text', file: 'laetix-logo-dark-transparent', bg: '#FEFFFA', png: '-2400.png', clear: true },
  { name: 'Mark only, light', file: 'laetix-mark-light', bg: '#082742', png: '-1024.png', clear: true },
  { name: 'Mark only, dark', file: 'laetix-mark-dark', bg: '#FEFFFA', png: '-1024.png', clear: true },
  { name: 'Profile picture', file: 'laetix-profile-picture', bg: '#082742', png: '.png' },
  { name: 'Profile picture, pear', file: 'laetix-profile-picture-pear', bg: '#D2FA00', png: '.png' },
  { name: 'App icon', file: 'laetix-app-icon', bg: '#051B2F', png: '-1024.png' },
];

const COLORS = [
  { name: 'Cyan Navy', hex: '#082742', use: 'Main background, text on light' },
  { name: 'Neon Pear', hex: '#D2FA00', use: 'Accent: one word, buttons, the square' },
  { name: 'Ghost', hex: '#FEFFFA', use: 'Text on navy, light backgrounds' },
  { name: 'Deep Navy', hex: '#051B2F', use: 'Darker panels and footers' },
  { name: 'Navy 2', hex: '#0B3150', use: 'Cards on navy' },
];

export function initBrand() {
  $('[data-bk-logos]').innerHTML = LOGOS.map((l) => `
    <figure class="bk-logo">
      <div class="bk-prev${l.clear ? ' is-clear' : ''}" style="--bk:${l.bg}"><img src="/brand/${l.file}.svg" alt="${l.name}" loading="lazy" /></div>
      <figcaption><span>${l.name}</span>
        <span class="bk-dl"><a href="/brand/${l.file}${l.png}" download>PNG</a><a href="/brand/${l.file}.svg" download>SVG</a></span>
      </figcaption>
    </figure>`).join('');

  $('[data-bk-colors]').innerHTML = COLORS.map((c) => `
    <button type="button" class="bk-color" data-hex="${c.hex}" style="--c:${c.hex}">
      <span class="bk-chip"></span><strong>${c.name}</strong><code>${c.hex}</code><span class="muted">${c.use}</span>
    </button>`).join('');
  $('[data-bk-colors]').addEventListener('click', async (e) => {
    const b = e.target.closest('[data-hex]'); if (!b) return;
    try { await navigator.clipboard.writeText(b.dataset.hex); toast(`${b.dataset.hex} copied.`); } catch { toast(b.dataset.hex); }
  });

  // Copy the signature as formatted HTML so it pastes into Zoho as a signature, not as code.
  $('[data-sig-copy]').addEventListener('click', async () => {
    try {
      const html = await (await fetch('/brand/email-signature.html')).text();
      const body = ((html.match(/<body[^>]*>([\s\S]*)<\/body>/i) || [null, html])[1]).replace(/<!--[\s\S]*?-->/g, '').trim();
      const text = new DOMParser().parseFromString(body, 'text/html').body.innerText;
      await navigator.clipboard.write([new ClipboardItem({ 'text/html': new Blob([body], { type: 'text/html' }), 'text/plain': new Blob([text], { type: 'text/plain' }) })]);
      toast('Signature copied. Paste it into Zoho Mail > Settings > Signature.');
    } catch { toast('Your browser blocked copying. Open the signature and copy it by hand.', true); }
  });
  const f = $('[data-sig-frame]');
  f.addEventListener('load', () => { try { f.style.height = `${f.contentDocument.documentElement.scrollHeight + 8}px`; } catch { /* ignore */ } });
}
