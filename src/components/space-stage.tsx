"use client";

import dynamic from "next/dynamic";

/**
 * WebGL cannot render on the server, so the whole 3D layer is client-only.
 * The page is fully readable before (and without) it.
 */
const Stage = dynamic(() => import("./space/stage"), { ssr: false });

export function SpaceStage() {
  return <Stage />;
}
