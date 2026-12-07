# Portfolio — Bibash Poudel

A single-page portfolio built as one continuous 3D scene. A spaceship flies a
fixed course through space, and scrolling is what moves it: each section of the
page is a waypoint, and the ship arrives at a different world as you read.

Built with Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4, and
three.js via React Three Fiber.

## Sections

Each one is both a block of text and a stop on the flight path.

| Stop | Section          | World   |
| ---- | ---------------- | ------- |
| 00   | Launch           | Saturn  |
| 01   | Origin           | Earth   |
| 02   | Worlds (projects)| Mars    |
| 03   | Trajectory       | Jupiter |
| 04   | Systems          | Neptune |
| 05   | Flight rules     | Venus   |
| 06   | Signal (contact) | Moon    |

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

## Notes

The previous 3D studio version of this site remains in git history, and the
uncommitted work from that era is saved in `stash@{0}`.
