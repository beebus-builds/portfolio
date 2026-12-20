import Link from "next/link";
import { SocialIcons } from "@/components/social-links";
import { profile, projects } from "@/lib/content";

/**
 * A real footer, with the whole site in it. On a multi-page site this is the
 * safety net: whatever page someone lands on from a search result, every other
 * page is one click away, and crawlers get a complete link graph from any URL.
 */

const sections = [
  {
    heading: "Site",
    links: [
      { href: "/", label: "Home" },
      { href: "/about", label: "About" },
      { href: "/work", label: "Work" },
      { href: "/writing", label: "Writing" },
      { href: "/education", label: "Education" },
      { href: "/experience", label: "Experience" },
      { href: "/resume", label: "Resume" },
      { href: "/skills", label: "Skills" },
      { href: "/faq", label: "FAQ" },
      { href: "/contact", label: "Contact" },
    ],
  },
  {
    heading: "Projects",
    links: projects.map((project) => ({
      href: `/work/${project.slug}`,
      label: project.shortTitle,
    })),
  },
];

export function SiteFooter() {
  return (
    <footer // Nearly opaque, with a blur behind it. On the home page the footer sits
      // over the live 3D scene, and at 70% the ship drifted through the text.
      className="relative z-10 mt-24 border-t border-line/60 bg-void/95 px-6 pt-16 pb-28 backdrop-blur-sm sm:px-10 sm:pb-24">
      <div className="on-space mx-auto max-w-6xl">
        <div className="grid gap-12 sm:grid-cols-2 lg:grid-cols-4">
          <div className="lg:col-span-2">
            <p className="font-display text-3xl text-star">{profile.name}</p>
            <p className="mt-3 max-w-sm leading-relaxed text-muted">
              {profile.intro}
            </p>
            <a
              href={`mailto:${profile.email}`}
              className="mt-5 inline-block text-star underline decoration-accent/50 underline-offset-4 hover:decoration-accent"
            >
              {profile.email}
            </a>

            <SocialIcons className="mt-6" includeEmail={false} />
          </div>

          {sections.map((section) => (
            <nav key={section.heading} aria-label={section.heading}>
              <h2 className="font-mono text-[10px] tracking-[0.24em] text-accent uppercase">
                {section.heading}
              </h2>
              <ul className="mt-4 space-y-2.5">
                {section.links.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="text-sm text-muted transition hover:text-star"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>

        <div className="mt-14 flex flex-wrap items-center justify-between gap-4 border-t border-line/60 pt-6 font-mono text-[10px] tracking-[0.2em] text-muted uppercase">
          <span>
            {profile.name} · {profile.location}
          </span>
          <span className="normal-case tracking-normal">
            Sky:{" "}
            <a
              href="https://www.eso.org/public/images/eso0932a/"
              target="_blank"
              rel="noreferrer"
              className="underline underline-offset-4 hover:text-star"
            >
              Milky Way panorama
            </a>{" "}
            by ESO/S. Brunier (CC BY 4.0) · Ship by Quaternius (CC0)
          </span>
          <span>© {new Date().getFullYear()}</span>
        </div>
      </div>
    </footer>
  );
}
