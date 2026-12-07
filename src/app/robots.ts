import type { MetadataRoute } from "next";
import { absolute } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      // Everything here is public and meant to be read, by people and by
      // crawlers — including the answer engines, which are allowed on purpose.
      { userAgent: "*", allow: "/" },
    ],
    sitemap: absolute("/sitemap.xml"),
    host: absolute("/"),
  };
}
