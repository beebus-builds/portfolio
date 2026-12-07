import type { MetadataRoute } from "next";
import { profile } from "@/lib/content";
import { site } from "@/lib/site";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: site.name,
    short_name: profile.name,
    description: site.description,
    start_url: "/",
    display: "standalone",
    background_color: "#04050e",
    theme_color: "#04050e",
    categories: ["portfolio", "technology", "business"],
  };
}
