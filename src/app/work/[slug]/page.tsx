import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PageShell } from "@/components/page-shell";
import { profile, projectBySlug, projects } from "@/lib/content";
import { absolute } from "@/lib/site";

interface Params {
  params: Promise<{ slug: string }>;
}

/** Six known projects, so every project page is built once at deploy time. */
export function generateStaticParams() {
  return projects.map((project) => ({ slug: project.slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const project = projectBySlug(slug);
  if (!project) return {};

  return {
    // The short name, because the layout's title template already appends
    // "— Bibash Poudel" and two em-dashes in one tab title reads badly.
    title: project.shortTitle,
    description: project.summary,
    alternates: { canonical: `/work/${project.slug}` },
    openGraph: {
      type: "article",
      title: `${project.title} — a project by ${profile.name}`,
      description: project.summary,
      url: `/work/${project.slug}`,
    },
  };
}

export default async function ProjectPage({ params }: Params) {
  const { slug } = await params;
  const project = projectBySlug(slug);
  if (!project) notFound();

  const index = projects.findIndex((entry) => entry.slug === project.slug);
  const next = projects[(index + 1) % projects.length]!;

  /**
   * One CreativeWork per project, linked back to the person who made it. This
   * is the payoff for giving each project its own URL: the project becomes a
   * thing search engines can hold on its own, not a paragraph inside a page.
   */
  const json = JSON.stringify({
    "@context": "https://schema.org",
    "@type": "CreativeWork",
    "@id": `${absolute(`/work/${project.slug}`)}#project`,
    name: project.title,
    headline: project.title,
    description: project.summary,
    url: absolute(`/work/${project.slug}`),
    dateCreated: project.year,
    keywords: project.tech.join(", "),
    creator: { "@id": `${absolute("/")}#person` },
    author: { "@id": `${absolute("/")}#person` },
    ...(project.url ? { sameAs: [project.url] } : {}),
  }).replace(/</g, "\u003c");

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />

      <PageShell
        eyebrow={project.shortTitle}
        world="project"
        crumbs={[{ href: "/work", label: "Work" }]}
        title={project.title}
        lede={project.summary}
      >
        <dl className="mt-10 grid gap-6 border-y border-line/70 py-8 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { term: "Year", detail: project.year },
            { term: "Type", detail: project.tag },
            { term: "My role", detail: project.role },
            { term: "Built with", detail: project.tech.join(", ") },
          ].map((item) => (
            <div key={item.term}>
              <dt className="font-mono text-[10px] tracking-[0.2em] text-muted uppercase">
                {item.term}
              </dt>
              <dd className="mt-2 text-sm leading-relaxed text-star">{item.detail}</dd>
            </div>
          ))}
        </dl>

        <div className="mt-14 grid gap-14 lg:grid-cols-[minmax(0,1fr)_16rem] lg:gap-20">
          <div className="max-w-2xl space-y-14">
            <section aria-labelledby="problem-title" data-reveal>
              <h2 id="problem-title" className="font-display text-3xl sm:text-4xl">
                The problem
              </h2>
              <p className="mt-5 text-lg leading-relaxed text-muted">{project.problem}</p>
            </section>

            <section aria-labelledby="approach-title" data-reveal>
              <h2 id="approach-title" className="font-display text-3xl sm:text-4xl">
                What I did
              </h2>
              <ol className="mt-6 space-y-5">
                {project.approach.map((step, i) => (
                  <li key={step} className="flex gap-4 leading-relaxed text-muted">
                    <span className="shrink-0 font-mono text-[11px] text-accent">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <span>{step}</span>
                  </li>
                ))}
              </ol>
            </section>

            <section aria-labelledby="outcome-title" data-reveal>
              <h2 id="outcome-title" className="font-display text-3xl sm:text-4xl">
                Where it landed
              </h2>
              <p className="mt-5 text-lg leading-relaxed text-muted">{project.outcome}</p>

              {project.url ? (
                <a
                  href={project.url}
                  target="_blank"
                  rel="noreferrer"
                  className="group mt-7 inline-flex items-center gap-3 font-mono text-[11px] tracking-[0.2em] text-accent uppercase"
                >
                  Visit {project.shortTitle}
                  <span
                    aria-hidden="true"
                    className="leader w-12 transition-all group-hover:w-20"
                  />
                </a>
              ) : null}
            </section>
          </div>

          <aside aria-labelledby="highlights-title" className="lg:sticky lg:top-32 lg:self-start">
            <h2
              id="highlights-title"
              className="font-mono text-[10px] tracking-[0.24em] text-accent uppercase"
            >
              In short
            </h2>
            <ul className="mt-5 space-y-4">
              {project.highlights.map((point) => (
                <li key={point} className="flex gap-3 text-sm leading-relaxed text-muted">
                  <span aria-hidden="true" className="text-accent">
                    —
                  </span>
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </aside>
        </div>

        <nav
          aria-label="More projects"
          className="mt-20 flex flex-col gap-6 border-t border-line/70 pt-8 sm:flex-row sm:items-end sm:justify-between"
        >
          <Link
            href="/work"
            className="font-mono text-[11px] tracking-[0.2em] text-muted uppercase hover:text-star"
          >
            ← All projects
          </Link>

          <Link href={`/work/${next.slug}`} className="group sm:text-right">
            <span className="font-mono text-[10px] tracking-[0.2em] text-muted uppercase">
              Next project
            </span>
            <span className="mt-2 block font-display text-2xl text-star transition group-hover:text-accent sm:text-3xl">
              {next.title}
            </span>
          </Link>
        </nav>
      </PageShell>
    </>
  );
}
