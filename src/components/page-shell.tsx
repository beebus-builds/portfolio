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

      <main id="main" className="relative z-10">
        <div className="mx-auto max-w-6xl px-6 pt-32 pb-8 sm:px-10 sm:pt-40">
          <nav aria-label="Breadcrumb">
            <ol className="flex flex-wrap items-center gap-2 font-mono text-[10px] tracking-[0.2em] text-muted uppercase">
              {trail.map((crumb) => (
                <li key={crumb.href} className="flex items-center gap-2">
                  <Link href={crumb.href} className="transition hover:text-star">
                    {crumb.label}
                  </Link>
                  <span aria-hidden="true" className="text-line">
                    /
                  </span>
                </li>
              ))}
              <li aria-current="page" className="text-accent">
                {eyebrow}
              </li>
            </ol>
          </nav>

          <div className="mt-10 grid items-center gap-10 sm:mt-14 lg:grid-cols-[minmax(0,1fr)_18rem]">
            <div>
              <h1 className="glow-text font-display text-[clamp(2.4rem,9vw,4.5rem)] leading-[0.95] tracking-tight text-balance">
                {title}
              </h1>
              <p className="mt-6 max-w-2xl text-lg leading-relaxed text-muted">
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

        <div className="mx-auto max-w-6xl px-6 pb-10 sm:px-10">{children}</div>
      </main>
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
  }).replace(/</g, "\u003c");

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
