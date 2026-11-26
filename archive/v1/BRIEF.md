# LAETIX TECHNOLOGIES LIMITED - The brief I wrote for myself

> You asked me to write my own prompt. This is it. Everything in the site traces back to this page.

## The job

Build the website that a newly registered software studio sends to business owners anywhere in the world,
cold, and gets a reply. The reader has never heard of LAETIX. They give the page about eight seconds.
In those eight seconds the site has to answer three questions without being asked:

1. **Is this a real company?** Registered, named, contactable, with a certificate they can see.
2. **Can they actually build?** The site itself is the proof. If the page is smooth, fast and precise,
   the reader assumes the work is too.
3. **Will this be painless?** Clear process, fixed quotes, they own what they pay for.

## What "doesn't look AI-generated" means, concretely

AI sites share a fingerprint. We avoid every part of it on purpose:

| AI default | What LAETIX does instead |
|---|---|
| Purple/blue gradient glow on dark | Ink, bone and one hot **vermilion**. No gradients on type. |
| Inter everywhere | **Bricolage Grotesque** (display, with real optical sizing) + **Geist** (body) + **Geist Mono** (details) |
| Centered hero over a mesh blob | Left-aligned, asymmetric hero with a real photograph inside the logo's frame |
| Three identical feature cards | Horizontal pinned pan, sticky-stacked process, an asymmetric bento |
| Fake testimonials, fake client logos, fake "500+ projects" | Nothing invented. Real tech stack, a real certificate slot, honest copy |
| "Elevate / seamless / unleash" | Plain verbs. Short sentences. Talks like a person who builds things |
| Em-dashes and section numbers "01 / Services" | Neither |
| Animation because it can | Every motion has one job (listed below) |

## Brand, from zero

- **Name:** LAETIX. Six letters, hard consonants, reads well in any language.
- **Mark:** two crop-mark corners framing a single square pixel. A frame is what we do: take a rough idea and
  give it edges. The mark becomes the site's main scroll moment.
- **Colour:** Ink `#121311`, Bone `#E9EAE4`, Vermilion `#FF4D1F`. One accent, locked across the page.
  Works in light and dark mode.
- **Shape:** sharp corners on surfaces and full pills on buttons. Nothing in between.
- **Voice:** direct, calm, specific. "You get a fixed quote before we start." Not "We craft digital experiences."

## The scroll story (every animation has a job)

| Moment | Motion | Its job |
|---|---|---|
| Hero | Headline lines rise from a mask on load | Puts the eye on the promise first |
| The Frame | The logo's frame grows from a small box to the full screen | Tells the brand story: small idea, full product |
| Manifesto | Words fill with ink as you read | Paces the reading, makes one paragraph feel like a scene |
| Services | Vertical scroll pans sideways through each service | Shows range without a long list |
| Process | Cards pin and stack on top of each other | Shows sequence: each step builds on the last |
| Certificate | Document tilts from angled to flat, like being laid on a desk | The trust moment. Slows the reader down |
| Stack | One logo marquee | Breadth of tools, no reading needed |
| Footer | Huge wordmark revealed under the page like a curtain | A signature ending people remember |

Reduced-motion users get the same content, fully static. Nothing is hidden behind animation.

## Sections

1. Nav: mark, four links, theme toggle, one CTA.
2. Hero: promise, one line of proof, two CTAs, the framed photograph.
3. The Frame (pinned zoom).
4. Manifesto (scroll-filled text).
5. Services (horizontal pinned pan): Websites, Web apps, Mobile apps, Online stores, Product design, Care plans.
6. Process (sticky stack): Talk, Plan, Design, Build, Launch.
7. Why LAETIX (asymmetric bento).
8. The company (certificate + registration details).
9. Stack (marquee of real tools).
10. Questions (accordion).
11. Start a project (form with real validation and states).
12. Footer curtain.

## Technical bar

- Vite, vanilla JS, GSAP + ScrollTrigger, Lenis smooth scroll. No framework weight for a marketing site.
- Fonts self-hosted through Fontsource. Icons from Phosphor.
- Light and dark mode via tokens, follows the system, with a manual toggle.
- Mobile first: every pinned effect has a phone-sized version or a graceful fallback.
- All company facts live in one file: `src/company.js`. Change it there, the whole site updates.
