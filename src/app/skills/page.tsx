import type { Metadata } from "next";
import Link from "next/link";
import { NextStep, PageShell } from "@/components/page-shell";
import { skillGroups, techStack } from "@/lib/content";

export const metadata: Metadata = {
  title: "Skills",
  description:
    "What Bibash Poudel works with: data structures and algorithms, computer networks and network system administration from his BIT, plus Next.js, React, TypeScript, PostgreSQL, PHP and WordPress.",
  alternates: { canonical: "/skills" },
  openGraph: {
    title: "Skills — Bibash Poudel",
    description:
      "The tools I work with and, more usefully, what I actually use each one for.",
    url: "/skills",
  },
};

export default function SkillsPage() {
  return (
    <PageShell
      eyebrow="Skills"
      world="skills"
      title="What I work with, and what I use it for"
      lede="A list of technologies tells you very little on its own, so this one says what each group is actually for. The course codes point at the BIT paper each foundation came from."
    >
      <div className="mt-14 grid gap-14 sm:grid-cols-2 sm:gap-x-16">
        {skillGroups.map((group) => (
          <section key={group.name} aria-labelledby={`${group.name}-title`} data-reveal>
            <h2
              id={`${group.name}-title`}
              className="font-display text-2xl text-star sm:text-3xl"
            >
              {group.name}
            </h2>

            <p className="mt-3 leading-relaxed text-muted">{group.summary}</p>

            <dl className="mt-6 space-y-4">
              {group.skills.map((skill) => (
                <div key={skill.name}>
                  <dt className="text-star">{skill.name}</dt>
                  <dd className="mt-1 font-mono text-[11px] tracking-[0.08em] text-muted">
                    {skill.detail}
                  </dd>
                </div>
              ))}
            </dl>
          </section>
        ))}
      </div>

      <section aria-labelledby="stack-title" className="mt-20 border-t border-line/70 pt-10">
        <h2
          id="stack-title"
          className="font-mono text-[10px] tracking-[0.24em] text-accent uppercase"
        >
          The short version
        </h2>
        <ul className="mt-6 flex flex-wrap gap-x-3 gap-y-3">
          {techStack.map((tech) => (
            <li
              key={tech}
              className="rounded-full border border-line/80 px-4 py-1.5 font-mono text-[11px] tracking-[0.1em] text-muted"
            >
              {tech}
            </li>
          ))}
        </ul>

        <p className="mt-8 max-w-2xl leading-relaxed text-muted">
          If you want to see these used rather than listed, the projects I have
          shipped are the best place to start.{" "}
          <Link
            href="/work"
            className="text-star underline decoration-accent/50 underline-offset-4 hover:decoration-accent"
          >
            the projects I have shipped
          </Link>
          . The papers behind the first group are listed semester by semester on{" "}
          <Link
            href="/education"
            className="text-star underline decoration-accent/50 underline-offset-4 hover:decoration-accent"
          >
            the education page
          </Link>
          .
        </p>
      </section>

      <NextStep
        title="Need something on this list built?"
        body="Tell me roughly what you have in mind. If it's not something I should be doing, I'll say that too."
        href="/contact"
        action="Send me a note"
      />
    </PageShell>
  );
}
