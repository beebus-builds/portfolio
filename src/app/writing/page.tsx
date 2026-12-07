import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { NextStep, PageShell } from "@/components/page-shell";
import { StructuredData } from "@/components/structured-data";
import { formatPostDate, posts } from "@/lib/writing";

export const metadata: Metadata = {
  title: "Writing",
  description:
    "Field notes from Bibash Poudel on encrypted voting, slow connections, automation and WordPress tooling — the problems behind the projects.",
  alternates: { canonical: "/writing" },
  openGraph: {
    title: "Field notes — Bibash Poudel",
    description:
      "The problems behind the projects: encryption, slow mobile connections, automation and repeatable tooling.",
    url: "/writing",
  },
};

export default function WritingPage() {
  return (
    <>
      <StructuredData />
      <PageShell
        eyebrow="Writing"
        world="project"
        title="Field notes from the work"
        lede="These are the problems behind the projects — written for the person who has the same one and is looking for someone who has solved it before."
      >
      <p className="mt-2 max-w-2xl leading-relaxed text-muted">
        I write about the decisions that were hard to make, not the ones that
        looked good in a screenshot. Every note links back to the work it came
        from, and to the <Link href="/work" className="text-star underline decoration-accent/50 underline-offset-4 hover:decoration-accent">projects</Link> it belongs to.
      </p>

      <div className="mt-14 grid gap-8 lg:grid-cols-2">
        {posts.map((post, index) => (
          <article
            key={post.slug}
            className="group overflow-hidden rounded-2xl border border-line/70 bg-deep/40 transition hover:border-accent/50"
            data-reveal
          >
            <Link href={`/writing/${post.slug}`} className="block">
              <Image
                src={post.image}
                alt={post.imageAlt}
                width={1200}
                height={630}
                unoptimized
                priority={index === 0}
                sizes="(max-width: 1024px) 100vw, 560px"
                className="h-auto w-full border-b border-line/70 bg-void"
              />
              <div className="p-6 sm:p-7">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-2 font-mono text-[10px] tracking-[0.18em] text-accent uppercase">
                  <span>{post.category}</span>
                  <span aria-hidden="true" className="text-line">/</span>
                  <time dateTime={post.publishedAt}>
                    {formatPostDate(post.publishedAt)}
                  </time>
                  <span aria-hidden="true" className="text-line">/</span>
                  <span className="text-muted">{post.readingMinutes} min read</span>
                </div>

                <h2 className="mt-4 font-display text-2xl leading-snug text-star transition group-hover:text-accent sm:text-[1.7rem]">
                  {post.title}
                </h2>
                <p className="mt-3 leading-relaxed text-muted">{post.lede}</p>

                <div className="mt-5 flex flex-wrap gap-2">
                  {post.tags.slice(0, 3).map((tag) => (
                    <span
                      key={tag}
                      className="rounded-full border border-line px-3 py-1 font-mono text-[10px] text-muted"
                    >
                      {tag}
                    </span>
                  ))}
                </div>

                <span className="mt-6 inline-flex items-center gap-3 font-mono text-[11px] tracking-[0.2em] text-accent uppercase">
                  Read the note
                  <span aria-hidden="true" className="leader w-10 transition-all group-hover:w-16" />
                </span>
              </div>
            </Link>
          </article>
        ))}
      </div>

      <NextStep
        title="Have a problem like one of these?"
        body="These notes come out of real projects. Tell me what you are building and where it hurts, and I will tell you honestly whether I can help."
        href="/contact"
        action="Tell me what you are building"
      />
      </PageShell>
    </>
  );
}
