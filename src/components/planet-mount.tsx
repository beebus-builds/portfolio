"use client";

import dynamic from "next/dynamic";

/**
 * A client boundary around the orb.
 *
 * `next/dynamic` with `ssr: false` is only legal inside a Client Component,
 * and the orb genuinely cannot render on the server — WebGL needs a browser.
 * The heading beside it is plain server-rendered HTML, so the page reads fine
 * before this loads and on any device that never loads it at all.
 */
const PlanetOrb = dynamic(() => import("./planet-orb"), { ssr: false });

export function PlanetMount({ texture, tint }: { texture: string; tint: string }) {
  return <PlanetOrb texture={texture} tint={tint} />;
}
