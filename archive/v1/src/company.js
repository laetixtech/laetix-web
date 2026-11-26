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

  // TODO: replace with your real address (a domain email builds the most trust).
  email: 'hello@laetix.com',

  // International format, digits only, e.g. '2348012345678'. Leave '' to hide.
  whatsapp: '',

  // Full profile URLs. Leave '' to hide.
  linkedin: '',
  instagram: '',
  x: '',

  registration: {
    number: '',        // e.g. 'RC 1234567'
    country: '',       // e.g. 'Nigeria'
    registry: '',      // e.g. 'Corporate Affairs Commission'
    incorporated: '',  // e.g. '14 November 2026'
    office: '',        // e.g. 'Lagos, Nigeria'
    registryUrl: '',   // a public page where clients can look the company up
  },

  // Put your certificate scan in /public (e.g. /public/certificate.jpg) and set '/certificate.jpg'.
  // While empty, the site shows a clean "copy available on request" document instead.
  certificate: '',

  // Optional: a Formspree / Getform endpoint so the contact form sends without an email app.
  // While empty, the form opens the visitor's email app with the message ready to send.
  formEndpoint: '',
};
