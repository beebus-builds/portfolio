# Devverse — Bibash Poudel's portfolio

An interactive 3D city-builder portfolio. Landing on `/` drops you into a
growing city — **Bibashville** — rendered in WebGL, where each district holds a
chapter of the story behind the work. A text view is available for devices
without WebGL. The eight text-first pages (`/about`, `/skills`, `/projects`,
`/contact`, `/services`, `/experience`, `/resume` and `/stats`) plus the blog at
`/blog` and an admin inbox at `/admin` stay available without the 3D runtime.

Built with Next.js 16 (App Router), React 19, Tailwind CSS 4, and a Neon Postgres
database for the contact inbox and blog posts.

## Stack

- **Framework:** Next.js 16, TypeScript, App Router
- **Landing page:** a 3D city sim (Three.js + React Three Fiber) with a DOM text fallback
- **Styling:** Tailwind CSS 4
- **DB:** Neon serverless Postgres (`@neondatabase/serverless`)
- **Tests:** Vitest
- **CI:** GitHub Actions (`.github/workflows/ci.yml`)

## Getting started

```bash
npm install
cp .env.example .env   # then fill in DATABASE_URL
npm run dev            # http://localhost:3002
```

### Environment variables

| Variable             | Purpose                                                                 |
| -------------------- | ----------------------------------------------------------------------- |
| `DATABASE_URL`       | Neon Postgres connection string (contact inbox, guestbook, presence)    |
| `ADMIN_TOKEN`        | Bearer token for the `/admin` inbox and guestbook moderation            |
| `OPENROUTER_API_KEY` | Lets the character answer questions with a model (local fallback without it) |

Tables are created on first request — no manual migrations needed for local dev.

### Studio extras

- **Ask Bibash** (`💬` in the dock, or `/`): questions go to `/api/ask`; the character turns round, thinks, and answers in a speech bubble. Optional voice input and spoken replies use the browser's own speech APIs.
- **Head tracking** (`🙂`): opt-in webcam parallax. MediaPipe's face detector runs on the device; the wasm loads from jsDelivr pinned to the installed `@mediapipe/tasks-vision` version (a test keeps the two in step), the model is `public/models/blaze_face_short_range.tflite`.
- **Presence**: `/api/presence` heartbeats show other visitors as fireflies. Shared through Postgres when `DATABASE_URL` is set, per-instance memory otherwise. Only hashed per-tab ids are stored.
- **Guestbook**: the corkboard on the side wall. `GET`/`POST /api/guestbook`; remove a note with `DELETE /api/guestbook?id=<id>` and `Authorization: Bearer $ADMIN_TOKEN`.
- **Lights off**: the lights button closes the curtains and turns the cursor into a flashlight that reveals five notes in UV ink.
- **Sound** (`🔇`): a procedural, spatial soundscape: room tone, keyboard, clock, PC hum, and Sindhuli's real weather outside the window.

## Scripts

| Command             | What it does                     |
| ------------------- | -------------------------------- |
| `npm run dev`       | Dev server on port 3002          |
| `npm run build`     | Production build                 |
| `npm start`         | Serve the production build       |
| `npm run lint`      | ESLint                           |
| `npm run typecheck` | `tsc --noEmit`                   |
| `npm test`          | Vitest unit/route tests          |

## Project layout

```
src/
  app/
    page.tsx           # the city-builder landing page
    about/ skills/ projects/ contact/       # classic pages
    services/ experience/ resume/ stats/    # classic pages
    loading.tsx        # route-transition loading screen
    blog/              # the blog (DB-backed with a static fallback)
    admin/             # token-gated message inbox + post editor
    api/               # contact, stats, cover and other helpers
  components/site/     # shared chrome and page blocks for the classic pages
  components/city/     # the city simulation and its controls
  hooks/               # shared hooks
  lib/                 # data + domain logic (profile, projects, city sim, db helpers)
```

## Routes

| Route         | What it is                                                    |
| ------------- | ------------------------------------------------------------- |
| `/`           | The city-builder landing page — explore the districts from here |
| `/about` `/skills` `/projects` `/contact` | Classic pages with the same content, no heavy 3D runtime required |
| `/services` `/experience` `/resume` `/stats` | Offer, work history, printable record and live city telemetry |
| `/blog`       | The blog — posts from Neon, static fallback                    |
| `/blog/[slug]`| A single post                                                 |
| `/admin`      | Bearer-token message inbox and post editor                    |

The landing page is the front door; the classic pages are the quiet, text-first
route into the same material. Every classic page has ten sections and shares the
same dark theme. Their content is defined once in `src/lib/sitePages.ts` and
rendered through `StandardPage`; the navbar and footer link straight to them.

## Notable bits

See [docs/CASE_STUDY.md](docs/CASE_STUDY.md) for the full architecture write-up.

- Security headers in `next.config.ts` (nosniff, frame-deny, referrer & permissions policy).
- Contact endpoint: per-IP in-memory rate limiting + strict input validation. The
  in-memory limiter is best-effort — each server instance keeps its own buckets,
  which is enough to blunt casual spam on a single-region deployment. A guarantee
  needs infrastructure-level limits (WAF rules or a shared store such as Upstash
  Redis) once the site runs on more than one instance; that provisioning lives
  outside this repo.
- Server actions are protected by the framework: Next.js compares the request's
  `Origin` against the `Host` (or `X-Forwarded-Host`) and rejects mismatches, so
  CSRF needs no extra code on top — see the Server Actions guide bundled with
  the installed `next` version.
- Stats counters are aggregated in Postgres, briefly cached at the API boundary,
  and fall back to zeroes if the database is unavailable. They are anonymous by
  design and describe activity, not identity.
- All DB access goes through the shared pool + schema helper in `src/lib/db.ts`.
