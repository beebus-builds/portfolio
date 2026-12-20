"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { SocialIcons } from "@/components/social-links";
import { SoundToggle } from "@/components/sound-toggle";
import { profile } from "@/lib/content";

/**
 * The site-wide header. It lives in the root layout so every page gets the
 * same navigation — that is most of what turns a set of routes into a site.
 *
 * It is a client component for two reasons: it marks the current section
 * from the pathname, and it owns the mobile menu. Both need the browser.
 */

export const navItems = [
  { href: "/about", label: "About" },
  { href: "/work", label: "Work" },
  { href: "/education", label: "Education" },
  { href: "/experience", label: "Experience" },
  { href: "/writing", label: "Writing" },
  { href: "/resume", label: "Resume" },
  { href: "/skills", label: "Skills" },
  { href: "/faq", label: "FAQ" },
  { href: "/chat", label: "Chat" },
  { href: "/contact", label: "Contact" },
];

/**
 * The header has room for four links before it collides with the name and the
 * contact button. Education earns one of them; the rest live in the mobile
 * menu and the footer, which between them list every page.
 */
const primaryNavItems = [
  { href: "/about", label: "About" },
  { href: "/work", label: "Work" },
  { href: "/education", label: "Education" },
  { href: "/experience", label: "Experience" },
];

export function SiteHeader() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  // Close the menu on navigation, otherwise it hangs over the new page.
  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  // A menu that covers the screen should not leave the page scrolling behind it.
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  const isCurrent = (href: string) =>
    pathname === href || pathname.startsWith(`${href}/`);

  return (
    <header className="fixed inset-x-0 top-0 z-40 bg-gradient-to-b from-void via-void/85 to-transparent pb-10">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-6 py-4 sm:gap-6 sm:px-10">
        <Link
          href="/"
          aria-label={`${profile.name} home`}
          className="on-space inline-flex shrink-0 items-center gap-3 font-mono text-[11px] tracking-[0.12em] text-star uppercase"
        >
          <Image
            src="/icon.jpg"
            alt=""
            width={36}
            height={36}
            className="size-9 rounded-full border border-line object-cover object-[center_40%]"
          />
          <span>{profile.name}</span>
        </Link>

        <nav aria-label="Main" className="hidden items-center gap-7 md:flex">
          {primaryNavItems.map((item) => {
            const current = isCurrent(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={current ? "page" : undefined}
                className={`nav-link on-space font-mono text-[11px] tracking-[0.2em] uppercase hover:text-star ${
                  current ? "is-active text-star" : "text-muted"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-3">
          <SoundToggle />
          <Link
            href="/contact"
            className="on-space hidden shrink-0 rounded border border-accent/50 px-4 py-2 font-mono text-[10px] tracking-[0.12em] text-accent uppercase transition hover:bg-accent hover:text-void sm:inline-block"
          >
            Say hello
          </Link>

          <button
            type="button"
            onClick={() => setOpen((value) => !value)}
            aria-expanded={open}
            aria-controls="mobile-menu"
            className="on-space rounded-full border border-line px-4 py-1.5 font-mono text-[10px] tracking-[0.2em] text-star uppercase md:hidden"
          >
            {open ? "Close" : "Menu"}
          </button>
        </div>
      </div>

      {open ? (
        <div
          id="mobile-menu"
          // Fully opaque on purpose. A translucent overlay let the page show
          // through behind the links, which made both unreadable.
          className="fixed inset-0 top-0 z-50 flex flex-col bg-void px-6 pt-24 pb-10 md:hidden"
        >
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="absolute top-5 right-6 rounded-full border border-line px-4 py-1.5 font-mono text-[10px] tracking-[0.2em] text-star uppercase"
          >
            Close
          </button>

          <nav aria-label="Main" className="flex flex-col gap-1">
            <Link
              href="/"
              className={`border-b border-line/60 py-4 font-display text-3xl ${
                pathname === "/" ? "text-accent" : "text-star"
              }`}
            >
              Home
            </Link>
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                aria-current={isCurrent(item.href) ? "page" : undefined}
                className={`border-b border-line/60 py-4 font-display text-3xl ${
                  isCurrent(item.href) ? "text-accent" : "text-star"
                }`}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="mt-auto pt-8">
            <SocialIcons includeEmail={false} />
            <a
              href={`mailto:${profile.email}`}
              className="mt-5 block font-mono text-[11px] tracking-[0.2em] text-muted uppercase"
            >
              {profile.email}
            </a>
          </div>
        </div>
      ) : null}
    </header>
  );
}
