/**
 * How much of the 3D scene this device can be trusted to draw.
 *
 * `none`  - no WebGL2, so three.js cannot render at all. Show the CSS sky.
 * `lite`  - software rendering, few cores, little memory, a phone, or the
 *           visitor asked for reduced motion. Skip bloom and the post chain.
 * `full`  - hardware WebGL2 on a machine with room to spare.
 *
 * The important case is `lite`: a laptop that falls back to SwiftShader (or
 * another software rasteriser) can create a WebGL2 context but cannot run the
 * post-processing pass reliably — it renders an empty frame. Detecting the
 * renderer string up front is what keeps those machines from showing a blank
 * page.
 */
export type Quality = "full" | "lite" | "none";

const SOFTWARE_RENDERER =
  /swiftshader|llvmpipe|softpipe|software|basic render|microsoft basic|mesa offscreen/i;

export function detectQuality(): Quality {
  if (typeof window === "undefined") return "full";

  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const narrow = window.matchMedia("(max-width: 820px)").matches;

  let renderer = "";
  try {
    const probe = document.createElement("canvas");
    // three.js r163+ is WebGL2-only, so a WebGL1-only GPU is not usable here.
    const gl = probe.getContext("webgl2", { failIfMajorPerformanceCaveat: false });
    if (!gl) return "none";

    const debug = gl.getExtension("WEBGL_debug_renderer_info");
    const raw = debug
      ? gl.getParameter(debug.UNMASKED_RENDERER_WEBGL)
      : gl.getParameter(gl.RENDERER);
    renderer = typeof raw === "string" ? raw : "";

    // Release the probe context immediately; browsers cap how many can exist.
    gl.getExtension("WEBGL_lose_context")?.loseContext();
  } catch {
    return "none";
  }

  const cores = navigator.hardwareConcurrency ?? 8;
  const memory = (navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 8;

  if (
    reduce ||
    narrow ||
    SOFTWARE_RENDERER.test(renderer) ||
    cores <= 4 ||
    memory <= 4
  ) {
    return "lite";
  }

  return "full";
}
