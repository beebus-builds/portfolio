import type { MetadataRoute } from "next";
import { absolute } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();

  // One page, so one entry. Section anchors are deliberately left out: they
  // are not separate documents and listing them invites duplicate-content
  // judgements rather than extra coverage.
  return [
    {
      url: absolute("/"),
      lastModified,
      changeFrequency: "monthly",
      priority: 1,
    },
  ];
}
