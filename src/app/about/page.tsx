import type { Metadata } from "next";
import Link from "next/link";
import { NextStep, PageShell, Rule } from "@/components/page-shell";
import { principles, profile, story, values } from "@/lib/content";

export const metadata: Metadata = {
  title: "About",
  description:
    "Bibash Poudel is a web developer and final-year BIT student at Bhaktapur Multiple Campus, Tribhuvan University. How the degree, the work history and the projects fit together.",
  alternates: { canonical: "/about" },
  openGraph: {
    title: "About Bibash Poudel",
    description:
      "A BIT degree at Bhaktapur Multiple Campus, a year at SmartSites Nepal, and a habit of shipping the coursework.",
    url: "/about",
  },
};

export default function AboutPage() {
  return (
    <PageShell
      eyebrow="About"
      world="about"
      title="I am finishing a BIT, and building for the web while I do it"
      lede="The short version: I am in the last semester of BIT at Bhaktapur Multiple Campus, Tribhuvan University, and I build websites and web apps alongside it — from Bhaktapur, with teams anywhere."
    >
      <section aria-labelledby="story-title" className="mt-10">
        <h2 id="story-title" className="sr-only">
          How I got here
        </h2>
        <div className="max-w-2xl space-y-6">
          {story.map((paragraph) => (
            <p key={paragraph} className="text-lg leading-relaxed text-muted" data-reveal>
              {paragraph}
            </p>
          ))}
        </div>
      </section>

      <Rule />

      <section aria-labelledby="values-title">
        <h2 id="values-title" className="font-display text-3xl sm:text-4xl">
          What I actually believe about this job
        </h2>
        <p className="mt-4 max-w-2xl leading-relaxed text-muted">
          Four things I have been proven right about often enough to keep saying
          them out loud.
        </p>

        <div className="mt-10 grid gap-8 sm:grid-cols-2">
          {values.map((value) => (
            <div key={value.title} data-reveal>
              <h3 className="font-display text-2xl text-star">{value.title}</h3>
              <p className="mt-3 leading-relaxed text-muted">{value.body}</p>
            </div>
          ))}
        </div>
      </section>

      <Rule />

      <section aria-labelledby="principles-title">
        <h2 id="principles-title" className="font-display text-3xl sm:text-4xl">
          How I work, in five lines
        </h2>
        <ol className="mt-8 max-w-2xl space-y-4">
          {principles.map((principle, i) => (
            <li key={principle} className="flex gap-4 leading-relaxed text-muted" data-reveal>
              <span className="font-mono text-[11px] text-accent">
                {String(i + 1).padStart(2, "0")}
              </span>
              <span>{principle}</span>
            </li>
          ))}
        </ol>

        <p className="mt-8 max-w-2xl leading-relaxed text-muted">
          You can see all five of those playing out in{" "}
          <Link
            href="/work"
            className="text-star underline decoration-accent/50 underline-offset-4 hover:decoration-accent"
          >
            the projects I have shipped
          </Link>
          . The route that got me here — degree, jobs, freelance work — is on{" "}
          <Link
            href="/experience"
            className="text-star underline decoration-accent/50 underline-offset-4 hover:decoration-accent"
          >
            the experience page
          </Link>
          , and every paper in the degree is on{" "}
          <Link
            href="/education"
            className="text-star underline decoration-accent/50 underline-offset-4 hover:decoration-accent"
          >
            the education page
          </Link>
          .
        </p>
      </section>

      <section aria-labelledby="facts-title" className="mt-16">
        <h2 id="facts-title" className="font-mono text-[10px] tracking-[0.24em] text-accent uppercase">
          The practical details
        </h2>
        <dl className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {[
            { term: "Based in", detail: profile.location },
            { term: "Studying", detail: "BIT, 8th semester — Bhaktapur Multiple Campus (TU)" },
            { term: "Time zone", detail: `${profile.timezone} — overlaps Europe and Australia` },
            { term: "Working", detail: "Remotely, with teams anywhere" },
            { term: "Right now", detail: profile.status },
          ].map((item) => (
            <div key={item.term}>
              <dt className="font-mono text-[10px] tracking-[0.2em] text-muted uppercase">
                {item.term}
              </dt>
              <dd className="mt-2 text-star">{item.detail}</dd>
            </div>
          ))}
        </dl>
      </section>

      <NextStep
        title="Want the work rather than the words?"
        body="Every project is written up with what the problem was, what I built, and what came out of it."
        href="/work"
        action="See the work"
      />
    </PageShell>
  );
}
