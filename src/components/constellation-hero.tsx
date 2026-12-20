"use client";

import { useEffect, useId, useRef } from "react";

/**
 * The star field behind the home and inner-page heroes.
 *
 * It used to be inline SVG calling Math.random() during render, which meant
 * the server and the browser drew different stars and React complained about
 * a hydration mismatch on every load. The field is now generated once from a
 * seeded PRNG, so both sides agree, and it is the same sky every visit.
 *
 * Interaction: the field drifts a few pixels with the pointer (fine pointers,
 * no reduced-motion preference), a handful of stars twinkle, and the home
 * hero gets the occasional shooting star. All of the motion is CSS, so
 * disabling it under prefers-reduced-motion costs nothing.
 */

type Tone = "white" | "cool" | "warm";

interface Star {
  x: number;
  y: number;
  r: number;
  opacity: number;
  tone: Tone;
  delay: string;
  duration: string;
}

const WIDTH = 1200;

function mulberry32(seed: number) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Fields are built once per height and kept for the life of the module, so
// every render (server or client) sees the exact same stars.
const fields = new Map<number, Star[]>();

function starsFor(height: number): Star[] {
  const cached = fields.get(height);
  if (cached) return cached;

  const rand = mulberry32(seedFor(height));
  const count = Math.round(height * 0.075);
  const stars: Star[] = [];
  for (let i = 0; i < count; i++) {
    const roll = rand();
    const tone: Tone = roll < 0.16 ? "cool" : roll < 0.3 ? "warm" : "white";
    stars.push({
      x: rand() * WIDTH,
      y: rand() * height,
      r: rand() * 1.25 + 0.3,
      opacity: rand() * 0.45 + 0.3,
      tone,
      delay: `${(-rand() * 7).toFixed(2)}s`,
      duration: `${(3.2 + rand() * 4.2).toFixed(2)}s`,
    });
  }
  fields.set(height, stars);
  return stars;
}

function seedFor(height: number) {
  // Prime-ish multiplier so the two known heights do not share a prefix.
  return (height * 2654435761) >>> 0;
}

const TONES: Record<Tone, string> = {
  white: "#ffffff",
  cool: "#cfe2ff",
  warm: "#f3d7a6",
};

// A few fixed lines joining some of the brighter stars, in two small
// constellations. Coordinates are in the 1200-wide viewBox; y is a fraction
// of the band height so the same shapes sit right at 400 and 800.
const CONSTELLATIONS = [
  {
    color: "#e8ad58",
    points: [
      [180, 0.28],
      [300, 0.42],
      [410, 0.33],
      [520, 0.5],
    ],
  },
  {
    color: "#6ec6ff",
    points: [
      [760, 0.3],
      [870, 0.46],
      [980, 0.36],
    ],
  },
] as const;

const SHOOTERS = [
  { x: 160, y: 0.08, delay: "2s", duration: "11s" },
  { x: 520, y: 0.02, delay: "7.5s", duration: "17s" },
  { x: 60, y: 0.35, delay: "13s", duration: "23s" },
] as const;

export function ConstellationHero({
  height = 800,
  nebula = false,
  shootingStars = false,
  className = "",
}: {
  height?: number;
  /** Warm haze behind the stars; used on the home hero. */
  nebula?: boolean;
  /** Occasional streaks across the sky; used on the home hero. */
  shootingStars?: boolean;
  /** Extra classes for the wrapper (e.g. opacity). */
  className?: string;
}) {
  // useId contains colons, which are not valid inside url(#...).
  const uid = useId().replace(/:/g, "");
  const wrapRef = useRef<HTMLDivElement>(null);
  const stars = starsFor(height);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (!window.matchMedia("(pointer: fine)").matches) return;

    let frame = 0;
    let x = 0;
    let y = 0;

    const apply = () => {
      frame = 0;
      el.style.setProperty("--parallax-x", `${(x * 14).toFixed(2)}px`);
      el.style.setProperty("--parallax-y", `${(y * 10).toFixed(2)}px`);
    };

    const onMove = (event: PointerEvent) => {
      x = (event.clientX / window.innerWidth) * 2 - 1;
      y = (event.clientY / window.innerHeight) * 2 - 1;
      if (frame === 0) frame = requestAnimationFrame(apply);
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onMove);
      if (frame !== 0) cancelAnimationFrame(frame);
    };
  }, []);

  const gradientId = `space-${uid}`;
  const nebulaId = `nebula-${uid}`;
  const shooterGradientId = `shoot-${uid}`;

  return (
    <div
      ref={wrapRef}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}
    >
      <div className="absolute inset-0 [transform:translate3d(var(--parallax-x,0px),var(--parallax-y,0px),0)] motion-reduce:transform-none">
        <svg
          className="absolute h-full w-full"
          viewBox={`0 0 ${WIDTH} ${height}`}
          preserveAspectRatio="none"
        >
          <defs>
            <linearGradient id={gradientId} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#080b12" />
              <stop offset="50%" stopColor="#101722" />
              <stop offset="100%" stopColor="#080b12" />
            </linearGradient>
            {nebula ? (
              <radialGradient id={nebulaId} cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#e8ad58" stopOpacity="0.12" />
                <stop offset="100%" stopColor="#e8ad58" stopOpacity="0" />
              </radialGradient>
            ) : null}
            {shootingStars ? (
              <linearGradient id={shooterGradientId} x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#ffffff" stopOpacity="0" />
                <stop offset="100%" stopColor="#ffffff" stopOpacity="0.9" />
              </linearGradient>
            ) : null}
          </defs>

          <rect width={WIDTH} height={height} fill={`url(#${gradientId})`} />

          {nebula ? (
            <>
              <circle cx="200" cy="200" r="150" fill={`url(#${nebulaId})`} />
              <circle cx="820" cy="330" r="190" fill={`url(#${nebulaId})`} />
              <circle cx="1050" cy="120" r="120" fill={`url(#${nebulaId})`} />
            </>
          ) : null}

          {stars.map((star, i) => (
            <circle
              key={i}
              className="star-dot"
              cx={star.x}
              cy={star.y}
              r={star.r}
              fill={TONES[star.tone]}
              fillOpacity={star.opacity}
              style={{ animationDelay: star.delay, animationDuration: star.duration }}
            />
          ))}

          {CONSTELLATIONS.map((group, i) => {
            const points = group.points
              .map(([x, y]) => `${x},${(y * height).toFixed(1)}`)
              .join(" ");
            return (
              <g key={i}>
                <polyline
                  points={points}
                  fill="none"
                  stroke={group.color}
                  strokeWidth="0.5"
                  opacity="0.28"
                />
                {group.points.map(([x, y], j) => (
                  <circle
                    key={j}
                    cx={x}
                    cy={y * height}
                    r="1.6"
                    fill={group.color}
                    opacity="0.55"
                  />
                ))}
              </g>
            );
          })}

          {shootingStars
            ? SHOOTERS.map((shooter, i) => (
                <line
                  key={i}
                  className="shooting-star"
                  x1={shooter.x}
                  y1={shooter.y * height}
                  x2={shooter.x + 70}
                  y2={shooter.y * height + 34}
                  stroke={`url(#${shooterGradientId})`}
                  strokeWidth="1.4"
                  strokeLinecap="round"
                  style={{ animationDelay: shooter.delay, animationDuration: shooter.duration }}
                />
              ))
            : null}
        </svg>
      </div>
    </div>
  );
}
