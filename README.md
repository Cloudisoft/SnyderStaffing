# Snyder Staffing — 3D motion website

The redesigned snyderstaffing.com: a static, multi-page site with real-time 3D (Three.js), scroll-driven motion (GSAP + Lenis), five rendered 1080p videos, an HD logo set and four interactive product demos.

## Quick start

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # production build in dist/
npm run preview    # serve dist/ locally
```

`npm run dev` and `npm run build` regenerate every HTML page from `src/data/site.mjs` first, so edit content there, not in the generated `*.html` files.

## What's inside

| Area | Where |
| --- | --- |
| All copy: services, pricing, partners, products, demos, FAQ, testimonials, stats | `src/data/site.mjs` |
| Page templates (36 pages) | `scripts/build-pages.mjs`, `scripts/pages/lib.mjs` |
| Design system | `src/styles/main.css`, `src/styles/demos.css` |
| 3D hero logo, orbiting modules, ecosystem graph, inner-page ornament | `src/js/three/` |
| Interactive demos: voice agent, scheduling, CRM, dialer | `src/js/demos/` |
| HD logo files (SVG, 1080p PNG, 4K transparent PNG, icons) | `public/brand/` |
| Videos (1920×1080 MP4) and posters | `public/videos/` |
| Product and demo images, homepage capture for the live-preview monitor | `public/images/` |
| Sample call recording for the voice demo | `public/audio/` |
| Partner logos | `public/partners/` |

### Pages

Home · Services (+13 service pages) · Pricing · Demos (voice, scheduling, CRM, dialer) · Partners (micro1, Reflik, HireArc) · Products · Ecosystem · Process · Work · About · Contact · Privacy · Terms · Security · DPA · 404

All pages use folder URLs (`/services/`, `/demos/voice/`), so they work on any static host (Netlify, Vercel, Cloudflare Pages, S3, Railway static, etc.).

## Regenerating assets

```bash
npm run logo     # rebuild the logo set from scripts/build-logo.mjs (font: Russo One, OFL)
npm run videos   # re-render all five videos from tools/video/scenes.js (needs ffmpeg + Playwright Chromium)
npm run shots    # re-capture product/demo images from the live demos
```

The videos are rendered from code, not stock footage: the hero reel (3D logo), talent network, AI voice orb, global globe (Natural Earth land data) and data city. Each is an 8-second seamless loop.

## Before going live

- **Partner logos:** `public/partners/micro1.svg` is the official micro1 wordmark (taken from the current snyderstaffing.com). `reflik.svg` and `hirearc.svg` are text-based stand-ins — replace them with the official files, keeping the same names.
- **Reflik and HireArc copy:** the collaboration descriptions in `src/data/site.mjs` are written generically. Update them with the agreed partnership details and add each partner's website URL (`url` field).
- **Legal pages:** the Privacy, Terms, Security and DPA pages are short summaries. Have counsel provide the final text.
- **Contact form:** submissions are delivered to info@snyderstaffing.com through FormSubmit (formsubmit.co, free, no account). The very first submission triggers a one-time activation email to info@ — open it and click **Activate**, and every later submission arrives as a formatted email with Reply-To set to the visitor. If the service can't be reached, the form falls back to opening a pre-filled email. The endpoint is `formEndpoint` in `src/data/site.mjs`.
- **Pricing** (Websites from $69, CRM $999/year, AI Agents $1,999 one-time) lives in `pricing` in `src/data/site.mjs`; every pricing button opens a pre-filled email to info@snyderstaffing.com.
- **Demos** run entirely in the visitor's browser with fictional data. The voice demo plays the recorded sample call from the current site (`public/audio/snyder-interview-call.mp3`) with a transcript synced to it.

## Themes and motion

- **Light / dark mode:** the sun/moon button in the header switches themes with a circular reveal. The choice is saved per visitor; first-time visitors get their system setting. Theme colours are the `--*` variables at the top of `src/styles/main.css` and the `[data-theme="light"]` block at the end.
- **Particle sculpture:** a fixed cloud of points behind the page re-forms into a new shape for each section (`src/js/fx/morph-field.js`). Set `data-morph="gear|globe|orbit|helix|bars|modules|rings|wave|off"` and `data-morph-side="left|right|center"` on a section to choose its shape; sections without one get the next shape in a rotating set.
- **Scroll rail, word reveals, blur-in reveals:** in `src/js/main.js` and `src/styles/main.css`. All motion is disabled for visitors who ask for reduced motion.
