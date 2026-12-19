import type { Metadata } from "next";
import { PageShell } from "@/components/page-shell";
import { QuickConnect } from "@/components/quick-connect";
import { SocialList } from "@/components/social-links";
import { ContactForm } from "@/components/contact-form";
import { profile } from "@/lib/content";

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Get in touch with Bibash Poudel, a web developer and final-year BIT student in Bhaktapur, Nepal. Email poudelbibash044@gmail.com — he usually replies within a day.",
  alternates: { canonical: "/contact" },
  openGraph: {
    title: "Contact Bibash Poudel",
    description:
      "Open to junior and mid-level roles, and freelance projects. Email is the fastest way to reach me.",
    url: "/contact",
  },
};

export default function ContactPage() {
  return (
    <PageShell
      eyebrow="Contact"
      world="contact"
      title="Tell me what you're building"
      lede={`And where it hurts — that part is usually more useful. ${profile.responseWindow}.`}
    >
      <div className="mt-12 grid gap-12 lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-16">
        <div>
          {/* The fast path first. Anyone who already knows what they want to
              say should not have to read the page to find out how to say it. */}
          <QuickConnect />
          <ContactForm />

          <h2 className="mt-14 font-mono text-[10px] tracking-[0.24em] text-accent uppercase">
            Everywhere else
          </h2>
          <div className="mt-5">
            <SocialList />
          </div>
        </div>

        <aside className="space-y-10">
          <div>
            <h2 className="font-mono text-[10px] tracking-[0.24em] text-accent uppercase">
              What helps me reply well
            </h2>
            <ul className="mt-5 space-y-3 leading-relaxed text-muted">
              {[
                "What you're building, in a sentence or two.",
                "Where it currently stands — idea, half-built, or live and misbehaving.",
                "Roughly when you need it, and roughly what you can spend.",
              ].map((line) => (
                <li key={line} className="flex gap-3">
                  <span aria-hidden="true" className="text-accent">
                    —
                  </span>
                  <span>{line}</span>
                </li>
              ))}
            </ul>
            <p className="mt-5 text-sm leading-relaxed text-muted">
              None of it is required. A one-line email is fine too.
            </p>
          </div>

          <dl className="space-y-5 border-t border-line/70 pt-8">
            {[
              { term: "Based in", detail: profile.location },
              { term: "Studying", detail: "BIT, 8th semester — Bhaktapur Multiple Campus (TU)" },
              { term: "Time zone", detail: profile.timezone },
              { term: "Availability", detail: profile.status },
              { term: "Reply time", detail: profile.responseWindow },
            ].map((item) => (
              <div key={item.term}>
                <dt className="font-mono text-[10px] tracking-[0.2em] text-muted uppercase">
                  {item.term}
                </dt>
                <dd className="mt-1.5 text-star">{item.detail}</dd>
              </div>
            ))}
          </dl>
        </aside>
      </div>

    </PageShell>
  );
}
