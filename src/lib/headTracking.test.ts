import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { MEDIAPIPE_VERSION, poseFromBox } from "./headTracking";

describe("poseFromBox", () => {
  it("is centred for a centred face at the starting distance", () => {
    expect(poseFromBox({ originX: 110, originY: 70, width: 100, height: 100 }, 320, 240, 100 / 320)).toEqual({ x: 0, y: 0, z: 0 });
  });

  it("mirrors the camera: a face on the image's left means the visitor moved right", () => {
    const pose = poseFromBox({ originX: 0, originY: 0, width: 80, height: 80 }, 320, 240, 0.25);
    expect(pose.x).toBeGreaterThan(0);
    expect(pose.y).toBeGreaterThan(0);
  });

  it("reports leaning in, within limits", () => {
    expect(poseFromBox({ originX: 100, originY: 60, width: 120, height: 120 }, 320, 240, 0.25).z).toBeCloseTo(0.5);
    expect(poseFromBox({ originX: 0, originY: 0, width: 320, height: 240 }, 320, 240, 0.1).z).toBe(0.8);
    expect(poseFromBox({ originX: 0, originY: 0, width: 10, height: 10 }, 320, 240, 0).z).toBe(0);
  });
});

describe("MEDIAPIPE_VERSION", () => {
  it("matches the installed package, since the wasm comes from the CDN", () => {
    const pkg = JSON.parse(readFileSync("node_modules/@mediapipe/tasks-vision/package.json", "utf8")) as { version: string };
    expect(MEDIAPIPE_VERSION).toBe(pkg.version);
  });
});
