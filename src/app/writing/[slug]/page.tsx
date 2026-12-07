import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { NextStep, PageShell } from "@/components/page-shell";
import { StructuredData } from "@/components/structured-data";
import { ArticleBody } from "@/components/writing/prose";
import { absolute } from "@/lib/site";
import {
  formatPostDate,
  postBySlug,
  posts,
  projectFor,
  relatedPosts,
} from "@/lib/writing";

interface Params {
  params: Promise<{ slug: string }>;
}

/** Every note is a static page; there is no reason to render one on demand. */
export function generateStaticParams() {
  return posts.map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const post = postBySlug(slug);
  if (!post) return {};

  return {
    title: post.title,
    description: post.lede,
    alternates: { canonical: `/writing/${post.slug}` },
    keywords: post.tags,
    openGraph: {
      type: "article",
      title: post.title,
      description: post.lede,
      url: `/writing/${post.slug}`,
      publishedTime: post.publishedAt,
      modifiedTime: post.updatedAt ?? post.publishedAt,
      authors: ["Bibash Poudel"],
      tags: post.tags,
      images: [{ url: post.image, width: 1200, height: 630, alt: post.imageAlt }],
    },
    twitter: {
      card: "summary_large_image",
      title: post.title,
      description: post.lede,
      images: [post.image],
    },
  };
}

export default async function WritingPostPage({ params }: Params) {
  const { slug } = await params;
  const post = postBySlug(slug);
  if (!post) notFound();

  const project = projectFor(post);
  const related = relatedPosts(post);
  const canonical = absolute(`/writing/${post.slug}`);

  /**
   * One BlogPosting per note, tied to the same Person node as the rest of the
   * site and to the CreativeWork of the project it came out of. The exact
   * publication timestamp is in both the visible metadata and the markup.
   */
  const json = JSON.stringify({
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    "@id": `${canonical}#article`,
    mainEntityOfPage: canonical,
    headline: post.title,
    description: post.lede,
    url: canonical,
    image: absolute(post.image),
    datePublished: post.publishedAt,
    dateModified: post.updatedAt ?? post.publishedAt,
    author: { "@id": absolute("/#person") },
    publisher: { "@id": absolute("/#person") },
    isPartOf: { "@id": absolute("/#website") },
    about: { "@id": `${absolute(`/work/${post.projectSlug}`)}#project` },
    articleSection: post.category,
    keywords: post.tags.join(", "),
    inLanguage: "en",
  }).replace(/</g, "\\u003c");

  return (
    <>
      <StructuredData />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />

      <PageShell
        eyebrow={post.category}
        world="project"
        title={post.title}
        lede={post.lede}
        crumbs={[{ href: "/writing", label: "Writing" }]}
      >
        <article>
          <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-2 font-mono text-[10px] tracking-[0.18em] text-accent uppercase">
            <time dateTime={post.publishedAt}>{formatPostDate(post.publishedAt)}</time>
            {post.updatedAt ? (
              <>
                <span aria-hidden="true" className="text-line">/</span>
                <span className="text-muted">
                  updated {formatPostDate(post.updatedAt)}
                </span>
              </>
            ) : null}
            <span aria-hidden="true" className="text-line">/</span>
            <span className="text-muted">{post.readingMinutes} min read</span>
          </div>

          <div className="mt-5 flex flex-wrap gap-2">
            {post.tags.map((tag) => (
              <span
                key={tag}
                className="rounded-full border border-line px-3 py-1 font-mono text-[10px] text-muted"
              >
                {tag}
              </span>
            ))}
          </div>

          <figure className="mt-10 max-w-3xl">
            <Image
              src={post.image}
              alt={post.imageAlt}
              width={1200}
              height={630}
              unoptimized
              priority
              sizes="(max-width: 768px) 100vw, 720px"
              className="h-auto w-full rounded-xl border border-line/70 bg-deep"
            />
          </figure>

          <ArticleBody blocks={post.blocks} />
        </article>

        {project ? (
          <section className="mt-16 rounded-2xl border border-line/70 bg-deep/40 p-7 sm:p-9">
            <p className="font-mono text-[10px] tracking-[0.24em] text-accent uppercase">
              Built as part of
            </p>
            <h2 className="mt-3 font-display text-2xl text-star">{project.title}</h2>
            <p className="mt-3 max-w-2xl leading-relaxed text-muted">
              {project.summary}
            </p>
            <Link
              href={`/work/${project.slug}`}
              className="group mt-6 inline-flex items-center gap-3 font-mono text-[11px] tracking-[0.2em] text-accent uppercase"
            >
              See the project
              <span aria-hidden="true" className="leader w-12 transition-all group-hover:w-20" />
            </Link>
          </section>
        ) : null}

        {related.length ? (
          <section className="mt-16">
            <h2 className="font-mono text-[10px] tracking-[0.24em] text-accent uppercase">
              Keep reading
            </h2>
            <div className="mt-6 grid gap-6 sm:grid-cols-2">
              {related.map((item) => (
                <Link
                  key={item.slug}
                  href={`/writing/${item.slug}`}
                  className="group overflow-hidden rounded-xl border border-line/70 bg-deep/40 transition hover:border-accent/50"
                >
                  <Image
                    src={item.image}
                    alt={item.imageAlt}
                    width={1200}
                    height={630}
                    unoptimized
                    sizes="(max-width: 640px) 100vw, 360px"
                    className="h-auto w-full border-b border-line/70 bg-void"
                  />
                  <div className="p-5">
                    <p className="font-mono text-[10px] tracking-[0.18em] text-accent uppercase">
                      {item.category} · {item.readingMinutes} min
                    </p>
                    <p className="mt-3 font-display text-lg leading-snug text-star transition group-hover:text-accent">
                      {item.title}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        ) : null}

        <NextStep
          title="Have a problem like this one?"
          body={`If you are working through something similar — ${post.tags.slice(0, 2).join(" or ")} — I would like to hear the constraints and tell you honestly whether I can help.`}
          href="/contact"
          action="Tell me what you are building"
        />
      </PageShell>
    </>
  );
}
