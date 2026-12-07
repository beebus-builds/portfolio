/**
 * One source of truth for everything that needs the site's public address:
 * canonical tags, the sitemap, social preview images and the JSON-LD graph.
 *
 * The env var wins so preview deployments describe themselves correctly;
 * the fallback is the production address.
 */
const fromEnv = process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/+$/, "");

export const siteUrl = fromEnv || "https://devbibash.vercel.app";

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

/** Profiles that identify the same person elsewhere — the `sameAs` graph. */
export const profiles = [
  "https://github.com/beebus-builds",
  "https://linkedin.com/in/bibashpoudel",
] as const;

/** Absolute URL for a path, for canonical tags and structured data. */
export function absolute(path = "/") {
  return new URL(path, siteUrl).toString();
}
