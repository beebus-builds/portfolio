import type { Metadata } from "next";
import Link from "next/link";
import { NextStep, PageShell, Rule } from "@/components/page-shell";
import { principles, profile, story, values } from "@/lib/content";

export const metadata: Metadata = {
  title: "About",
  description:
    "Bibash Poudel is a full-stack developer in Sindhuli, Nepal. How he started with a broken WordPress site in 2020 and ended up building encrypted voting platforms.",
  alternates: { canonical: "/about" },
  openGraph: {
    title: "About Bibash Poudel",
    description:
      "How a broken WordPress site in the hills of Sindhuli turned into a career building web applications.",
    url: "/about",
  },
};

export default function AboutPage() {
  return (
    <PageShell
      eyebrow="About"
      world="about"
      title="I build things for the web, and I started by breaking them"
      lede="The short version: I am a full-stack developer in Sindhuli, Nepal. I build the part you click and the part that keeps it running, and I have been doing it since 2020."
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
          , and the route that got me here is on{" "}
          <Link
            href="/experience"
            className="text-star underline decoration-accent/50 underline-offset-4 hover:decoration-accent"
          >
            the experience page
          </Link>
          .
        </p>
      </section>

      <section aria-labelledby="facts-title" className="mt-16">
        <h2 id="facts-title" className="font-mono text-[10px] tracking-[0.24em] text-accent uppercase">
          The practical details
        </h2>
        <dl className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { term: "Based in", detail: profile.location },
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
        body="Six projects, each written up with what the problem was, what I built, and what came out of it."
        href="/work"
        action="See the work"
      />
    </PageShell>
  );
}
