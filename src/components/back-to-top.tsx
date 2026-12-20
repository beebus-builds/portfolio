"use client";

import { useEffect, useState } from "react";
import { ArrowUpIcon } from "@/components/icons";

const SHOW_AFTER = 600;

/**
 * A quiet way back to the top once the visitor is deep into a page.
 *
 * It sits bottom-left, opposite the WhatsApp button, so neither one covers
 * the other. The button is taken out of the tab order and hidden from
 * assistive tech while off-screen.
 */
export function BackToTop() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    let frame = 0;

    const update = () => {
      frame = 0;
      setVisible(window.scrollY > SHOW_AFTER);
    };

    const onScroll = () => {
      if (frame === 0) frame = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (frame !== 0) cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <button
      type="button"
      onClick={() => {
        const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
      }}
      aria-label="Back to top"
      aria-hidden={!visible}
      tabIndex={visible ? 0 : -1}
      className={`back-to-top fixed left-5 bottom-[calc(1.25rem+env(safe-area-inset-bottom,0px))] z-30 flex h-11 w-11 items-center justify-center rounded-full border border-line bg-deep/80 text-star shadow-[0_6px_24px_rgba(7,6,10,0.6)] backdrop-blur transition duration-300 hover:border-accent hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent sm:left-6 sm:bottom-[calc(1.5rem+env(safe-area-inset-bottom,0px))] ${
        visible
          ? "pointer-events-auto translate-y-0 opacity-100"
          : "pointer-events-none translate-y-2 opacity-0"
      }`}
    >
      <ArrowUpIcon className="size-4" />
    </button>
  );
}
