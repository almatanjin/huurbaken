# Huurbaken

Website for **Huurbaken**, a company that buys rented homes and buildings directly from their owners. The one goal of the site: owners leave their details so Huurbaken can contact them.

- Bilingual: **Dutch** (default, `/nl`) and **English** (`/en`), with a language switch that remembers the choice
- Fully responsive: phone, tablet and desktop, tested at 390 px, 820 px and 1440 px
- Animated with **GSAP + ScrollTrigger** and **Lenis** smooth scrolling; the hero is a real photo in a notched frame with a glass case card
- A 4-step offer form with validation, a lead API and spam protection
- Runs with **Docker**

## Quick start

### With Docker (recommended)

```bash
cp .env.example .env          # optional: set NEXT_PUBLIC_SITE_URL and email settings
docker compose up --build
```

Open http://localhost:3000. Leads are saved in the `leads` Docker volume (`/app/data/leads.ndjson`) unless an email provider is set.

### With Node.js 22

```bash
npm ci
npm run dev                   # http://localhost:3000
npm run build && npm start    # production
```

## Tests

Tests were written first (TDD), then the code to make them pass.

```bash
npm test                      # unit and component tests (Vitest + Testing Library)
npx playwright install chromium
npm run test:e2e              # end-to-end tests on desktop, tablet and phone (Playwright)
```

| Test | What it checks |
| --- | --- |
| `tests/unit/messages.test.ts` | Dutch and English have the same keys, no empty or copied strings |
| `tests/unit/lead.test.ts` | Lead validation: Dutch postcodes, email, phone, consent, honeypot, each form step |
| `tests/unit/OfferForm.test.tsx` | The 4-step form: errors, keyboard radios, going back, submitting, server errors, Dutch copy |
| `tests/unit/Faq.test.tsx` | Accordion: one answer open at a time, ARIA wiring |
| `tests/unit/LanguageSwitch.test.tsx` | Switch links to the same page in the other language, marks the current one |
| `e2e/home.spec.ts` | First-visit language detection, language switch + reload, skip link, keyboard menu with Escape, `tel:`/`mailto:` links and the offer link, full form submit, no horizontal scrolling |

## Stack

| Area | Choice |
| --- | --- |
| Framework | Next.js 15 (App Router), React 19, TypeScript |
| Styling | Tailwind CSS v4 with brand tokens in `src/app/globals.css` |
| Languages | next-intl (`messages/nl.json`, `messages/en.json`), locale cookie `NEXT_LOCALE` |
| Motion | GSAP 3 + ScrollTrigger (`src/components/ScrollFx.tsx`), Lenis, CSS for micro-interactions |
| 3D | three.js instanced voxels (`src/components/VoxelBuilding.tsx`), lazy-loaded, paused off-screen |
| Forms | Zod schema shared by the form and the API (`src/lib/lead.ts`) |
| Fonts | Funnel Display + Readex Pro, self-hosted via Fontsource |

Every animation respects `prefers-reduced-motion`, and all content is visible without JavaScript.

## Lead API

`POST /api/lead` validates the body with the same Zod schema as the form.

- With `RESEND_API_KEY` set, each lead is emailed to `LEAD_NOTIFY_TO`.
- Otherwise it is appended as one JSON line to `LEADS_FILE` (default `./data/leads.ndjson`).
- On Vercel without an email provider, the file system is read-only, so each lead is written to the function logs (`[lead] received …`) instead.
- Spam protection: a hidden honeypot field and 5 requests per IP per 10 minutes.

## Photos

The design has photo slots for the three "Properties we recently bought" cards. Put the files in `public/images/` and set their paths in `src/lib/site.ts`:

```ts
export const PHOTOS = { cases: ['/images/case-1.jpg', '/images/case-2.jpg', '/images/case-3.jpg'] };
```

A card shows its photo only when a path is set, so missing files never break the layout. Use free photos (Unsplash, Pexels) and keep their licence.

Hero photo: `public/images/hero-building.jpg`, supplied by the site owner.

## Brand

Logo files, colour codes and font names are in [`/brand`](brand/BRAND.md).

## Project layout

```
src/
  app/[locale]/        pages (home, privacy, 404) and the html layout
  app/api/lead/        lead endpoint
  components/          one file per section, plus ScrollFx and SmoothScroll
  i18n/                next-intl routing and request config
  lib/                 lead schema, locale helpers, site settings
messages/              nl.json, en.json
brand/                 logos, favicon, BRAND.md
tests/ e2e/            Vitest and Playwright tests
```

## Deploy

- **Docker**: any host that runs containers (`docker compose up -d`), behind HTTPS (Caddy, Traefik or the host's proxy).
- **Vercel**: import the repository; no extra settings needed. The sitemap and canonical links use the project's production domain; set `NEXT_PUBLIC_SITE_URL` to use a custom domain instead.
