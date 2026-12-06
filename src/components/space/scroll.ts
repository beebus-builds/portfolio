"use client";

import { useEffect } from "react";

/**
 * One shared, mutable scroll reading. The R3F scene reads it inside
 * useFrame, which must never trigger React renders, so a plain module
 * object beats state or context here.
 */
export const scroll = {
  /**
   * 0 when the first stop is on screen, 1 at the last — measured from the
   * real positions of the `[data-stop]` sections, so sections of different
   * heights still line the ship up with the right world.
   */
  progress: 0,
  /** Eased pixels-per-frame, signed. Drives the thruster and the banking. */
  velocity: 0,
  reduced: false,
};

export function useScrollTracker() {
  useEffect(() => {
    scroll.reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let anchors: number[] = [];
    let last = window.scrollY;
    let frame = 0;

    const measure = () => {
      const sections = Array.from(
        document.querySelectorAll<HTMLElement>("[data-stop]"),
      );
      // Anchor each stop to the scroll position where its section is centred.
      anchors = sections.map((el) => {
        const top = el.getBoundingClientRect().top + window.scrollY;
        return top + el.offsetHeight / 2 - window.innerHeight / 2;
      });
    };

    const progressFor = (y: number) => {
      const n = anchors.length;
      if (n < 2) {
        const max = document.documentElement.scrollHeight - window.innerHeight;
        return max > 0 ? y / max : 0;
      }
      if (y <= anchors[0]!) return 0;
      if (y >= anchors[n - 1]!) return 1;
      for (let i = 0; i < n - 1; i++) {
        const a = anchors[i]!;
        const b = anchors[i + 1]!;
        if (y >= a && y < b) {
          const frac = b > a ? (y - a) / (b - a) : 0;
          // Smootherstep across each leg: the ship eases out of one world,
          // crosses the gap quickly, and settles into the next rather than
          // sliding between them at a constant rate.
          const eased = frac * frac * frac * (frac * (frac * 6 - 15) + 10);
          return (i + eased) / (n - 1);
        }
      }
      return 1;
    };

    const tick = () => {
      const y = window.scrollY;
      scroll.progress = Math.min(1, Math.max(0, progressFor(y)));
      scroll.velocity += (y - last - scroll.velocity) * 0.1;
      if (Math.abs(scroll.velocity) < 0.02) scroll.velocity = 0;
      last = y;
      frame = requestAnimationFrame(tick);
    };

    measure();
    frame = requestAnimationFrame(tick);

    const observer = new ResizeObserver(measure);
    observer.observe(document.body);
    window.addEventListener("resize", measure);

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, []);
}
