/**
 * The single source of truth for the site's voyage.
 *
 * The home page scrolls the ship through eight worlds, one per section, in
 * this order. Everything else on the site that talks about "where you are" —
 * the fixed voyage HUD, the numbered "Passing X" labels in each section, the
 * stop badge on inner pages — reads from this list so the story stays
 * consistent: one solar-system journey, the same stops, the same worlds.
 */
export interface VoyageStop {
  /** DOM id of the matching home section, and the /#hash target. */
  id: string;
  /** Position in the flight, 0-based. */
  index: number;
  /** The world the ship passes at this stop. */
  world: string;
  /** What the stop is about, used in labels and tooltips. */
  label: string;
  /** The planet's rim colour, for route dots. */
  tint: string;
}

const stops = [
  { id: "top", world: "Saturn", label: "Departure", tint: "#ffe2a8" },
  { id: "about", world: "Earth", label: "About", tint: "#6ec6ff" },
  { id: "work", world: "Mars", label: "Work", tint: "#ff8f5e" },
  { id: "path", world: "Jupiter", label: "Experience", tint: "#ffcf9b" },
  { id: "toolkit", world: "Neptune", label: "Skills", tint: "#7aa8ff" },
  { id: "rules", world: "Venus", label: "How I work", tint: "#ffd27a" },
  { id: "faq", world: "Mercury", label: "FAQ", tint: "#cfc0a8" },
  { id: "contact", world: "the Moon", label: "Contact", tint: "#cfd6ea" },
] as const;

export const voyageStops: VoyageStop[] = stops.map((stop, index) => ({
  ...stop,
  index,
}));

export const voyageStopById = new Map<string, VoyageStop>(
  voyageStops.map((stop) => [stop.id, stop]),
);

export function pad2(value: number) {
  return String(value).padStart(2, "0");
}

/**
 * Which stop an inner route belongs to. Prefixes match sub-routes too, so
 * /work/ivote is still Mars and /writing/a-post is still Work. /resume is
 * deliberately absent — it is a document, not a stop on the flight.
 */
const routeStops: Array<[prefix: string, stopId: string]> = [
  ["/about", "about"],
  ["/work", "work"],
  ["/writing", "work"],
  ["/experience", "path"],
  ["/education", "top"],
  ["/skills", "toolkit"],
  ["/reading", "toolkit"],
  ["/faq", "faq"],
  ["/contact", "contact"],
  ["/inbox", "contact"],
];

/**
 * The stop an inner page's own world belongs to. `PageShell` names worlds a
 * little differently from the home sections (project sits on Mars with work),
 * so this keeps the two vocabularies mapped in one place.
 */
const worldStops: Record<string, string> = {
  about: "about",
  work: "work",
  project: "work",
  experience: "path",
  education: "top",
  skills: "toolkit",
  faq: "faq",
  contact: "contact",
};

export function stopForWorld(world: string): VoyageStop | null {
  const id = worldStops[world];
  return id ? (voyageStopById.get(id) ?? null) : null;
}

/**
 * The stop an inner page is orbiting, or null when the route is home (driven
 * by scroll instead) or off the flight path.
 */
export function stopForPath(pathname: string): VoyageStop | null {
  for (const [prefix, stopId] of routeStops) {
    if (pathname === prefix || pathname.startsWith(`${prefix}/`)) {
      return voyageStopById.get(stopId) ?? null;
    }
  }
  return null;
}
