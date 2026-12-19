import Link from "next/link";
import { PlanetMount } from "./planet-mount";
import { absolute } from "@/lib/site";

/**
 * Each inner page gets its own world, so moving between pages still feels like
 * moving through the same solar system the home page flies through.
 */
export const worlds = {
  about: { texture: "/textures/planets/earth.webp", tint: "#6ec6ff" },
  work: { texture: "/textures/planets/mars.webp", tint: "#ff8f5e" },
  project: { texture: "/textures/planets/mars.webp", tint: "#ff8f5e" },
  experience: { texture: "/textures/planets/jupiter.webp", tint: "#ffcf9b" },
  education: { texture: "/textures/planets/saturn.webp", tint: "#e8c88a" },
  skills: { texture: "/textures/planets/neptune.webp", tint: "#7aa8ff" },
  faq: { texture: "/textures/planets/mercury.webp", tint: "#d9c6a8" },
  // Warm bone rather than the blue-lavender it used to be: that hue was the
  // last survivor of the old palette. Earth and Neptune keep their blue rims
  // below, because those planets really are blue and the contrast is the
  // point — the Moon is grey, so its halo was blue for no reason.
  contact: { texture: "/textures/planets/moon.webp", tint: "#e2d3b6" },
} as const;

export type WorldName = keyof typeof worlds;

export interface Crumb {
  href: string;
  label: string;
}

/**
 * The frame every inner page sits in: breadcrumbs, one h1, a plain-language
 * standfirst, and the page's planet. Keeping it in one component means the
 * pages themselves contain nothing but their actual content.
 * 
 * The hero section now features a constellation-inspired background with
 * floating points of light instead of a simple revolving planet.
 */
export function PageShell({
  eyebrow,
  title,
  lede,
  world,
  crumbs = [],
  children,
}: {
  eyebrow: string;
  title: string;
  lede: string;
  world: WorldName;
  crumbs?: Crumb[];
  children: React.ReactNode;
}) {
  const { texture, tint } = worlds[world];
  const trail: Crumb[] = [{ href: "/", label: "Home" }, ...crumbs];

  return (
    <>
      <BreadcrumbData crumbs={trail} current={title} />

      {/* Hero section with constellation background */}
      <section className="relative min-h-[400px] pt-32 sm:pt-40">
        {/* Constellation background */}
        <div 
          className="absolute inset-0 overflow-hidden pointer-events-none"
          aria-hidden="true"
        >
          <svg 
            className="absolute w-full h-full" 
            viewBox="0 0 1200 400"
            preserveAspectRatio="none"
          >
            {/* Milky Way style gradient */}
            <defs>
              <linearGradient id="starfield" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#080b12" />
                <stop offset="50%" stopColor="#101722" />
                <stop offset="100%" stopColor="#080b12" />
              </linearGradient>
            </defs>
            <rect width="1200" height="400" fill="url(#starfield)" />
            
            {/* Constellation points */}
            {Array.from({ length: 40 }).map((_, i) => {
              const x = Math.random() * 1200;
              const y = Math.random() * 400;
              const size = Math.random() * 2 + 0.5;
              const opacity = Math.random() * 0.5 + 0.3;
              const hue = Math.floor(Math.random() * 60) + 180;
              return (
                <circle
                  key={i}
                  cx={x}
                  cy={y}
                  r={size}
                  fill={`hsl(${hue}, 70%, 85%, ${opacity})`}
                />
              );
            })}
            
            {/* Connecting lines for some constellations */}
            <line x1="200" y1="100" x2="300" y2="150" stroke="#6ec6ff" strokeWidth="0.5" opacity="0.3" />
            <line x1="300" y1="150" x2="400" y2="120" stroke="#6ec6ff" strokeWidth="0.5" opacity="0.3" />
            <line x1="800" y1="200" x2="900" y2="250" stroke="#ff8f5e" strokeWidth="0.5" opacity="0.3" />
            <line x1="900" y1="250" x2="1000" y2="180" stroke="#ff8f5e" strokeWidth="0.5" opacity="0.3" />
          </svg>
        </div>
        
        {/* Content */}
        <div className="relative z-10 mx-auto max-w-6xl px-6 sm:px-10">
          <div className="mt-16 grid items-center gap-10 sm:mt-20 lg:grid-cols-[minmax(0,1fr)_18rem]">
            <div>
              <div
                className={`scrim on-space w-full max-w-[34rem] ${
                  trail.length > 0 && trail[0]?.href === "/" ? "ml-auto" : "mr-auto"
                }`}
                style={
                  { "--scrim-to": trail.length > 1 && trail[1]?.href === "/" ? "left" : "right" } as React.CSSProperties & Record<string, string>
                }
              >
                <p
                  className={`mb-6 flex items-center gap-4 font-mono text-[10px] tracking-[0.2em] text-accent uppercase sm:mb-8 ${
                    trail.length > 0 && trail[0]?.href === "/" ? "sm:flex-row-reverse" : ""
                  }`}
                  data-reveal
                >
                  <span className="whitespace-nowrap">{eyebrow}</span>
                  <span aria-hidden="true" className={`${trail.length > 1 ? "leader sm:leader-left" : "leader"} w-16 sm:w-32`} />
                </p>
              </div>

              <h1 className="glow-text font-display text-[clamp(2.4rem,9vw,4.5rem)] leading-[0.95] tracking-tight text-balance">
                {title}
              </h1>
              <p className="mt-6 max-w-2xl text-lg leading-relaxed text-muted" data-reveal>
                {lede}
              </p>
            </div>

            <div
              aria-hidden="true"
              className="pointer-events-none order-first h-44 w-44 justify-self-center sm:h-56 sm:w-56 lg:order-last lg:h-72 lg:w-72"
            >
              <PlanetMount texture={texture} tint={tint} />
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-6xl px-6 pb-10 sm:px-10">{children}</div>
    </>
  );
}

/**
 * Breadcrumb structured data. Search engines use it to show the site's shape
 * under a result instead of a bare URL, which is most of the visible benefit
 * of having gone multi-page in the first place.
 */
function BreadcrumbData({ crumbs, current }: { crumbs: Crumb[]; current: string }) {
  const items = [
    ...crumbs.map((crumb, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: crumb.label,
      item: absolute(crumb.href),
    })),
    {
      "@type": "ListItem",
      position: crumbs.length + 1,
      name: current,
    },
  ];

  const json = JSON.stringify({
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items,
  }).replace(/</g, "\\u003c");

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: json }}
    />
  );
}

/** A plain horizontal rule used between repeated blocks. */
export function Rule() {
  return <span aria-hidden="true" className="my-10 block h-px w-full bg-line/70" />;
}

/**
 * The call to action that closes every inner page. A visitor who reaches the
 * end of a page should never have to go hunting for the next thing.
 */
export function NextStep({
  title,
  body,
  href,
  action,
}: {
  title: string;
  body: string;
  href: string;
  action: string;
}) {
  return (
    <section className="mt-20 rounded-2xl border border-line/70 bg-deep/40 p-8 sm:p-10">
      <h2 className="font-display text-2xl sm:text-3xl">{title}</h2>
      <p className="mt-3 max-w-xl leading-relaxed text-muted">{body}</p>
      <Link
        href={href}
        className="group mt-6 inline-flex items-center gap-3 font-mono text-[11px] tracking-[0.2em] text-accent uppercase"
      >
        {action}
        <span
          aria-hidden="true"
          className="leader w-12 transition-all group-hover:w-20"
        />
      </Link>
    </section>
  );
}