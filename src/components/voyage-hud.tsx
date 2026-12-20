"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { scroll } from "@/components/space/scroll";
import {
  pad2,
  stopForPath,
  voyageStopById,
  voyageStops,
  type VoyageStop,
} from "@/lib/voyage";

/**
 * The flight's cockpit readout: where the ship is in the solar-system voyage
 * and what is next. It stays on screen across the whole site so the concept
 * never depends on having scrolled past a particular planet.
 *
 * On the home page it follows the real scroll progress that flies the ship;
 * on inner pages it shows the world that page is orbiting and lets a visitor
 * jump back to any stop on the flight. Routes that are not part of the voyage
 * (the resume document) do not get the HUD.
 */
export function VoyageHud() {
  const pathname = usePathname();
  const onHome = pathname === "/";
  const innerStop = onHome ? null : stopForPath(pathname);

  // Index of the stop currently under the ship, driven by scroll progress.
  // SpaceStage's scroll tracker keeps `scroll.progress` current every frame;
  // we only re-render when the active stop actually changes.
  const [scrollIndex, setScrollIndex] = useState(0);

  const goToStop = useCallback((stop: VoyageStop) => {
    const el = document.getElementById(stop.id);
    if (!el) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    // Match the anchor the scroll tracker uses: the section's centre in the
    // middle of the viewport, so clicking a stop lands exactly on its world.
    const top =
      el.getBoundingClientRect().top +
      window.scrollY +
      el.offsetHeight / 2 -
      window.innerHeight / 2;
    window.scrollTo({ top: Math.max(0, top), behavior: reduce ? "auto" : "smooth" });
  }, []);

  useEffect(() => {
    if (!onHome) return;
    let frame = 0;
    const tick = () => {
      const index = Math.round(scroll.progress * (voyageStops.length - 1));
      setScrollIndex((previous) => (previous === index ? previous : index));
      frame = requestAnimationFrame(tick);
    };
    tick();
    return () => cancelAnimationFrame(frame);
  }, [onHome]);

  // Jumping from an inner page to a stop (e.g. the Orbit badge → /#work) is a
  // client-side navigation, and Next does not scroll to the hash for us. Once
  // the home sections are mounted, ease the matching one into the centre.
  useEffect(() => {
    if (!onHome) return;
    const id = window.location.hash.replace(/^#/, "");
    const stop = id ? voyageStopById.get(id) : undefined;
    if (!stop) return;
    let frame = 0;
    let attempts = 0;
    const attempt = () => {
      if (document.getElementById(stop.id)) {
        goToStop(stop);
        return;
      }
      if (attempts++ < 120) frame = requestAnimationFrame(attempt);
    };
    frame = requestAnimationFrame(attempt);
    return () => cancelAnimationFrame(frame);
  }, [onHome, pathname, goToStop]);

  // Off the flight path (e.g. /resume): no HUD.
  if (!onHome && !innerStop) return null;

  const active = onHome
    ? (voyageStops[scrollIndex] ?? voyageStops[0]!)
    : innerStop!;
  const activeIndex = active.index;
  const progress =
    voyageStops.length > 1 ? activeIndex / (voyageStops.length - 1) : 0;

  return (
    <nav
      aria-label="Solar system voyage"
      className="voyage-hud fixed bottom-[calc(1rem+env(safe-area-inset-bottom,0px))] left-1/2 z-30 flex -translate-x-1/2 items-center gap-2.5 rounded-full border border-line/80 bg-void/75 py-2 pr-3 pl-4 font-mono text-[10px] tracking-[0.16em] uppercase shadow-[0_8px_30px_rgba(7,6,10,0.55)] backdrop-blur-md sm:bottom-[calc(1.5rem+env(safe-area-inset-bottom,0px))] sm:gap-4 sm:pr-5 sm:pl-5"
    >
      <p className="flex shrink-0 items-center gap-2 whitespace-nowrap">
        <span className="text-accent">
          {pad2(activeIndex + 1)}
          <span className="text-muted">/{pad2(voyageStops.length)}</span>
        </span>
        <span className="hidden text-muted sm:inline">
          {onHome ? "Passing" : "Orbiting"}
        </span>
        <span className="text-star">{active.world}</span>
      </p>

      {/* Desktop: the full eight-stop route, each dot a jump link. */}
      <ol aria-label="Flight path" className="hidden items-center sm:flex">
        {voyageStops.map((stop, i) => {
          const current = i === activeIndex;
          const reached = i <= activeIndex;
          return (
            <li key={stop.id} className="flex items-center">
              {i > 0 ? (
                <span
                  aria-hidden="true"
                  className={`h-px w-4 lg:w-6 ${
                    i <= activeIndex ? "bg-accent/70" : "bg-line"
                  }`}
                />
              ) : null}
              <Link
                href={`/#${stop.id}`}
                onClick={(event) => {
                  if (!onHome) return;
                  event.preventDefault();
                  goToStop(stop);
                }}
                aria-label={`Stop ${pad2(stop.index + 1)}: ${stop.world}, ${stop.label}`}
                aria-current={current ? "step" : undefined}
                title={`${stop.world} — ${stop.label}`}
                className="group relative flex h-6 w-5 items-center justify-center"
              >
                <span
                  aria-hidden="true"
                  className={`rounded-full transition-all duration-200 ${
                    current
                      ? "h-2.5 w-2.5"
                      : "h-1.5 w-1.5 group-hover:scale-125"
                  }`}
                  style={{
                    backgroundColor: reached ? stop.tint : "#354151",
                    boxShadow: current ? `0 0 10px ${stop.tint}` : undefined,
                    opacity: i < activeIndex ? 0.6 : 1,
                  }}
                />
              </Link>
            </li>
          );
        })}
      </ol>

      {/* Mobile: a slim progress track, so the pill stays between the
          floating corner buttons. */}
      <span
        aria-hidden="true"
        className="relative block h-1 w-12 shrink-0 overflow-hidden rounded-full bg-line/70 sm:hidden"
      >
        <span
          className="absolute inset-y-0 left-0 rounded-full bg-accent"
          style={{ width: `${progress * 100}%` }}
        />
      </span>
    </nav>
  );
}
