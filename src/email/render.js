/**
 * LAETIX email layout. Pure functions, no DOM: used by the admin page (preview + send)
 * and by api/contact.js (website form notifications).
 *
 * Built for real inboxes: table layout, inline styles, 600px card, bulletproof button,
 * PNG images on the website domain, a plain-text twin, and dark-mode rules for Apple Mail,
 * iOS Mail and Outlook.com.
 */

export const SITE = 'https://www.laetixtechnologies.com';
// Images load from the live site. On a local dev server they load from it instead, so the preview works before a deploy.
const IMG = typeof location !== 'undefined' && /^(localhost|127\.0\.0\.1)$/.test(location.hostname) ? `${location.origin}/email` : `${SITE}/email`;

const C = {
  navy: '#082742', deep: '#051B2F', navy2: '#0B3150', line2: '#173F63',
  ghost: '#FEFFFA', pear: '#D2FA00',
  paper: '#F2F3EE', card: '#FFFFFF', soft: '#F6F7F2', line: '#E2E5DC',
  ink: '#10202F', body: '#2E3D4B', muted: '#66737F',
};
const SANS = "-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,'Helvetica Neue',Arial,sans-serif";
const SERIF = "Georgia,'Times New Roman',Times,serif";
const MONO = "ui-monospace,'SF Mono',Menlo,Consolas,'Courier New',monospace";

export const esc = (s = '') => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

/** Inline text: escapes, then **bold**, bare URLs and emails become links, single newlines become <br>. */
function inline(s, linkColor = C.navy) {
  let out = esc(s);
  out = out.replace(/\*\*(.+?)\*\*/g, '<strong style="font-weight:700;">$1</strong>');
  out = out.replace(/(https?:\/\/[^\s<]+[^\s<.,;:!?)])/g, `<a href="$1" style="color:${linkColor};text-decoration:underline;">$1</a>`);
  out = out.replace(/(^|[\s(])([\w.+-]+@[\w-]+\.[\w.-]+\w)/g, `$1<a href="mailto:$2" style="color:${linkColor};text-decoration:underline;">$2</a>`);
  return out.replace(/\n/g, '<br>');
}

/** Headline: *word* turns into the italic serif accent from the website ("Build it *right.*"). */
function headlineHtml(s) {
  return esc(s).replace(/\*(.+?)\*/g, `<span class="accent" style="font-family:${SERIF};font-style:italic;font-weight:400;color:${C.pear};letter-spacing:-0.5px;">$1</span>`);
}

const plain = (s = '') => String(s).replace(/\*\*(.+?)\*\*/g, '$1').replace(/\*(.+?)\*/g, '$1');

/* Dark mode. The same rules are emitted for the real media query, Outlook.com's
   data-ogsc/ogsb hooks, and the admin preview's .force-dark switch. */
const DARK_RULES = [
  ['.bg-paper', `background:${C.deep}!important;background-color:${C.deep}!important;`],
  ['.card', `background:${C.navy2}!important;background-color:${C.navy2}!important;border-color:${C.line2}!important;`],
  ['.soft', `background:${C.navy}!important;background-color:${C.navy}!important;border-color:${C.line2}!important;`],
  ['.rule', `border-color:${C.line2}!important;`],
  ['.t-ink', `color:${C.ghost}!important;`],
  ['.t-body', `color:#D5DCE2!important;`],
  ['.t-muted', `color:#9FB0BF!important;`],
  ['.t-link', `color:${C.pear}!important;`],
  ['.btn-td', `background:${C.pear}!important;background-color:${C.pear}!important;`],
  ['.btn-a', `color:${C.navy}!important;`],
  ['.logo-day', `display:none!important;`],
  ['.logo-night', `display:block!important;max-height:none!important;overflow:visible!important;`],
];
const darkCss = (prefix) => DARK_RULES.map(([sel, decl]) => `${prefix}${sel}{${decl}}`).join('');

function button(label, url) {
  return `
<table role="presentation" cellpadding="0" cellspacing="0" border="0" class="btn">
  <tr>
    <td class="btn-td" bgcolor="${C.navy}" style="border-radius:999px;background:${C.navy};">
      <a class="btn-a" href="${esc(url)}" target="_blank" style="display:inline-block;padding:15px 26px;font-family:${SANS};font-size:15px;line-height:20px;font-weight:700;color:${C.ghost};text-decoration:none;border-radius:999px;letter-spacing:-0.1px;">${esc(label)}&nbsp;&nbsp;&rarr;</a>
    </td>
  </tr>
</table>`;
}

function highlightsHtml(items) {
  const cells = items.map((it, i) => `
      <td class="col" valign="top" width="33.33%" style="width:33.33%;padding:${i === 0 ? '0 10px 0 0' : i === items.length - 1 ? '0 0 0 10px' : '0 10px'};">
        <table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr><td width="10" height="10" bgcolor="${C.pear}" style="width:10px;height:10px;background:${C.pear};font-size:0;line-height:0;">&nbsp;</td></tr></table>
        <p class="t-ink" style="margin:12px 0 4px;font-family:${SANS};font-size:15px;line-height:20px;font-weight:700;color:${C.ink};letter-spacing:-0.2px;">${esc(it.title)}</p>
        <p class="t-muted" style="margin:0;font-family:${SANS};font-size:13px;line-height:19px;color:${C.muted};">${esc(it.text)}</p>
      </td>`).join('');
  return `
<tr><td class="px" style="padding:6px 44px 8px;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" class="soft" bgcolor="${C.soft}" style="background:${C.soft};border:1px solid ${C.line};border-radius:14px;">
    <tr><td style="padding:22px 22px 20px;">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>${cells}</tr></table>
    </td></tr>
  </table>
</td></tr>`;
}

function summaryHtml(rows) {
  const last = rows.length - 1;
  const trs = rows.map((r, i) => `
      <tr>
        <td class="rule" valign="top" style="padding:14px 0;border-top:${i ? `1px solid ${C.line}` : '0'};width:36%;">
          <p class="t-muted" style="margin:0;font-family:${MONO};font-size:11px;line-height:16px;letter-spacing:1.4px;text-transform:uppercase;color:${C.muted};">${esc(r.label)}</p>
        </td>
        <td class="rule" valign="top" style="padding:14px 0;border-top:${i ? `1px solid ${C.line}` : '0'};">
          <p class="t-ink" style="margin:0;font-family:${SANS};font-size:${i === last ? '20px' : '15px'};line-height:${i === last ? '26px' : '22px'};font-weight:${i === last ? 800 : 600};color:${C.ink};letter-spacing:${i === last ? '-0.4px' : '-0.1px'};">${inline(r.value)}</p>
        </td>
      </tr>`).join('');
  return `
<tr><td class="px" style="padding:6px 44px 10px;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" class="soft" bgcolor="${C.soft}" style="background:${C.soft};border:1px solid ${C.line};border-radius:14px;">
    <tr><td style="padding:8px 22px;">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">${trs}</table>
    </td></tr>
  </table>
</td></tr>`;
}

function stepsHtml(steps) {
  const trs = steps.map((s, i) => `
    <tr>
      <td valign="top" width="44" style="width:44px;padding:0 0 18px;">
        <table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr>
          <td align="center" valign="middle" width="32" height="32" bgcolor="${C.navy}" style="width:32px;height:32px;border-radius:8px;background:${C.navy};font-family:${MONO};font-size:12px;line-height:32px;font-weight:700;color:${C.pear};">${String(i + 1).padStart(2, '0')}</td>
        </tr></table>
      </td>
      <td valign="top" style="padding:4px 0 18px 8px;">
        <p class="t-ink" style="margin:0 0 3px;font-family:${SANS};font-size:15px;line-height:20px;font-weight:700;color:${C.ink};">${esc(s.title)}</p>
        <p class="t-body" style="margin:0;font-family:${SANS};font-size:14px;line-height:21px;color:${C.body};">${inline(s.text)}</p>
      </td>
    </tr>`).join('');
  return `
<tr><td class="px" style="padding:8px 44px 6px;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">${trs}</table>
</td></tr>`;
}

function signatureHtml(sig) {
  const links = [
    sig.whatsapp && `<a class="t-link" href="https://wa.me/${esc(sig.whatsapp)}" style="color:${C.navy};text-decoration:underline;">WhatsApp</a>`,
    sig.phone && `<a class="t-link" href="tel:${esc(sig.phone.replace(/\s/g, ''))}" style="color:${C.navy};text-decoration:underline;white-space:nowrap;">${esc(sig.phone).replace(/ /g, '&nbsp;')}</a>`,
    `<a class="t-link" href="${SITE}" style="color:${C.navy};text-decoration:underline;">laetixtechnologies.com</a>`,
  ].filter(Boolean).join(`<span class="t-muted" style="color:${C.muted};">&nbsp;&nbsp;/&nbsp;&nbsp;</span>`);
  return `
<tr><td class="px" style="padding:10px 44px 40px;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td class="rule" style="border-top:1px solid ${C.line};padding-top:26px;">
    <table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr>
      ${sig.photo ? `<td valign="middle" width="64" style="width:64px;padding-right:16px;"><img src="${IMG}/philip.jpg" width="64" height="64" alt="${esc(sig.name)}" style="display:block;width:64px;height:64px;border-radius:50%;border:0;"></td>` : ''}
      <td valign="middle">
        <p class="t-ink" style="margin:0;font-family:${SANS};font-size:16px;line-height:22px;font-weight:700;color:${C.ink};letter-spacing:-0.2px;">${esc(sig.name)}</p>
        <p class="t-muted" style="margin:2px 0 8px;font-family:${SANS};font-size:13px;line-height:18px;color:${C.muted};">${esc(sig.role)}</p>
        <p style="margin:0;font-family:${SANS};font-size:13px;line-height:18px;">${links}</p>
      </td>
    </tr></table>
  </td></tr></table>
</td></tr>`;
}

/**
 * @param {object} o
 *  subject, preheader, eyebrow, headline (supports *accent*), greeting, paragraphs[],
 *  highlights[{title,text}], summary[{label,value}], steps[{title,text}],
 *  cta{label,url}, secondary{label,url}, signoff, signature{name,role,phone,whatsapp,photo},
 *  optOut (string), legal (string), forceDark / forceLight (admin preview only)
 * @returns {{html:string,text:string}}
 */
export function renderEmail(o) {
  const paragraphs = (o.paragraphs || []).map((p) => p.trim()).filter(Boolean);
  const sig = o.signature || {};
  const pad = '&#8199;&#65279;&#847;'.repeat(40);

  const hero = o.headline ? `
<tr><td class="hero" bgcolor="${C.navy}" style="background:${C.navy};border-radius:16px 16px 0 0;padding:34px 44px 36px;" >
  <table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr>
    <td width="8" height="8" bgcolor="${C.pear}" style="width:8px;height:8px;background:${C.pear};font-size:0;line-height:0;">&nbsp;</td>
    <td style="padding-left:10px;font-family:${MONO};font-size:11px;line-height:14px;letter-spacing:2px;text-transform:uppercase;color:#B9C6D2;">${esc(o.eyebrow || 'LAETIX Technologies')}</td>
  </tr></table>
  <h1 class="h1" style="margin:18px 0 0;font-family:${SANS};font-size:36px;line-height:40px;font-weight:800;letter-spacing:-1.3px;color:${C.ghost};">${headlineHtml(o.headline)}</h1>
</td></tr>` : `
<tr><td class="px" style="padding:30px 44px 0;">
  <table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr>
    <td width="8" height="8" bgcolor="${C.pear}" style="width:8px;height:8px;background:${C.pear};font-size:0;line-height:0;">&nbsp;</td>
    <td class="t-muted" style="padding-left:10px;font-family:${MONO};font-size:11px;line-height:14px;letter-spacing:2px;text-transform:uppercase;color:${C.muted};">${esc(o.eyebrow || 'LAETIX Technologies')}</td>
  </tr></table>
</td></tr>`;

  const bodyHtml = [
    o.greeting && `<p class="t-ink" style="margin:0 0 18px;font-family:${SANS};font-size:17px;line-height:26px;font-weight:600;color:${C.ink};">${esc(o.greeting)}</p>`,
    ...paragraphs.map((p) => `<p class="t-body" style="margin:0 0 18px;font-family:${SANS};font-size:16px;line-height:26px;color:${C.body};">${inline(p)}</p>`),
  ].filter(Boolean).join('');

  const ctaHtml = o.cta?.label && o.cta?.url ? `
<tr><td class="px" style="padding:14px 44px ${o.secondary?.label ? '10px' : '30px'};">${button(o.cta.label, o.cta.url)}</td></tr>
${o.secondary?.label && o.secondary?.url ? `<tr><td class="px" style="padding:4px 44px 30px;"><a class="t-link" href="${esc(o.secondary.url)}" style="font-family:${SANS};font-size:14px;line-height:20px;color:${C.navy};text-decoration:underline;">${esc(o.secondary.label)}</a></td></tr>` : ''}` : '';

  const signoff = o.signoff ? `<tr><td class="px" style="padding:0 44px 18px;"><p class="t-body" style="margin:0;font-family:${SANS};font-size:16px;line-height:26px;color:${C.body};">${inline(o.signoff)}</p></td></tr>` : '';

  const html = `<!doctype html>
<html lang="en" xmlns="http://www.w3.org/1999/xhtml" xmlns:v="urn:schemas-microsoft-com:vml" xmlns:o="urn:schemas-microsoft-com:office:office">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="x-apple-disable-message-reformatting">
<meta name="format-detection" content="telephone=no,address=no,email=no,date=no">
<meta name="color-scheme" content="light dark">
<meta name="supported-color-schemes" content="light dark">
<title>${esc(o.subject || '')}</title>
<!--[if mso]><noscript><xml><o:OfficeDocumentSettings><o:PixelsPerInch>96</o:PixelsPerInch></o:OfficeDocumentSettings></xml></noscript><![endif]-->
<style>
  :root{color-scheme:light dark;supported-color-schemes:light dark;}
  body{margin:0!important;padding:0!important;width:100%!important;-webkit-text-size-adjust:100%;-ms-text-size-adjust:100%;}
  table,td{border-collapse:collapse;mso-table-lspace:0pt;mso-table-rspace:0pt;}
  img{border:0;outline:none;text-decoration:none;-ms-interpolation-mode:bicubic;}
  a[x-apple-data-detectors]{color:inherit!important;text-decoration:none!important;}
  @media (max-width:620px){
    .wrap{width:100%!important;}
    .px{padding-left:24px!important;padding-right:24px!important;}
    .hero{padding:28px 24px 30px!important;}
    .h1{font-size:29px!important;line-height:33px!important;letter-spacing:-1px!important;}
    .col{display:block!important;width:100%!important;padding:0 0 18px 0!important;}
    .btn,.btn-td{width:100%!important;}
    .btn-a{display:block!important;text-align:center!important;}
    .outer{padding:16px 8px!important;}
  }
  ${o.forceLight ? '' : `@media (prefers-color-scheme:dark){${darkCss('')}}
  ${darkCss('[data-ogsc] ')}${darkCss('[data-ogsb] ')}`}
  ${o.forceDark ? darkCss('.force-dark ') : ''}
</style>
</head>
<body class="${o.forceDark ? 'force-dark ' : ''}body" style="margin:0;padding:0;background:${C.paper};">
<div style="display:none;font-size:1px;line-height:1px;max-height:0;max-width:0;opacity:0;overflow:hidden;mso-hide:all;">${esc(o.preheader || '')}${pad}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" class="bg-paper" bgcolor="${C.paper}" style="background:${C.paper};">
<tr><td align="center" class="outer" style="padding:36px 12px;">
  <!--[if mso]><table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0"><tr><td><![endif]-->
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" class="wrap" style="width:100%;max-width:600px;">

    <tr><td style="padding:0 6px 20px;">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>
        <td align="left" valign="middle">
          <a href="${SITE}" target="_blank" style="text-decoration:none;">
            <img class="logo-day" src="${IMG}/logo-dark.png" width="112" alt="LAETIX" style="display:block;width:112px;height:auto;border:0;">
            <!--[if !mso]><!--><img class="logo-night" src="${IMG}/logo-light.png" width="112" alt="LAETIX" style="display:none;width:112px;height:auto;max-height:0;overflow:hidden;border:0;"><!--<![endif]-->
          </a>
        </td>
        <td align="right" valign="middle" class="t-muted" style="font-family:${MONO};font-size:10px;line-height:14px;letter-spacing:1.6px;text-transform:uppercase;color:${C.muted};">Web&nbsp;&middot;&nbsp;Apps&nbsp;&middot;&nbsp;Mobile</td>
      </tr></table>
    </td></tr>

    <tr><td class="card" bgcolor="${C.card}" style="background:${C.card};border:1px solid ${C.line};border-radius:18px;">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
        ${hero}
        <tr><td class="px" style="padding:${o.headline ? '34px' : '22px'} 44px 6px;">${bodyHtml}</td></tr>
        ${o.summary?.length ? summaryHtml(o.summary) : ''}
        ${o.steps?.length ? stepsHtml(o.steps) : ''}
        ${o.highlights?.length ? highlightsHtml(o.highlights) : ''}
        ${ctaHtml || '<tr><td style="height:12px;font-size:0;line-height:0;">&nbsp;</td></tr>'}
        ${signoff}
        ${signatureHtml(sig)}
      </table>
    </td></tr>

    <tr><td align="center" style="padding:26px 24px 8px;">
      <table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr>
        <td width="22" height="22" style="width:22px;height:22px;"><img class="logo-day" src="${IMG}/mark-dark.png" width="22" height="22" alt="" style="display:block;width:22px;height:22px;border:0;"><!--[if !mso]><!--><img class="logo-night" src="${IMG}/mark-light.png" width="22" height="22" alt="" style="display:none;width:22px;height:22px;max-height:0;overflow:hidden;border:0;"><!--<![endif]--></td>
      </tr></table>
      <p class="t-muted" style="margin:14px 0 4px;font-family:${MONO};font-size:10px;line-height:16px;letter-spacing:1.4px;text-transform:uppercase;color:${C.muted};">${esc(o.legal || 'LAETIX TECHNOLOGIES LIMITED · RC 10030692 · Gwagwalada, Abuja, Nigeria')}</p>
      ${o.optOut ? `<p class="t-muted" style="margin:10px auto 0;max-width:440px;font-family:${SANS};font-size:12px;line-height:18px;color:${C.muted};">${inline(o.optOut, C.muted)}</p>` : ''}
    </td></tr>

  </table>
  <!--[if mso]></td></tr></table><![endif]-->
</td></tr>
</table>
</body>
</html>`;

  const line = '—'.repeat(32);
  const text = [
    o.greeting,
    ...paragraphs.map(plain),
    o.summary?.length && o.summary.map((r) => `${r.label}: ${plain(r.value)}`).join('\n'),
    o.steps?.length && o.steps.map((s, i) => `${i + 1}. ${s.title}: ${plain(s.text)}`).join('\n'),
    o.highlights?.length && o.highlights.map((h) => `- ${h.title}: ${h.text}`).join('\n'),
    o.cta?.label && o.cta?.url && `${o.cta.label}: ${o.cta.url}`,
    o.secondary?.label && o.secondary?.url && `${o.secondary.label}: ${o.secondary.url}`,
    o.signoff && plain(o.signoff),
    [sig.name, sig.role, sig.phone && `${sig.phone} (call or WhatsApp)`, 'laetixtechnologies.com'].filter(Boolean).join('\n'),
    line,
    o.legal || 'LAETIX TECHNOLOGIES LIMITED · RC 10030692 · Gwagwalada, Abuja, Nigeria',
    o.optOut && plain(o.optOut),
  ].filter(Boolean).join('\n\n');

  return { html, text };
}
