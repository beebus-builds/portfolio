# Portfolio — Bibash Poudel

A multi-page portfolio whose home page is one continuous 3D scene. A spaceship
flies a fixed course through space, and scrolling is what moves it: each
section of the home page is a waypoint, and the ship arrives at a different
world as you read.

Built with Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4, and
three.js via React Three Fiber.

## Pages

The home page is the tour; every stop on it hands off to a page that covers
the subject properly. Twenty routes, all statically generated.

| Route            | What it is                                        |
| ---------------- | ------------------------------------------------- |
| `/`              | The 3D flight — a short introduction to each area |
| `/about`         | Background, how he works, what he believes        |
| `/work`          | All six projects                                  |
| `/work/[slug]`   | One page per project: problem, approach, outcome  |
| `/writing`       | Field notes from the projects                     |
| `/writing/[slug]` | One page per note                                  |
| `/experience`    | Timeline from 2020 to now                         |
| `/resume`       | One-page CV with print and save-as-PDF support    |
| `/skills`        | Technologies, and what each is actually used for  |
| `/faq`           | Direct answers to the common questions            |
| `/contact`       | How to get in touch                               |

The header, footer and skip link live in `src/app/layout.tsx`, so every route
carries the same chrome. Inner pages are framed by
`src/components/page-shell.tsx`, which supplies the breadcrumbs, the single
`h1`, and the page's planet.

### Home-page stops

Each is both a block of text and a stop on the flight path. The ids are
matched by `flight.ts`, so renaming one means renaming it in both places.

| Stop | Section    | World   | Links to      |
| ---- | ---------- | ------- | ------------- |
| 00   | `top`      | Saturn  | —             |
| 01   | `about`    | Earth   | `/about`      |
| 02   | `work`     | Mars    | `/work`       |
| 03   | `path`     | Jupiter | `/experience` |
| 04   | `toolkit`  | Neptune | `/skills`     |
| 05   | `rules`    | Venus   | `/about`      |
| 06   | `faq`      | Mercury | `/faq`        |
| 07   | `contact`  | Moon    | `/contact`    |

## How the 3D layer works

- `src/components/space/flight.ts` — the flight path and the worlds. Planets
  are placed against the curve's own basis rather than world axes, so each one
  lands in the half of the screen the text column leaves empty.
- `src/components/space/ship.tsx` — flies the curve with a critically damped
  spring, banks into its turns, and burns harder the faster you scroll.
- `src/components/space/scroll.ts` — maps scroll position to progress using the
  measured positions of the sections, so sections of different heights still
  line the ship up with the right world.
- `src/components/space/planet.tsx` — textured spheres with a fresnel
  atmosphere, clouds and rings.
- `src/components/space/scene.tsx` — lighting, the galaxy backdrop, bloom.

Inner pages do not load any of that. They render a single slowly-turning
planet from `src/components/planet-orb.tsx` — one sphere, one light and a rim
shell — so a page whose job is to be read stays fast.

The whole scene is decorative: the page is fully server-rendered and readable
with no JavaScript and no WebGL. On phones and under `prefers-reduced-motion`
the scene re-stages itself — worlds move overhead, the lens widens, bloom is
dropped and the star count falls.

## Assets

Every model and texture is a real downloaded asset, not drawn in CSS. Sources,
licences and the processing applied to each are recorded in
[CREDITS.md](./CREDITS.md). The ESO galaxy panorama is CC BY 4.0 and is
credited in the site footer.

## Search and answer engines

Metadata, canonical tags, Open Graph and a generated social card live in
`src/app/layout.tsx` and `src/app/opengraph-image.tsx`. `/robots.txt`,
`/sitemap.xml` and `/manifest.webmanifest` are generated routes, the JSON-LD
entity graph is in `src/components/structured-data.tsx`, and `public/llms.txt`
summarises the site in plain text for models that fetch it.

The canonical public URL is a constant in `src/lib/site.ts`. It is not an
environment variable on purpose: the site answers on more than one Vercel
hostname, and a stale env var pointed the canonical tag and sitemap at the
wrong one.

[SEO.md](./SEO.md) records what the site already does and what still has to be
done by hand — Search Console, Bing, and the profile links that tie the name
to one person.

## Getting started

```bash
npm install
npm run dev        # http://localhost:3002
```

## Scripts

| Command             | Purpose             |
| ------------------- | ------------------- |
| `npm run dev`       | Dev server on :3002 |
| `npm run build`     | Production build    |
| `npm run start`     | Serve the build     |
| `npm run lint`      | ESLint              |
| `npm run typecheck` | TypeScript, no emit |

## Writing for this site

Content lives in `src/lib/content.ts`, and the tone rule is written at the top
of that file: say it the way you would say it across a table. The space theme
is carried by the visuals on the home page, not by the prose — a visitor
should never have to decode a metaphor to find out what the work is.

## Notes

The previous 3D studio version of this site remains in git history, and the
uncommitted work from that era is saved in `stash@{0}`.
