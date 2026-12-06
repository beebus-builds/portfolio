"use client";

import { useEffect } from "react";

/**
 * One small client island for the page's motion:
 * — a reading-progress bar
 * — fade-up reveals as sections enter the viewport
 * — active section highlighting in the nav
 *
 * Everything degrades to plain, readable content without JS.
 */
export function PageEffects() {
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
    const links = Array.from(
      document.querySelectorAll<HTMLAnchorElement>("[data-nav-link]"),
    );
    const sections = Array.from(
      document.querySelectorAll<HTMLElement>("[data-section]"),
    );

    let frame = 0;

    const update = () => {
      frame = 0;

      const root = document.documentElement;
      const max = root.scrollHeight - root.clientHeight;
      const progress = max > 0 ? Math.min(1, Math.max(0, root.scrollTop / max)) : 0;
      if (bar) bar.style.transform = `scaleX(${progress})`;

      const marker = window.innerHeight * 0.32;
      let current = "";
      for (const section of sections) {
        if (section.getBoundingClientRect().top <= marker) current = section.id;
      }

      for (const link of links) {
        const active = current !== "" && link.hash === `#${current}`;
        link.classList.toggle("is-active", active);
        if (active) link.setAttribute("aria-current", "true");
        else link.removeAttribute("aria-current");
      }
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
  }, []);

  return (
    <div
      aria-hidden="true"
      data-progress
      className="fixed inset-x-0 top-0 z-50 h-[2px] origin-left scale-x-0 bg-accent"
    />
  );
}
