/**
 * ─────────────────────────────────────────────────────────────
 *  LAETIX: every company fact on the website lives in this file.
 *  Change a value here and the whole site updates.
 *  Empty strings ('') are hidden or shown as "Available on request".
 * ─────────────────────────────────────────────────────────────
 */
export const company = {
  legalName: 'LAETIX TECHNOLOGIES LIMITED',
  shortName: 'LAETIX',

  // Zoho Mail mailbox on the company domain (sign in at mail.zoho.com or the Zoho Mail app).
  email: 'info@laetixtechnologies.com',
  domain: 'laetixtechnologies.com',

  // Hotline for calls and WhatsApp. `phone` is shown to people; `whatsapp` is digits only for the wa.me link.
  phone: '+234 915 452 0169',
  whatsapp: '2349154520169',
  whatsappMessage: 'Hello LAETIX, I would like to talk about a project.',

  founder: { name: 'Ojo Philip Oladeji', role: 'Founder and Lead Engineer', linkedin: '' },

  // Full profile URLs. Leave '' to hide.
  linkedin: '',
  instagram: '',
  x: '',

  // From the CAC Certificate of Incorporation.
  registration: {
    number: 'RC 10030692',
    country: 'Nigeria',
    registry: 'Corporate Affairs Commission (CAC)',
    incorporated: '24 November 2026',
    office: 'Gwagwalada, Abuja, Nigeria', // full street address goes on contracts and invoices, not the website
    registryUrl: 'https://search.cac.gov.ng/',
  },

  // Web copy of the certificate: tax ID blurred, faint watermark. Original PDFs are NOT published.
  certificate: '/certificate.webp',

  // The contact form posts here (api/contact.js on Vercel, sent with Resend).
  // Until Resend is set up (or if this is ''), the form opens the visitor's email app instead.
  formEndpoint: '/api/contact',
};
