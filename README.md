# LAETIX Technologies website

The design thinking behind every choice is in [BRIEF.md](BRIEF.md).

## Run it

```powershell
npm install
npm run dev
```

Open http://localhost:5173 (the website) or http://localhost:5173/admin/ (the mail desk, preview mode only on your
computer). The live site deploys on Vercel automatically on every `git push` to `main`.

## Make it yours (5 minutes)

All company facts live in **`src/company.js`**:

| Field | What to put |
|---|---|
| `email` | Your real business email. A domain email (you@yourdomain) builds the most trust. |
| `whatsapp` | Number in international format, digits only. Adds a WhatsApp button. |
| `linkedin`, `instagram`, `x` | Full profile links. Empty ones stay hidden. |
| `registration.*` | Registration number, country, registry, date, office. Empty ones show "Available on request". |
| `registration.registryUrl` | A public page where clients can look the company up. Adds a "Look us up" link. |
| `certificate` | Put your certificate scan in `public/` (e.g. `public/certificate.jpg`) and set `'/certificate.jpg'`. |
| `formEndpoint` | `/api/contact` sends the contact form through Resend. Until Resend is set up, the form opens the visitor's email app instead. |

## Images and the film

Every image and the scroll film were generated for LAETIX with Higgsfield and live in `public/media`:
`cinema.mp4` (desktop), `cinema-m.mp4` (phones), `cinema-poster.webp`, `og.jpg` (link preview) and `svc-*.webp` (services).
Replace any file with one of the same name to swap it.

## Structure

```
index.html          all page content and sections
src/company.js      company facts (edit this)
src/style.css       design tokens (colours, type) and layout
src/main.js         scroll film, pinned sections, motion, form
public/media        generated images and the scroll film
public/favicon.svg  the LAETIX mark
api/                Vercel functions: mail desk sending, contact form
admin/              the mail desk page
brand/              logo pack (SVG + PNG)
archive/v1          the first design, kept for reference
```

## Mail desk (sending email with Resend)

`https://www.laetixtechnologies.com/admin/` is a private page for writing and sending branded emails:
introduction, follow-up, proposal, welcome and a blank letter. Each recipient gets their own copy with their
name, company and a personal note filled in. Preview on desktop or phone, in light or dark inboxes.

It needs these environment variables in Vercel (Project > Settings > Environment Variables), then a redeploy:

| Variable | What it is |
|---|---|
| `RESEND_API_KEY` | From resend.com > API Keys (sending access is enough). |
| `ADMIN_PASSWORD` | Any long password you choose. It unlocks /admin. |
| `RESEND_FROM` | Optional. Default `Philip at LAETIX <info@laetixtechnologies.com>`. |
| `CONTACT_INBOX` | Optional. Where website enquiries go. Default `info@laetixtechnologies.com`. |

In Resend, add the domain `laetixtechnologies.com` and copy its DNS records (DKIM TXT, plus MX and SPF TXT on
the `send` subdomain) into Hostinger DNS. They sit beside the Zoho Mail records and do not affect them.

Free Resend plan: 100 emails a day, 3,000 a month. Send cold emails in small, personal batches.

| File | Purpose |
|---|---|
| `admin/index.html`, `src/admin/` | The mail desk page |
| `src/email/render.js` | The email layout (tables, inline styles, dark mode, plain-text twin) |
| `src/email/templates.js` | The five starting templates, merge tags, recipient parsing |
| `api/send.js` | Sends from the mail desk (password checked on the server) |
| `api/contact.js` | Website form: enquiry to the inbox + confirmation to the visitor |
| `public/email/` | Logo and photo PNGs used inside emails |

## Brand files

`brand/` holds the logo as outlined SVG (no font needed) and PNG: full logo for dark, light and pear
backgrounds, wordmark, mark, app icon and square profile pictures.
