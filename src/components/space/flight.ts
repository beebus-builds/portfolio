import { CatmullRomCurve3, Vector3 } from "three";

export type Side = "left" | "right";

interface StopSpec {
  /** DOM id of the matching overlay section. */
  id: string;
  /** Which side of the screen the HTML panel sits on. */
  panel: Side;
  texture: string;
  bump?: string;
  clouds?: string;
  ring?: string;
  radius: number;
  /** Degrees of axial tilt, for a bit of character. */
  tilt: number;
  /** Seconds per rotation. */
  spin: number;
  /** Colour of the thin atmospheric rim light. */
  atmosphere: string;
  /** How far ahead of the stop the world sits, as a multiple of its radius. */
  ahead?: number;
  /** Vertical offset from the flight path, in world units. */
  lift?: number;
}

/**
 * Seven stops: the hero plus six content sections. The ship flies the whole
 * line as the page scrolls, passing one world at each stop.
 */
const specs: StopSpec[] = [
  {
    id: "top",
    panel: "left",
    texture: "/textures/planets/saturn.webp",
    ring: "/textures/planets/saturn-ring.webp",
    radius: 13,
    tilt: 26,
    spin: 70,
    atmosphere: "#ffe2a8",
    ahead: 2.9,
    lift: 7,
  },
  {
    id: "about",
    panel: "right",
    texture: "/textures/planets/earth.webp",
    bump: "/textures/planets/earth-bump.webp",
    clouds: "/textures/planets/earth-clouds.webp",
    radius: 14,
    tilt: 23,
    spin: 90,
    atmosphere: "#6ec6ff",
    lift: 6,
  },
  {
    id: "work",
    panel: "left",
    texture: "/textures/planets/mars.webp",
    radius: 12,
    tilt: 25,
    spin: 80,
    atmosphere: "#ff8f5e",
    lift: 7,
  },
  {
    id: "path",
    panel: "right",
    texture: "/textures/planets/jupiter.webp",
    radius: 20,
    tilt: 3,
    spin: 60,
    atmosphere: "#ffcf9b",
    ahead: 2.8,
    lift: 8,
  },
  {
    id: "toolkit",
    panel: "left",
    texture: "/textures/planets/neptune.webp",
    radius: 14,
    tilt: 28,
    spin: 75,
    atmosphere: "#7aa8ff",
    lift: 7,
  },
  {
    id: "rules",
    panel: "right",
    texture: "/textures/planets/venus.webp",
    radius: 13,
    tilt: 18,
    spin: 110,
    atmosphere: "#ffd27a",
    lift: 6,
  },
  {
    id: "faq",
    panel: "left",
    texture: "/textures/planets/mercury.webp",
    radius: 10,
    tilt: 2,
    spin: 120,
    atmosphere: "#cfc0a8",
    lift: 6,
  },
  {
    id: "contact",
    panel: "right",
    texture: "/textures/planets/moon.webp",
    radius: 11,
    tilt: 7,
    spin: 95,
    atmosphere: "#cfd6ea",
    lift: 6,
  },
];

/**
 * The line the ship actually flies. It weaves from side to side so the
 * worlds swing past the camera rather than sliding by on rails.
 */
const waypoints: [number, number, number][] = [
  [0, 0, 30],
  [8, 2, -70],
  [-10, -2, -180],
  [11, 4, -290],
  [-13, -4, -400],
  [11, 5, -510],
  [-9, -3, -620],
  [9, 2, -730],
  [-7, -1, -840],
  [0, 0, -930],
];

export const flightPath = new CatmullRomCurve3(
  waypoints.map(([x, y, z]) => new Vector3(x, y, z)),
  false,
  "catmullrom",
  0.4,
);

/** Where along the curve (0–1) each stop sits. */
export const stopAnchors = specs.map((_, i) => (i + 1) / (waypoints.length - 1));

const WORLD_UP = new Vector3(0, 1, 0);

/**
 * The basis of the flight path at a point: which way is forward, and which
 * way is "screen right" from the cockpit. Everything is placed against this
 * rather than against world axes, so a world always ends up framed in the
 * half of the screen the text panel leaves empty — however the path weaves.
 */
export function pathBasis(u: number) {
  const position = flightPath.getPointAt(Math.min(0.999, Math.max(0.001, u)));
  const forward = flightPath
    .getTangentAt(Math.min(0.999, Math.max(0.001, u)))
    .normalize();
  const right = new Vector3().crossVectors(forward, WORLD_UP).normalize();
  return { position, forward, right };
}

export interface Stop {
  id: string;
  panel: Side;
  /** +1 when the world sits to the right of the flight path, -1 to the left. */
  side: number;
  planet: {
    texture: string;
    bump?: string;
    clouds?: string;
    ring?: string;
    position: [number, number, number];
    /** Where the world sits on a phone: pulled in and lifted above the text. */
    narrowPosition: [number, number, number];
    radius: number;
    tilt: number;
    spin: number;
    atmosphere: string;
  };
}

export const stops: Stop[] = specs.map((spec, i) => {
  // Panel on the left means the open half of the screen is the right one.
  const side = spec.panel === "left" ? 1 : -1;
  const { position, forward, right } = pathBasis(stopAnchors[i]!);

  const lateral = spec.radius * 1.9 * side;
  const ahead = spec.radius * (spec.ahead ?? 2.4) + 16;

  const world = position
    .clone()
    .addScaledVector(right, lateral)
    .addScaledVector(forward, ahead);
  world.y += spec.lift ?? 0;

  // On a phone there is no empty half of the screen to put a world in, so it
  // moves nearly overhead instead and the text reads underneath it.
  const narrow = position
    .clone()
    .addScaledVector(right, lateral * 0.38)
    .addScaledVector(forward, ahead * 1.05);
  narrow.y += (spec.lift ?? 0) + spec.radius * 0.5 + 4;

  return {
    id: spec.id,
    panel: spec.panel,
    side,
    planet: {
      texture: spec.texture,
      bump: spec.bump,
      clouds: spec.clouds,
      ring: spec.ring,
      position: [world.x, world.y, world.z],
      narrowPosition: [narrow.x, narrow.y, narrow.z],
      radius: spec.radius,
      tilt: spec.tilt,
      spin: spec.spin,
      atmosphere: spec.atmosphere,
    },
  };
});

/**
 * How far the ship should sit off the centre line at a given point in the
 * journey: it drifts toward whichever side the next world is on, so it is
 * never stuck behind the text.
 */
export function shipSideAt(progress: number) {
  const n = stops.length;
  const scaled = Math.min(n - 1, Math.max(0, progress * (n - 1)));
  const i = Math.min(n - 2, Math.floor(scaled));
  const frac = scaled - i;
  // Smoothstep between neighbouring stops so the drift is never abrupt.
  const eased = frac * frac * (3 - 2 * frac);
  return stops[i]!.side * (1 - eased) + stops[i + 1]!.side * eased;
}
