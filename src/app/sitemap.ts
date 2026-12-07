import type { MetadataRoute } from "next";
import { projects } from "@/lib/content";
import { absolute } from "@/lib/site";

/**
 * Every page on the site, with a priority that reflects how central it is
 * rather than a uniform 1.0 — a sitemap claiming everything is equally
 * important tells a crawler nothing.
 *
 * Only real, indexable URLs belong here. Section anchors do not: they are not
 * separate documents, and listing them invites duplicate-content judgements
 * instead of extra coverage.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();

  const pages: Array<{
    path: string;
    priority: number;
    changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"];
  }> = [
    { path: "/", priority: 1, changeFrequency: "monthly" },
    { path: "/work", priority: 0.9, changeFrequency: "monthly" },
    { path: "/about", priority: 0.8, changeFrequency: "yearly" },
    { path: "/contact", priority: 0.8, changeFrequency: "yearly" },
    { path: "/experience", priority: 0.7, changeFrequency: "yearly" },
    { path: "/skills", priority: 0.7, changeFrequency: "yearly" },
    { path: "/faq", priority: 0.7, changeFrequency: "yearly" },
    // Each project is a page in its own right, and the most likely thing for
    // someone to land on from a search for the project's name.
    ...projects.map((project) => ({
      path: `/work/${project.slug}`,
      priority: 0.6,
      changeFrequency: "yearly" as const,
    })),
  ];

  return pages.map((page) => ({
    url: absolute(page.path),
    lastModified,
    changeFrequency: page.changeFrequency,
    priority: page.priority,
  }));
}
