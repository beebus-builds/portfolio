import type { Metadata } from "next";
import Link from "next/link";
import { NextStep, PageShell } from "@/components/page-shell";
import { experience } from "@/lib/content";

export const metadata: Metadata = {
  title: "Experience",
  description:
    "Bibash Poudel's path from marketing laptops, desktops and mobile phones in 2022 to mid-level web development at SmartSites Nepal in 2025–2026, alongside a BIT at Bhaktapur Multiple Campus.",
  alternates: { canonical: "/experience" },
  openGraph: {
    title: "Experience — Bibash Poudel",
    description:
      "Two years in digital product marketing, a year as a mid-level web developer at SmartSites Nepal, and a BIT in progress.",
    url: "/experience",
  },
};

export default function ExperiencePage() {
  return (
    <PageShell
      eyebrow="Experience"
      world="experience"
      title="A degree, two years in marketing, and a year in a dev team"
      lede="Four years, four stages, and no part of it planned in advance. Here is what I was doing and what I was learning at each point."
    >
      <ol className="mt-12 border-l border-line pl-7 sm:pl-9">
        {experience.map((role) => (
          <li key={role.company} className="relative pb-14 last:pb-0" data-reveal>
            <span
              aria-hidden="true"
              className="absolute top-2.5 -left-[33px] h-2.5 w-2.5 rounded-full bg-accent shadow-[0_0_14px_var(--color-accent)] sm:-left-[41px]"
            />

            <p className="font-mono text-[10px] tracking-[0.2em] text-accent uppercase">
              {role.period}
            </p>

            <h2 className="mt-3 font-display text-3xl sm:text-4xl">{role.company}</h2>

            <p className="mt-2 text-sm text-muted">
              {role.role} · {role.location}
            </p>

            <p className="mt-5 max-w-2xl text-lg leading-relaxed text-muted">
              {role.summary}
            </p>

            <ul className="mt-5 max-w-2xl space-y-3">
              {role.points.map((point) => (
                <li key={point} className="flex gap-3 leading-relaxed text-muted">
                  <span aria-hidden="true" className="text-accent">
                    —
                  </span>
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ol>

      <p className="mt-14 max-w-2xl leading-relaxed text-muted">
        The projects that came out of all this are written up on{" "}
        <Link
          href="/work"
          className="text-star underline decoration-accent/50 underline-offset-4 hover:decoration-accent"
        >
          the work page
        </Link>
        , the degree behind it is laid out paper by paper on{" "}
        <Link
          href="/education"
          className="text-star underline decoration-accent/50 underline-offset-4 hover:decoration-accent"
        >
          the education page
        </Link>
        , and the tools I reach for are listed under{" "}
        <Link
          href="/skills"
          className="text-star underline decoration-accent/50 underline-offset-4 hover:decoration-accent"
        >
          skills
        </Link>
        .
      </p>

      <NextStep
        title="Looking for someone to join a team?"
        body="I'm finishing the last semester of BIT, so I'm open to junior and mid-level roles and freelance work — remotely from Nepal with teams anywhere."
        href="/contact"
        action="Start a conversation"
      />
    </PageShell>
  );
}
