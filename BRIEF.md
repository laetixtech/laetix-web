# LAETIX TECHNOLOGIES LIMITED - Design brief, v3

Earlier designs are in `archive/v1` (ink + vermilion). v2 (stone + lime) is replaced by this one.

## What changed and why

| Feedback | Fix in v3 |
|---|---|
| Dark mode broke the section after the hero | There is no longer a light/dark split. The site has **one theme, built for navy**, so nothing can fall apart when switching. |
| "What we build" looked weak | Rebuilt as a **pinned showcase**: the list on the left drives a big framed image on the right; each scroll step reveals the next service with a wipe. |
| Colours not used well | New palette, each with one job: **Cyan Navy `#082742`** for every surface, **Ghost White `#FEFFFA`** for type, **Neon Pear `#D2FA00`** for light, accents and the one emphasised word. |
| Scroll effects not impressive | The hero is now a **scroll-scrubbed film** made with Higgsfield: the camera orbits a Neon Pear LAETIX sculpture, flies *into* the cube, through floating app screens, and lands on a laptop and phone. Scroll drives the camera. |

## The film

- One still (GPT Image 2.6, the logo drawn as a reference) + three 5 s Kling 3.0 legs, each starting on the exact last frame of the one before, so the joins are invisible.
- Joined into one 15 s film. Desktop: 1280x720, keyframe every 8 frames. Mobile: 960x540, keyframe every 4 frames (cheaper seeks on phones).
- Loaded as a blob so it is always seekable on any host. The page shows the still until the film is ready.
- Captions fade in at their moment in the flight: *Every product starts as one small idea* / *We give it shape, structure and a launch date* / *Websites. Web apps. Mobile apps.*

## Page order

1. Loader (the L rises, the pixel drops in, real download percentage)
2. Film hero, pinned ~4 screens
3. Services showcase (pinned on desktop; tap-to-switch on phones)
4. Process, sideways pan: Talk, Plan, Design, Build, Launch
5. Why us bento, with a pointer spotlight
6. Company and certificate
7. Tools marquee
8. FAQ
9. Contact form
10. Neon Pear footer with the giant `laetix` wordmark

## Assets

All generated files live in `public/media`. Raw generations and the film master are in `.gen` (ignored by git).
Higgsfield credits used: 26.75 (one 2K still, six service images, three video legs).
