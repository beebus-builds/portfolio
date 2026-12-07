"use client";

import { useEffect, useState } from "react";
import { Canvas } from "@react-three/fiber";
import { Preload } from "@react-three/drei";
import { ACESFilmicToneMapping } from "three";
import { detectQuality, type Quality } from "./capability";
import { SpaceFallback } from "./fallback";
import { Scene } from "./scene";
import { useScrollTracker } from "./scroll";

/**
 * The 3D environment. It is fixed behind the whole document: the page's
 * scroll height is what flies the ship, and the HTML sections above it are
 * the readable, selectable, crawlable version of the same story.
 *
 * The quality tier is decided after mount, from the actual GPU, because the
 * scene must not assume it can run everywhere. A laptop that falls back to a
 * software rasteriser gets the cheap path (no post-processing), and a machine
 * with no WebGL2 at all gets the CSS sky rather than an empty canvas.
 */
export default function Stage() {
  useScrollTracker();

  const [quality, setQuality] = useState<Quality | null>(null);

  useEffect(() => {
    setQuality(detectQuality());
  }, []);

  if (quality === "none") return <SpaceFallback />;

  // One paint with the page's own background, then the canvas takes over.
  if (quality === null) return null;

  const lite = quality === "lite";

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0"
      data-space-stage
    >
      <Canvas
        dpr={lite ? [1, 1.25] : [1, 1.75]}
        gl={{
          antialias: !lite,
          // The scene paints its own full-screen backdrop, so the canvas is
          // opaque. A transparent canvas is the one setting that has produced
          // an empty frame on software renderers, and nothing here needs the
          // page behind it to show through.
          alpha: false,
          powerPreference: "high-performance",
          toneMapping: ACESFilmicToneMapping,
        }}
        camera={{ fov: 52, near: 0.5, far: 4000, position: [0, 4, 44] }}
        onCreated={({ gl }) => {
          // A driver reset should not leave a dead canvas on screen.
          gl.domElement.addEventListener(
            "webglcontextlost",
            (event) => {
              event.preventDefault();
              setQuality("none");
            },
            { once: true },
          );
        }}
      >
        <Scene lite={lite} />
        <Preload all />
      </Canvas>
    </div>
  );
}
