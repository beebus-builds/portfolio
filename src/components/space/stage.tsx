"use client";

import { useState } from "react";
import { Canvas } from "@react-three/fiber";
import { Preload } from "@react-three/drei";
import { ACESFilmicToneMapping } from "three";
import { Scene } from "./scene";
import { useScrollTracker } from "./scroll";

/**
 * The 3D environment. It is fixed behind the whole document: the page's
 * scroll height is what flies the ship, and the HTML sections above it are
 * the readable, selectable, crawlable version of the same story.
 */
export default function Stage() {
  useScrollTracker();

  // Decided once, on mount: a phone gets fewer stars, no bloom and a lower
  // pixel ratio, which is the difference between 60fps and a hot battery.
  const [lite] = useState(
    () =>
      window.matchMedia("(max-width: 820px)").matches ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  );

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0"
      data-space-stage
    >
      <Canvas
        dpr={lite ? [1, 1.3] : [1, 1.75]}
        gl={{
          antialias: true,
          alpha: true,
          powerPreference: "high-performance",
          toneMapping: ACESFilmicToneMapping,
        }}
        camera={{ fov: 52, near: 0.5, far: 4000, position: [0, 4, 44] }}
        onCreated={({ gl }) => {
          gl.setClearAlpha(0);
        }}
      >
        <Scene lite={lite} />
        <Preload all />
      </Canvas>
    </div>
  );
}
