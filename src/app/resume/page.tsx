import type { Metadata } from "next";
import Link from "next/link";
import { ResumePrintButton } from "@/components/resume-print-button";
import { activeSocials } from "@/lib/social";
import { education, experience, profile, projects, techStack } from "@/lib/content";

export const metadata: Metadata = {
  title: "Resume",
  description:
    "Resume for Bibash Poudel, web developer and BIT student at Bhaktapur Multiple Campus, Tribhuvan University.",
  alternates: { canonical: "/resume" },
  openGraph: {
    title: "Resume — Bibash Poudel",
    description:
      "Web development experience, education, selected projects and technical skills.",
    url: "/resume",
  },
};

const featuredProjects = projects.slice(0, 3);

export default function ResumePage() {
  return (
    <main
      id="main"
      className="relative z-10 mx-auto max-w-4xl px-6 pt-32 pb-24 sm:px-10 sm:pt-40"
    >
      <div className="resume-print-hide mb-6 flex flex-wrap items-center justify-between gap-4">
        <Link
          href="/"
          className="font-mono text-[10px] tracking-[0.2em] text-muted uppercase transition hover:text-star"
        >
          ← Back to portfolio
        </Link>
        <ResumePrintButton />
      </div>

      <article className="resume-document rounded-3xl border border-line/70 bg-deep/50 p-7 sm:p-10">
        <header className="border-b border-line/70 pb-6">
          <p className="resume-accent font-mono text-[10px] tracking-[0.24em] uppercase">
            Web Developer · BIT Student
          </p>
          <h1 className="glow-text mt-3 font-display text-5xl leading-none sm:text-6xl">
            {profile.name}
          </h1>
          <p className="mt-4 text-sm text-muted">
            Lokanthali, Bhaktapur, Nepal <span aria-hidden="true">·</span> Age 24
          </p>

          <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm">
            <li>
              <a className="resume-link" href={`mailto:${profile.email}`}>
                {profile.email}
              </a>
            </li>
            {activeSocials.map((social) => (
              <li key={social.id}>
                <a className="resume-link" href={social.href}>
                  {social.display}
                </a>
              </li>
            ))}
            <li>
              <Link className="resume-link" href="/">
                Portfolio
              </Link>
            </li>
          </ul>
        </header>

        <section className="resume-section border-b border-line/70 py-5">
          <h2 className="resume-accent font-mono text-[10px] tracking-[0.22em] uppercase">
            Profile
          </h2>
          <p className="mt-2 max-w-3xl text-sm leading-relaxed text-muted">
            Web developer and final-year BIT student at Bhaktapur Multiple Campus,
            Tribhuvan University. Worked as a mid-level web developer at
            SmartSites Nepal in 2025–2026, after two years marketing laptops,
            desktops and mobile phones. Comfortable with data structures and
            algorithms, computer networks, and network and system administration,
            and happiest when a project actually ships.
          </p>
        </section>

        <section className="resume-section border-b border-line/70 py-5">
          <h2 className="resume-accent font-mono text-[10px] tracking-[0.22em] uppercase">
            Experience
          </h2>

          <div className="mt-4 space-y-5">
            {experience.map((role) => (
              <div key={role.company} className="resume-project">
                <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
                  <h3 className="font-display text-xl">{role.role}</h3>
                  <p className="font-mono text-[11px] tracking-[0.12em] text-muted">
                    {role.period}
                  </p>
                </div>
                <p className="mt-0.5 text-sm text-muted">
                  {role.company} <span aria-hidden="true">·</span> {role.location}
                </p>
                <ul className="mt-2 space-y-1">
                  {role.points.slice(0, 2).map((point) => (
                    <li key={point} className="text-sm leading-relaxed text-muted">
                      <span aria-hidden="true">— </span>
                      {point}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>

        <section className="resume-section border-b border-line/70 py-5">
          <h2 className="resume-accent font-mono text-[10px] tracking-[0.22em] uppercase">
            Education
          </h2>
          <div className="mt-3 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
            <h3 className="font-display text-2xl">
              {education.program} ({education.abbreviation})
            </h3>
            <p className="font-mono text-[11px] tracking-[0.12em] text-muted">
              {education.stage}
            </p>
          </div>
          <p className="mt-1 text-sm text-muted">
            {education.institution} <span aria-hidden="true">·</span>{" "}
            {education.university} ({education.universityShort}){" "}
            <span aria-hidden="true">·</span> {education.duration}
          </p>
          <p className="mt-2 max-w-3xl text-sm leading-relaxed text-muted">
            Relevant coursework: data structures and algorithms (BIT201), computer
            networks (BIT254), network and system administration (BIT451), database
            management and administration (BIT202, BIT352), operating systems
            (BIT204), and information security (BIT303).
          </p>
          <p className="resume-print-hide mt-2 text-sm">
            <Link className="resume-link" href="/education">
              Every semester and paper
            </Link>
          </p>
        </section>

        <section className="resume-section border-b border-line/70 py-5">
          <h2 className="resume-accent font-mono text-[10px] tracking-[0.22em] uppercase">
            Selected Projects
          </h2>
          <ul className="mt-3 space-y-3">
            {featuredProjects.map((project) => (
              <li key={project.slug} className="resume-project">
                <h3 className="font-semibold text-star">
                  {project.shortTitle}
                  <span className="font-mono text-[10px] font-normal text-muted">
                    {" · "}{project.year}
                  </span>
                </h3>
                <p className="mt-1 text-sm leading-relaxed text-muted">
                  {project.summary}
                </p>
              </li>
            ))}
          </ul>
        </section>

        <section className="resume-section grid gap-5 py-5 sm:grid-cols-2">
          <div>
            <h2 className="resume-accent font-mono text-[10px] tracking-[0.22em] uppercase">
              Technical Skills
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-muted">
              {techStack.join(" · ")}
            </p>
          </div>
          <div>
            <h2 className="resume-accent font-mono text-[10px] tracking-[0.22em] uppercase">
              Current Learning
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-muted">
              Network and system administration (BIT451), data warehousing and data
              mining (BIT454), and the final-semester internship
            </p>
          </div>
        </section>
      </article>
    </main>
  );
}
