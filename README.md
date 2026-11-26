# LAETIX Technologies website

The design thinking behind every choice is in [BRIEF.md](BRIEF.md).

## Run it

```powershell
npm install
npm run dev
```

Open http://localhost:5173. To publish, run `npm run build` and upload the `dist` folder to Netlify, Vercel,
Cloudflare Pages or any static host.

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
| `formEndpoint` | Optional Formspree/Getform URL so the form sends directly. Without it, the form opens the visitor's email app. |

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
archive/v1          the first design, kept for reference
```

## Hosting on your domain

1. Run `npm run build`. It creates the `dist` folder.
2. Easiest: drag `dist` onto Netlify Drop (app.netlify.com/drop), then add your domain under Domain settings.
   Or push the project to GitHub and import it on Vercel (framework preset: Vite).
3. At your domain registrar, add the DNS records the host shows you.
