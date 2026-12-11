import type { Metadata } from "next";
import Link from "next/link";
import { PageShell } from "@/components/page-shell";
import { NextStep } from "@/components/page-shell";
import { ReadingTerminal } from "@/components/reading-terminal";

export const metadata: Metadata = {
  title: "Reading",
  description:
    "A collection of articles, notes, and learning resources I've written over the years. Each piece is a conversation about technology, software, and the craft of building things for the web.",
  alternates: { canonical: "/reading" },
  openGraph: {
    title: "Reading — Bibash Poudel",
    description:
      "Articles, notes, and learning resources about web development, software architecture, and technology culture.",
    url: "/reading",
  },
};

const writings = [
  {
    title: "Counting Encrypted Votes Without Reading Ballots",
    slug: "counting-encrypted-votes",
    date: "2025",
    tag: "cryptography",
    excerpt:
      "How zero-knowledge proofs let us verify vote counts without seeing individual ballots — and why this matters for democratic elections.",
  },
  {
    title: "Nearest Pharmacy on a Slow Connection",
    slug: "pharmacy-on-slow-connection",
    date: "2024",
    tag: "performance",
    excerpt:
      "Building a pharmacy locator that works on 2G networks, offline first, with progressive enhancement for users with limited connectivity.",
  },
  {
    title: "A Website in One Sitting",
    slug: "website-in-one-sitting",
    date: "2024",
    tag: "productivity",
    excerpt:
      "How I built a complete portfolio website from scratch in under 8 hours, using modern tooling to maximize creative flow.",
  },
  {
    title: "Himalayan Plugin: Architecture for Distributed Teams",
    slug: "himalayan-plugin",
    date: "2025",
    tag: "architecture",
    excerpt:
      "Designing a plugin system that scales across distributed teams, enabling shared components while maintaining team autonomy.",
  },
];

export default function ReadingPage() {
  return (
    <PageShell
      eyebrow="Reading"
      world="skills"
      title="Things I've written down"
      lede="A collection of articles, technical notes, and learning resources. Each piece started as a question I had, and ended as a story worth telling."
    >
      {/* Terminal-style interactive section */}
      <section className="mt-16" data-reveal>
        <div className="bg-deep/40 border border-line/50 rounded-xl p-6">
          <h3 className="font-mono text-[11px] text-accent mb-4">
            &lt;terminal&gt;
          </h3>
          <ReadingTerminal />
        </div>
      </section>

      {/* Writing list */}
      <section className="mt-16" aria-labelledby="writings-title">
        <h2 id="writings-title" className="font-display text-3xl sm:text-4xl mb-8">
          Writings
        </h2>
        <ol className="space-y-8">
          {writings.map((writing, i) => (
            <li key={writing.slug} className="group" data-reveal>
              <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                <span className="font-mono text-[11px] text-accent">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <div>
                  <Link
                    href={`/writing/${writing.slug}`}
                    className="font-display text-2xl text-star transition hover:text-accent"
                  >
                    {writing.title}
                  </Link>
                  <div className="mt-2 flex items-center gap-3 text-sm">
                    <span className="font-mono text-[10px] tracking-[0.16em] text-muted uppercase">
                      {writing.date}
                    </span>
                    <span className="text-line">·</span>
                    <span className="font-mono text-[10px] tracking-[0.16em] text-muted uppercase">
                      {writing.tag}
                    </span>
                  </div>
                  <p className="mt-2 max-w-2xl text-lg leading-relaxed text-muted">
                    {writing.excerpt}
                  </p>
                </div>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <NextStep
        title="Not finding what you're looking for?"
        body="Drop me a note — I'm always interested in exploring new topics for writing. Or browse the full project archive below."
        href="/contact"
        action="Get in touch"
      />
    </PageShell>
  );
}