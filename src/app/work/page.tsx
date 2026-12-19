import type { Metadata } from "next";
import Link from "next/link";
import { NextStep, PageShell } from "@/components/page-shell";
import { projects } from "@/lib/content";

export const metadata: Metadata = {
  title: "Work",
  description:
    "Projects by Bibash Poudel: an encrypted university voting platform, a pharmacy finder for low-bandwidth users, transport tracking, a trilingual newsroom, portfolio tooling for teachers, and custom WordPress work.",
  alternates: { canonical: "/work" },
  openGraph: {
    title: "Work by Bibash Poudel",
    description:
      "Real systems with real users, each written up properly: the problem, the approach and what actually came out of it.",
    url: "/work",
  },
};

export default function WorkPage() {
  return (
    <PageShell
      eyebrow="Work"
      world="work"
      title="Things I built, and what each one taught me"
      lede="These are real systems with real users, not practice projects. Each has its own page explaining what the problem was, how I approached it, and what actually came out of it."
    >
      <ol className="mt-12 space-y-0">
        {projects.map((project, i) => (
          <li key={project.slug} data-reveal>
            {i > 0 ? (
              <span aria-hidden="true" className="my-10 block h-px w-full bg-line/70" />
            ) : null}

            <article className="group grid gap-x-5 gap-y-4 sm:grid-cols-[3rem_1fr]">
              <span className="font-mono text-[11px] text-accent sm:pt-2.5">
                {String(i + 1).padStart(2, "0")}
              </span>

              <div>
                <h2 className="font-display text-2xl leading-tight sm:text-4xl">
                  <Link
                    href={`/work/${project.slug}`}
                    className="transition hover:text-accent"
                  >
                    {project.title}
                  </Link>
                </h2>

                <p className="mt-2.5 font-mono text-[10px] tracking-[0.18em] text-accent uppercase">
                  {project.tag} · {project.year}
                </p>

                <p className="mt-4 max-w-2xl text-lg leading-relaxed text-muted">
                  {project.summary}
                </p>

                <p className="mt-4 font-mono text-[10px] tracking-[0.14em] text-muted uppercase">
                  {project.tech.join(" · ")}
                </p>

                <div className="mt-5 flex flex-wrap items-center gap-6">
                  <Link
                    href={`/work/${project.slug}`}
                    className="inline-flex items-center gap-3 font-mono text-[11px] tracking-[0.2em] text-accent uppercase"
                  >
                    Read about {project.shortTitle}
                    <span
                      aria-hidden="true"
                      className="leader w-10 transition-all group-hover:w-16"
                    />
                  </Link>

                  {project.url ? (
                    <a
                      href={project.url}
                      target="_blank"
                      rel="noreferrer"
                      className="font-mono text-[11px] tracking-[0.2em] text-muted uppercase underline-offset-8 hover:text-star hover:underline"
                    >
                      Visit the live site
                    </a>
                  ) : null}
                </div>
              </div>
            </article>
          </li>
        ))}
      </ol>

      <NextStep
        title="Curious how I'd approach yours?"
        body="Tell me what you're building and where it hurts. I read every email and usually reply within a day."
        href="/contact"
        action="Get in touch"
      />
    </PageShell>
  );
}
