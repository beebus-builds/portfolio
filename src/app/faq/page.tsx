import type { Metadata } from "next";
import Link from "next/link";
import { NextStep, PageShell } from "@/components/page-shell";
import { faqs } from "@/lib/content";
import { absolute } from "@/lib/site";

export const metadata: Metadata = {
  title: "FAQ",
  description:
    "Straight answers about Bibash Poudel — who he is, what he builds, which technologies he uses, where he is based, and whether he is available for work.",
  alternates: { canonical: "/faq" },
  openGraph: {
    title: "Questions about Bibash Poudel",
    description:
      "Who he is, what he builds, what he builds it with, and whether he's free to take something on.",
    url: "/faq",
  },
};

/**
 * The FAQ lives on its own page now, and the FAQPage markup moved with it.
 * That is the correct home for it: the structured data and the visible
 * answers it describes are on the same URL, which is what search engines
 * require and what stops the markup drifting out of sync with the page.
 */
function FaqData() {
  const json = JSON.stringify({
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "@id": `${absolute("/faq")}#faq`,
    url: absolute("/faq"),
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: { "@type": "Answer", text: faq.answer },
    })),
  }).replace(/</g, "\\u003c");

  return (
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />
  );
}

export default function FaqPage() {
  return (
    <>
      <FaqData />

      <PageShell
        eyebrow="FAQ"
        world="faq"
        title="Questions people actually ask"
        lede="Short, direct answers — no sales language. If what you need isn't here, email me and ask."
      >
        <div className="mt-14 max-w-3xl">
          {faqs.map((faq, i) => (
            <section key={faq.question} data-reveal>
              {i > 0 ? (
                <span aria-hidden="true" className="my-9 block h-px w-full bg-line/70" />
              ) : null}
              <h2 className="font-display text-2xl leading-snug sm:text-3xl">
                {faq.question}
              </h2>
              <p className="mt-4 text-lg leading-relaxed text-muted">{faq.answer}</p>
            </section>
          ))}
        </div>

        <p className="mt-14 max-w-2xl leading-relaxed text-muted">
          There is a longer version of most of these on{" "}
          <Link
            href="/about"
            className="text-star underline decoration-accent/50 underline-offset-4 hover:decoration-accent"
          >
            the about page
          </Link>
          , and the proof is in{" "}
          <Link
            href="/work"
            className="text-star underline decoration-accent/50 underline-offset-4 hover:decoration-accent"
          >
            the work
          </Link>
          .
        </p>

        <NextStep
          title="Still have a question?"
          body="Ask it directly. I would rather answer one specific question by email than write ten more paragraphs here."
          href="/contact"
          action="Ask me"
        />
      </PageShell>
    </>
  );
}
