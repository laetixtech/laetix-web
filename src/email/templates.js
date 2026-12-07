/**
 * Starting points for the mail desk. Everything here is editable in the admin before sending.
 *
 * Merge tags (filled per recipient):
 *   {first_name}  {name}  {company}  {note}
 *   {company|fallback}  uses the fallback when the recipient has no company, e.g. {company|your business}
 * In headlines, wrap a word in *stars* for the italic pear accent.
 * In paragraphs, **double stars** make bold text. A paragraph that ends up empty is dropped.
 */
import { renderEmail, SITE } from './render.js';

export const SENDER = {
  name: 'Ojo Philip Oladeji',
  role: 'Founder, LAETIX Technologies',
  phone: '+234 915 452 0169',
  whatsapp: '2349154520169',
};

const WA = `https://wa.me/${SENDER.whatsapp}?text=${encodeURIComponent('Hello Philip, I got your email and would like to talk.')}`;
const OPT_OUT = 'You are getting this because I think LAETIX could help {company|your business}. If it is not relevant, reply "no thanks" and I will not write again.';

const PROMISES = [
  { title: 'A fixed quote', text: 'The price we agree is the price you pay. Nothing is added without your OK.' },
  { title: 'Progress you can open', text: 'A working preview link from the first build, and a short update every week.' },
  { title: 'All in your name', text: 'Code, designs, domain and app store accounts belong to you.' },
];

export const TEMPLATES = {
  intro: {
    label: 'Introduction',
    hint: 'First email to a business you have not spoken to yet.',
    subject: 'A quick idea for {company|your business}',
    preheader: 'A free, short review of your website with three specific improvements. No strings attached.',
    eyebrow: 'Introduction',
    headline: 'Software that works as hard as *{company|you do}.*',
    greeting: 'Hi {first_name},',
    body: `I am Philip, founder of LAETIX Technologies, a registered software studio in Abuja, Nigeria. We design and build websites, web apps and mobile apps for businesses that want software they can rely on.

{note}

If it is useful, I will put together a short, free review of {company|your website} with three specific improvements you could make this month. No cost and no obligation.`,
    highlights: true,
    summary: '',
    steps: '',
    ctaLabel: 'Book a 15-minute call',
    ctaUrl: WA,
    secondaryLabel: 'See what we build at laetixtechnologies.com',
    secondaryUrl: SITE,
    signoff: 'Kind regards,',
    optOut: true,
  },

  plumbing: {
    label: 'Plumbing demo',
    hint: 'Cold email to plumbing and heating companies, with the live FLOWSTATE demo.',
    subject: 'A website idea for {company|your plumbing business}',
    preheader: 'A live demo of a plumbing website that books jobs online. Two minutes on your phone.',
    eyebrow: 'Website idea',
    headline: 'A website that *books* the job for you.',
    greeting: 'Hi {first_name},',
    body: `I am Philip, founder of LAETIX Technologies, a small web studio based in Abuja, Nigeria, working with clients remotely. We recently built a demo website for plumbing companies and I thought of {company|your business}.

{note}

The demo shows what a plumbing site can do now: a customer picks the service, sees your call-out fee up front, chooses a live time slot and books in about two minutes from their phone. Emergency jobs skip the calendar and go straight to you.

**It runs on sample data, so click around on your phone.** If you like it, we can build one with your name, colours, prices and service areas, usually in about three weeks for a fixed price agreed up front.

Either way, I am happy to send you a short, free list of quick fixes for your current site.`,
    highlights: false,
    summary: '',
    steps: `Online booking | Live time slots, so no more phone tag.
Upfront prices | Call-out fees shown before anyone books.
Emergency line | Burst pipes go straight to your phone.
Built for phones | Where most of your customers search.`,
    ctaLabel: 'Open the live demo',
    ctaUrl: 'https://user-five-plum.vercel.app/',
    secondaryLabel: 'Or reply to this email, or message me on WhatsApp',
    secondaryUrl: WA,
    signoff: 'Kind regards,',
    optOut: true,
  },
  nigeria: {
    label: 'Nigeria: websites & apps',
    hint: 'Cold email to Nigerian businesses: websites, web apps, mobile apps and UI/UX builds, with the hospital concept.',
    subject: 'A website or app idea for {company|your business}',
    preheader: 'Websites, web apps and mobile apps, built in Abuja. A two-minute look on your phone.',
    eyebrow: 'Websites · Web apps · Mobile apps',
    headline: 'Software that *works* for your business.',
    greeting: 'Hello {first_name},',
    body: `I am Philip, founder of LAETIX Technologies, a registered software studio in Abuja (RC 10030692). We design and build websites, web apps and mobile apps for businesses across Nigeria and abroad.

{note}

Below is a hospital website we designed recently. **Open it on your phone and scroll from the top:** patients see the services, opening hours and directions, and book in under a minute, straight to WhatsApp.

We can also build what comes next for {company|your business}: a booking or customer portal, a mobile app for your clients, or an internal dashboard for your team. If you already have a UI/UX design in Figma, we can turn it into a fast, working product.

Would a free preview or a short call be useful? We agree a fixed price up front, so there are no surprises.`,
    highlights: false,
    summary: '',
    steps: `Websites | Fast, mobile-first sites that turn visitors into customers.
Web apps | Booking systems, customer portals and dashboards.
Mobile apps | iOS and Android apps, built in React Native.
Your design, built | Send us your Figma and we ship it.`,
    ctaLabel: 'See a website we designed',
    ctaUrl: 'https://www.laetixtechnologies.com/preview/jethrone/?demo',
    secondaryLabel: 'Or reply to this email, or message me on WhatsApp',
    secondaryUrl: WA,
    signoff: 'Kind regards,',
    optOut: true,
  },
  africa: {
    label: 'Africa: permission first',
    hint: 'Ghana, South Africa and other consent countries: a short first email that asks before sending anything more (POPIA-friendly).',
    subject: 'A quick question for {company|your team}',
    preheader: 'A short note from a software studio in Abuja. One question, no attachments.',
    eyebrow: 'A quick question',
    headline: 'May we show you an *idea*?',
    greeting: 'Hello {first_name},',
    body: `I am Philip, founder of LAETIX Technologies, a registered software studio in Abuja, Nigeria (RC 10030692). We design and build websites, web apps and mobile apps for businesses across Africa.

{note}

**Would it be all right if I send you a short example of what this could look like for {company|your business}?** It takes two minutes to look at on your phone, and there is no cost to see it.

If you would rather not hear from us, just reply "no thanks" and I will not write again.`,
    highlights: false,
    summary: '',
    steps: '',
    ctaLabel: 'About LAETIX Technologies',
    ctaUrl: 'https://www.laetixtechnologies.com',
    secondaryLabel: 'Or reply to this email, or message me on WhatsApp',
    secondaryUrl: WA,
    signoff: 'Kind regards,',
    optOut: false,
  },
  optician: {
    label: 'Optician demo',
    hint: 'Cold email to independent opticians and eye clinics, with the eye clinic concept site.',
    subject: 'A website idea for {company|your practice}',
    preheader: 'An eye clinic website that comes into focus as you scroll. Two minutes on your phone.',
    eyebrow: 'Website idea',
    headline: 'A website that comes into *focus.*',
    greeting: 'Hi {first_name},',
    body: `I am Philip, founder of LAETIX Technologies, a small web studio based in Abuja, Nigeria, working with clients remotely. We recently designed a concept website for an eye clinic and I thought of {company|your practice}.

{note}

The page opens slightly blurry and comes into sharp focus as you scroll, a small nod to what an eye test does. Patients can book an eye test in under a minute, and your reviews, opening hours and directions are front and centre.

**Open it on your phone and scroll slowly from the top.** If you like it, we can design one for {company|your practice} with your own photos, services and booking system, for a fixed price agreed up front.

Either way, I am happy to send you a short, free list of quick fixes for your current site.`,
    highlights: false,
    summary: '',
    steps: `Focus-pull hero | A first screen patients remember.
Book in a minute | Eye tests booked straight from a phone.
Reviews up front | Your Google rating where it counts.
Built for phones | Where most patients find you.`,
    ctaLabel: 'See the eye clinic concept',
    ctaUrl: 'https://www.laetixtechnologies.com/preview/vision24/?demo',
    secondaryLabel: 'Or reply to this email, or message me on WhatsApp',
    secondaryUrl: WA,
    signoff: 'Kind regards,',
    optOut: true,
  },

  followup: {
    label: 'Follow-up',
    hint: 'A short, polite nudge 4 to 6 days after the introduction.',
    subject: 'Re: A quick idea for {company|your business}',
    preheader: 'Bringing my last note back to the top of your inbox.',
    eyebrow: 'Following up',
    headline: '',
    greeting: 'Hi {first_name},',
    body: `I wanted to bring my last note back to the top of your inbox, in case it got buried.

The offer still stands: a short, free review of {company|your website} with three specific improvements, sent to you as a one-page summary.

Would a 15-minute call next week be useful? If now is not the right time, just reply "not now" and I will leave it there.`,
    highlights: false,
    summary: '',
    steps: '',
    ctaLabel: 'Pick a time on WhatsApp',
    ctaUrl: WA,
    secondaryLabel: '',
    secondaryUrl: '',
    signoff: 'Thanks,',
    optOut: true,
  },

  proposal: {
    label: 'Proposal',
    hint: 'After a call: the scope, timeline and price in one clear summary.',
    subject: 'Your proposal: {company|your project}',
    preheader: 'Scope, timeline and a fixed price, as we discussed.',
    eyebrow: 'Proposal',
    headline: 'Here is the plan for *{company|your project}.*',
    greeting: 'Hi {first_name},',
    body: `Thank you for your time on our call. As promised, here is a summary of what we agreed, with a fixed price and timeline.

If everything looks right, reply "approved" and I will send the agreement and the first invoice. If anything needs to change, tell me and I will update it the same day.`,
    highlights: false,
    summary: `Project | New business website
Scope | Design, build and launch of a 5-page site, contact form, Google Business setup
Timeline | 3 weeks from the first payment
Payment | 50% to start, 50% at launch
Fixed price | ₦0 (edit me)`,
    steps: '',
    ctaLabel: 'Approve this proposal',
    ctaUrl: 'mailto:info@laetixtechnologies.com?subject=Proposal%20approved',
    secondaryLabel: 'Ask a question on WhatsApp',
    secondaryUrl: WA,
    signoff: 'Looking forward to building this with you,',
    optOut: false,
  },

  welcome: {
    label: 'Welcome aboard',
    hint: 'When a client says yes: what happens next, step by step.',
    subject: 'Welcome to LAETIX, {first_name}',
    preheader: 'What happens next, and when you will hear from me.',
    eyebrow: 'Welcome aboard',
    headline: 'Let us build it *right.*',
    greeting: 'Hi {first_name},',
    body: 'Thank you for choosing LAETIX. Here is exactly what happens next, so you always know where we are.',
    highlights: false,
    summary: '',
    steps: `Kickoff call | We confirm goals, pages and features, and agree how we will keep in touch.
The plan | You get the screens and milestones in writing, each with a date.
Design | You click through the design on your own phone and tell us what feels wrong.
Build | A live preview link from the first build, updated as we go.
Launch | We test on real devices, go live, and walk your team through everything.`,
    ctaLabel: 'Book the kickoff call',
    ctaUrl: WA,
    secondaryLabel: '',
    secondaryUrl: '',
    signoff: 'Talk soon,',
    optOut: false,
  },

  blank: {
    label: 'Blank letter',
    hint: 'Your own words in the LAETIX layout.',
    subject: '',
    preheader: '',
    eyebrow: 'LAETIX Technologies',
    headline: '',
    greeting: 'Hi {first_name},',
    body: '',
    highlights: false,
    summary: '',
    steps: '',
    ctaLabel: '',
    ctaUrl: '',
    secondaryLabel: '',
    secondaryUrl: '',
    signoff: 'Kind regards,',
    optOut: false,
  },
};

/** Recipients: one per line, "email, Name, Company, note". Only the email is required; "Name <email>" also works. */
export function parseRecipients(text) {
  const emailRe = /[\w.+-]+@[\w-]+(\.[\w-]+)+/;
  return text.split(/\r?\n/).map((raw) => raw.trim()).filter(Boolean).map((raw) => {
    const m = raw.match(emailRe);
    if (!m) return { raw, error: 'No email address on this line' };
    const email = m[0].toLowerCase();
    const parts = raw.split(',').map((s) => s.trim());
    const at = parts.findIndex((p) => p.includes(m[0]));
    const left = parts[at].replace(m[0], '').replace(/[<>"]/g, '').trim(); // "Ada Obi <ada@x.com>" keeps "Ada Obi"
    if (left) parts[at] = left; else parts.splice(at, 1);
    const [name = '', companyName = '', ...noteParts] = parts;
    return { raw, email, name: name.replace(/"/g, ''), company: companyName, note: noteParts.join(', ').trim() };
  });
}

export function merge(str = '', r = {}) {
  const first = (r.name || '').split(/\s+/)[0] || '';
  const vals = { first_name: first, name: r.name || '', company: r.company || '', note: r.note || '' };
  return str.replace(/\{(\w+)(?:\|([^}]*))?\}/g, (_, key, fallback) => {
    const v = vals[key];
    if (v) return v;
    if (fallback !== undefined) return fallback;
    return key === 'first_name' ? 'there' : '';
  });
}

const lines = (s) => (s || '').split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
const pairs = (s, a, b) => lines(s).map((l) => { const [x, ...y] = l.split('|'); return { [a]: x.trim(), [b]: y.join('|').trim() }; });

/** Turn the editor state + one recipient into a finished email. */
export function compose(state, recipient = {}, { forceDark = false, forceLight = false } = {}) {
  const m = (s) => merge(s, recipient);
  const subject = m(state.subject).replace(/\s+/g, ' ').trim();
  const { html, text } = renderEmail({
    subject,
    preheader: m(state.preheader),
    eyebrow: m(state.eyebrow),
    headline: m(state.headline),
    greeting: m(state.greeting),
    paragraphs: m(state.body).split(/\n\s*\n/),
    highlights: state.highlights ? PROMISES : [],
    summary: pairs(m(state.summary), 'label', 'value'),
    steps: pairs(m(state.steps), 'title', 'text'),
    cta: { label: m(state.ctaLabel), url: state.ctaUrl },
    secondary: { label: m(state.secondaryLabel), url: state.secondaryUrl },
    signoff: m(state.signoff),
    signature: { ...SENDER, photo: true },
    optOut: state.optOut ? m(OPT_OUT) : '',
    forceDark,
    forceLight,
  });
  return { to: recipient.email, subject, html, text };
}
