import type { Metadata } from "next";
import Link from "next/link";
import { NextStep, PageShell, Rule } from "@/components/page-shell";
import { education } from "@/lib/content";
import { absolute } from "@/lib/site";

export const metadata: Metadata = {
  title: "Education",
  description:
    "Bibash Poudel is in the 8th semester of the Bachelor of Information Technology (BIT) at Bhaktapur Multiple Campus, Tribhuvan University — the full semester-by-semester course list, with course codes.",
  alternates: { canonical: "/education" },
  openGraph: {
    title: "Education — Bibash Poudel",
    description:
      "BIT at Bhaktapur Multiple Campus, Tribhuvan University: eight semesters of papers with their course codes, and the ones that actually get used.",
    url: "/education",
  },
};

/**
 * The programme as structured data, on the page that describes it. The home
 * page's graph carries the same entity under the same @id, so an engine reads
 * one degree rather than two similar ones.
 */
function EducationData() {
  const json = JSON.stringify({
    "@context": "https://schema.org",
    "@type": "EducationalOccupationalProgram",
    "@id": `${absolute("/education")}#bit`,
    name: `${education.program} (${education.abbreviation})`,
    description: education.summary,
    educationalCredentialAwarded: education.program,
    timeToComplete: "P4Y",
    programType: "Undergraduate",
    url: absolute("/education"),
    provider: {
      "@type": "CollegeOrUniversity",
      "@id": `${absolute("/education")}#college`,
      name: education.institution,
      parentOrganization: {
        "@type": "CollegeOrUniversity",
        name: education.university,
      },
      address: {
        "@type": "PostalAddress",
        addressLocality: "Bhaktapur",
        addressCountry: "NP",
      },
    },
    hasCourse: education.semesters.flatMap((semester) =>
      semester.courses.map((course) => ({
        "@type": "Course",
        name: course.title,
        ...(course.code ? { courseCode: course.code } : {}),
      })),
    ),
  }).replace(/</g, "\\u003c");

  return (
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />
  );
}

export default function EducationPage() {
  const totalPapers = education.semesters.reduce(
    (sum, semester) => sum + semester.courses.length,
    0,
  );

  return (
    <>
      <EducationData />

      <PageShell
        eyebrow="Education"
        world="education"
        title="The degree, paper by paper"
        lede="BIT at Bhaktapur Multiple Campus, under Tribhuvan University. Eight semesters, the full list of papers, and an honest note on which ones I actually use."
      >
        <section aria-labelledby="program-title" className="mt-10">
          <h2 id="program-title" className="sr-only">
            The programme
          </h2>

          <dl className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { term: "Programme", detail: `${education.program} (${education.abbreviation})` },
              { term: "Campus", detail: education.institution },
              { term: "University", detail: `${education.universityShort} · ${education.faculty}` },
              { term: "Length", detail: education.duration },
              { term: "Stage", detail: education.stage },
              { term: "Status", detail: education.status },
              { term: "Where", detail: education.location },
              { term: "Core papers", detail: `${totalPapers} across eight semesters, plus electives` },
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

        <Rule />

        <section aria-labelledby="focus-title">
          <h2 id="focus-title" className="font-display text-3xl sm:text-4xl">
            The three I keep coming back to
          </h2>
          <p className="mt-4 max-w-2xl leading-relaxed text-muted">
            {education.summary}
          </p>

          <div className="mt-10 grid gap-8 sm:grid-cols-3">
            {education.focus.map((paper) => (
              <div key={paper.title} data-reveal>
                <p className="font-mono text-[10px] tracking-[0.18em] text-accent uppercase">
                  {paper.course}
                </p>
                <h3 className="mt-2 font-display text-xl text-star">{paper.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">{paper.note}</p>
              </div>
            ))}
          </div>
        </section>

        <Rule />

        <section aria-labelledby="syllabus-title">
          <h2 id="syllabus-title" className="font-display text-3xl sm:text-4xl">
            Every semester, every paper
          </h2>
          <p className="mt-4 max-w-2xl leading-relaxed text-muted">
            The course codes are the ones TU examines under, so anything here can
            be checked against the syllabus. Electives vary by campus and intake,
            so they are listed as the syllabus offers them rather than claimed as
            the ones I sat.
          </p>

          <div className="mt-12 grid gap-12 sm:grid-cols-2 sm:gap-x-16">
            {education.semesters.map((semester) => (
              <section
                key={semester.number}
                aria-labelledby={`semester-${semester.number}`}
                data-reveal
              >
                <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 border-b border-line/70 pb-3">
                  <h3
                    id={`semester-${semester.number}`}
                    className="font-display text-2xl text-star"
                  >
                    {semester.ordinal} semester
                  </h3>
                  <span
                    className={`font-mono text-[9px] tracking-[0.18em] uppercase ${
                      semester.status === "In progress" ? "text-accent" : "text-muted"
                    }`}
                  >
                    {semester.status}
                  </span>
                </div>

                <ul className="mt-4 space-y-2.5">
                  {semester.courses.map((course) => (
                    <li
                      key={course.code || course.title}
                      className="grid grid-cols-[4.75rem_minmax(0,1fr)] gap-3 text-sm"
                    >
                      <span className="font-mono text-[10px] leading-5 tracking-[0.08em] text-accent">
                        {course.code}
                      </span>
                      <span className="leading-5 text-muted">{course.title}</span>
                    </li>
                  ))}
                </ul>

                {semester.elective ? (
                  <div className="mt-4 border-t border-line/50 pt-3">
                    <p className="font-mono text-[9px] tracking-[0.18em] text-muted uppercase">
                      {semester.elective.label}
                    </p>
                    <ul className="mt-2 space-y-1.5">
                      {semester.elective.options.map((option) => (
                        <li
                          key={option.title}
                          className="grid grid-cols-[4.75rem_minmax(0,1fr)] gap-3 text-sm"
                        >
                          <span className="font-mono text-[10px] leading-5 tracking-[0.08em] text-muted/70">
                            {option.code}
                          </span>
                          <span className="leading-5 text-muted">{option.title}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : null}

                {semester.practical ? (
                  <p className="mt-3 font-mono text-[9px] tracking-[0.16em] text-muted uppercase">
                    {semester.practical}
                  </p>
                ) : null}
              </section>
            ))}
          </div>
        </section>

        <p className="mt-14 max-w-2xl leading-relaxed text-muted">
          What the papers turned into is on{" "}
          <Link
            href="/skills"
            className="text-star underline decoration-accent/50 underline-offset-4 hover:decoration-accent"
          >
            the skills page
          </Link>
          , and how the coursework sits alongside the rest of my work is on{" "}
          <Link
            href="/experience"
            className="text-star underline decoration-accent/50 underline-offset-4 hover:decoration-accent"
          >
            the experience page
          </Link>
          .
        </p>

        <NextStep
          title="Want the short version?"
          body="The resume puts the degree, the work history and the projects on one page — designed to be printed or saved as a PDF."
          href="/resume"
          action="Open the resume"
        />
      </PageShell>
    </>
  );
}
