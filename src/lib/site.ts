/**
 * One source of truth for everything that needs the site's public address:
 * canonical tags, the sitemap, social preview images and the JSON-LD graph.
 *
 * Deliberately a constant rather than an environment variable. This project
 * is reachable on more than one Vercel hostname, and an env var pointing at
 * the wrong one silently poisoned the canonical tag, robots host and sitemap
 * — Search Console rejected the sitemap as "URL not allowed" because the URLs
 * inside it belonged to a different host than the one serving it.
 *
 * Hard-coding the canonical host means every copy of the site, on whatever
 * hostname it is served from, points search engines at this one address, and
 * the duplicates consolidate into it. Preview deployments do the same, which
 * is what you want: a preview should never compete with production.
 */
export const siteUrl = "https://devbibash.vercel.app";

export const site = {
  url: siteUrl,
  name: "Bibash Poudel — Creative Developer",
  shortName: "Bibash Poudel",
  locale: "en_US",
  language: "en",

  /**
   * The one-sentence answer to "who is this?". Kept under ~155 characters so
   * search engines show it whole, and front-loaded with the facts an answer
   * engine needs: name, role, stack, place.
   */
  description:
    "Bibash Poudel is a creative full-stack developer in Sindhuli, Nepal, building web products with Next.js, TypeScript, React and WordPress.",

  /** A longer form for social cards and the structured-data graph. */
  longDescription:
    "Portfolio of Bibash Poudel, a creative full-stack developer based in Sindhuli, Nepal. Specialising in Next.js, TypeScript, React, Node.js, PostgreSQL and WordPress, with work spanning encrypted online voting, healthcare logistics and custom WordPress themes and plugins.",

  /** Terms the site should actually be findable for, not a keyword dump. */
  keywords: [
    "Bibash Poudel",
    "creative developer",
    "full-stack developer Nepal",
    "Next.js developer",
    "TypeScript developer",
    "React developer Nepal",
    "WordPress developer Nepal",
    "freelance web developer Nepal",
    "Sindhuli developer",
    "three.js portfolio",
  ],
} as const;

/**
 * Profiles that identify the same person elsewhere — the `sameAs` graph.
 *
 * This used to be a second hand-maintained list, which meant adding a social
 * account in one file and forgetting the other. It is now derived from
 * `src/lib/social.ts`: fill in a handle there and it appears both as an icon
 * on the site and as a `sameAs` claim to search engines.
 */
export { sameAsUrls as profiles } from "./social";

/** Absolute URL for a path, for canonical tags and structured data. */
export function absolute(path = "/") {
  return new URL(path, siteUrl).toString();
}
