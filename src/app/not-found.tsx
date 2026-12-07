import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Page not found",
  // A 404 is not a page anyone should arrive at from a search result.
  robots: { index: false, follow: true },
};

const destinations = [
  { href: "/", label: "Home", note: "Start from the beginning" },
  { href: "/work", label: "Work", note: "Six projects, written up" },
  { href: "/about", label: "About", note: "Who I am and how I work" },
  { href: "/contact", label: "Contact", note: "Ask me directly" },
];

export default function NotFound() {
  return (
    <main
      id="main"
      className="relative z-10 mx-auto flex min-h-dvh max-w-3xl flex-col justify-center px-6 py-32 sm:px-10"
    >
      <p className="font-mono text-[11px] tracking-[0.25em] text-accent uppercase">404</p>

      <h1 className="glow-text mt-5 font-display text-[clamp(2.4rem,9vw,4rem)] leading-[0.95]">
        There is nothing at this address
      </h1>

      <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted">
        The page you were after has either moved or never existed. Here is
        everywhere else on the site.
      </p>

      <ul className="mt-12 border-t border-line/70">
        {destinations.map((item) => (
          <li key={item.href}>
            <Link
              href={item.href}
              className="group flex items-baseline gap-5 border-b border-line/70 py-5"
            >
              <span className="w-28 shrink-0 font-mono text-[10px] tracking-[0.22em] text-accent uppercase">
                {item.label}
              </span>
              <span className="flex-1 text-star group-hover:underline">{item.note}</span>
              <span
                aria-hidden="true"
                className="font-mono text-accent transition-transform group-hover:translate-x-1.5"
              >
                →
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </main>
  );
}
