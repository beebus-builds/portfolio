import type { Metadata } from "next";
import { PageShell } from "@/components/page-shell";
import { profile } from "@/lib/content";

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Get in touch with Bibash Poudel, a full-stack developer in Sindhuli, Nepal. Email poudelbibash044@gmail.com — he usually replies within a day.",
  alternates: { canonical: "/contact" },
  openGraph: {
    title: "Contact Bibash Poudel",
    description:
      "Open to freelance projects and full-time roles. Email is the fastest way to reach me.",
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
      <div className="mt-12 grid gap-14 lg:grid-cols-[minmax(0,1fr)_20rem] lg:gap-20">
        <div>
          <ul className="border-t border-line/70">
            {profile.links.map((link) => (
              <li key={link.label} data-reveal>
                <a
                  href={link.href}
                  target={link.href.startsWith("http") ? "_blank" : undefined}
                  rel={link.href.startsWith("http") ? "noreferrer" : undefined}
                  className="group flex flex-col gap-1 border-b border-line/70 py-6 sm:flex-row sm:items-baseline sm:gap-6"
                >
                  <span className="shrink-0 font-mono text-[10px] tracking-[0.22em] text-accent uppercase sm:w-24">
                    {link.label}
                  </span>
                  <span className="flex-1">
                    <span className="block break-words text-lg text-star group-hover:underline">
                      {link.value}
                    </span>
                    <span className="mt-1.5 block text-sm text-muted">{link.note}</span>
                  </span>
                  <span
                    aria-hidden="true"
                    className="font-mono text-accent transition-transform group-hover:translate-x-1.5"
                  >
                    →
                  </span>
                </a>
              </li>
            ))}
          </ul>

          <a
            href={`mailto:${profile.email}`}
            className="group mt-10 inline-flex items-center gap-4 font-display text-3xl text-star sm:text-4xl"
            data-reveal
          >
            Email me
            <span
              aria-hidden="true"
              className="leader w-14 transition-all group-hover:w-28"
            />
          </a>
        </div>

        <aside className="space-y-10 lg:border-l lg:border-line/70 lg:pl-10">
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

          <dl className="space-y-5">
            {[
              { term: "Based in", detail: profile.location },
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
