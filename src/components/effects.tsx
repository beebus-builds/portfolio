"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

/**
 * One small client island for page motion:
 * — a reading-progress bar across the top
 * — fade-up reveals as content enters the viewport
 *
 * It used to also highlight the current section in the nav. That job moved to
 * the header when the site went multi-page: the current page is now a fact
 * about the URL, which the header reads from the router, not something that
 * has to be derived from scroll position.
 *
 * Everything here degrades to plain, readable content without JavaScript.
 */
export function PageEffects() {
  // The layout stays mounted when a Link swaps the page underneath it. Without
  // re-running on navigation, the observer only watches the elements that were
  // present on the first load, and every reveal-gated section on the next page
  // stays at opacity 0 — its space in the layout is there, but its content is
  // invisible.
  const pathname = usePathname();

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const revealEls = Array.from(
      document.querySelectorAll<HTMLElement>("[data-reveal]"),
    );

    let revealObserver: IntersectionObserver | undefined;

    if (reduce) {
      for (const el of revealEls) el.classList.add("is-visible");
    } else {
      revealObserver = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (!entry.isIntersecting) continue;
            entry.target.classList.add("is-visible");
            revealObserver?.unobserve(entry.target);
          }
        },
        { rootMargin: "0px 0px -8% 0px", threshold: 0.1 },
      );
      for (const el of revealEls) revealObserver.observe(el);
    }

    const bar = document.querySelector<HTMLElement>("[data-progress]");
    let frame = 0;

    const update = () => {
      frame = 0;
      const root = document.documentElement;
      const max = root.scrollHeight - root.clientHeight;
      const progress = max > 0 ? Math.min(1, Math.max(0, root.scrollTop / max)) : 0;
      if (bar) bar.style.transform = `scaleX(${progress})`;
    };

    const onScroll = () => {
      if (frame === 0) frame = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);

    return () => {
      revealObserver?.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame !== 0) cancelAnimationFrame(frame);
    };
  }, [pathname]);

  return (
    <div
      aria-hidden="true"
      data-progress
      className="fixed inset-x-0 top-0 z-50 h-[2px] origin-left scale-x-0 bg-accent"
    />
  );
}
