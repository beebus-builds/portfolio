import Link from "next/link";
import { SpaceStage } from "@/components/space-stage";
import { SocialIcons } from "@/components/social-links";
import { StructuredData } from "@/components/structured-data";
import { faqs, profile, projects, skillGroups } from "@/lib/content";

/**
 * The home page is the tour, not the whole story.
 *
 * Each section here is also a waypoint on the ship's flight path — the ids
 * below are matched by `src/components/space/flight.ts`, which parks a planet
 * at each one, so they must keep their names. What changed when the site went
 * multi-page is the job of the text: it used to be everything there was to
 * say, and now it is a short, plain introduction that hands off to the page
 * where the detail actually lives.
 */

type Side = "left" | "right";

function Stop({
  id,
  side,
  world,
  children,
}: {
  id: string;
  side: Side;
  world: string;
  children: React.ReactNode;
}) {
  const right = side === "right";
  return (
    <section
      id={id}
      data-stop
      data-section
      className="relative flex min-h-screen items-end px-5 pt-32 pb-24 sm:items-center sm:px-10 sm:pt-36 sm:pb-32"
    >
      <div className="mx-auto w-full max-w-6xl">
        <div
          className={`scrim on-space w-full max-w-[34rem] ${right ? "ml-auto" : "mr-auto"}`}
          style={{ ["--scrim-to" as string]: right ? "left" : "right" }}
        >
          <p
            className={`mb-6 flex items-center gap-4 font-mono text-[10px] tracking-[0.3em] text-accent uppercase sm:mb-7 ${
              right ? "sm:flex-row-reverse" : ""
            }`}
            data-reveal
          >
            <span className="whitespace-nowrap">Passing {world}</span>
            <span
              aria-hidden="true"
              className={`${right ? "leader sm:leader-left" : "leader"} w-16 sm:w-32`}
            />
          </p>
          {children}
        </div>
      </div>
    </section>
  );
}

/** A section heading that breaks out of its column toward the planet. */
function Head({
  index,
  label,
  title,
  side,
}: {
  index: string;
  label: string;
  title: string;
  side: Side;
}) {
  return (
    <div data-reveal>
      <div className="flex items-baseline gap-3 font-mono text-[11px] tracking-[0.22em] text-muted uppercase">
        <span className="text-accent">{index}</span>
        <span>{label}</span>
      </div>
      <h2
        className={`glow-text mt-4 w-full font-display text-[clamp(2.1rem,8.5vw,3rem)] leading-[1.02] tracking-tight text-balance sm:w-[114%] sm:text-6xl sm:leading-[0.92] ${
          side === "right" ? "sm:-ml-[14%] sm:text-right" : ""
        }`}
      >
        {title}
      </h2>
    </div>
  );
}

/**
 * The link out of a home-page section and into the page that covers it
 * properly. Every stop on the tour has exactly one, so there is never a
 * dead end on the way down.
 */
function More({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      className="group mt-8 inline-flex items-center gap-3 font-mono text-[11px] tracking-[0.2em] text-accent uppercase"
      data-reveal
    >
      {children}
      <span aria-hidden="true" className="leader w-12 transition-all group-hover:w-20" />
    </Link>
  );
}

const readouts = [
  { label: "Based in", value: "Sindhuli, Nepal" },
  { label: "Time zone", value: profile.timezone },
  { label: "Works", value: "Remotely, anywhere" },
  { label: "Right now", value: profile.status },
];

/** Three projects on the home page; the rest are one click away at /work. */
const featured = projects.slice(0, 3);

export default function Home() {
  return (
    <>
      <StructuredData />
      <SpaceStage />

      <main id="main" className="relative z-10">
        {/* ---------------- 00 · Saturn · the introduction ---------------- */}
        <Stop id="top" side="left" world="Saturn">
          <p
            className="font-mono text-[11px] tracking-[0.3em] text-accent uppercase"
            data-reveal
          >
            {profile.role} · {profile.status}
          </p>

          <h1
            className="glow-text mt-4 w-full font-display text-[clamp(2.5rem,11vw,6.5rem)] leading-[0.9] tracking-tight sm:mt-5 sm:w-[118%] sm:leading-[0.86]"
            data-reveal
          >
            {profile.name}
          </h1>

          <p className="mt-7 max-w-lg text-lg leading-relaxed text-muted" data-reveal>
            {profile.intro}
          </p>

          <div className="mt-9 flex flex-wrap items-center gap-5" data-reveal>
            <Link
              href="/work"
              className="rounded-full bg-accent px-6 py-2.5 font-mono text-[11px] tracking-[0.2em] text-void uppercase transition hover:bg-star"
            >
              See the work
            </Link>
            <Link
              href="/about"
              className="rounded-full border border-line px-6 py-2.5 font-mono text-[11px] tracking-[0.2em] text-star uppercase transition hover:border-accent hover:text-accent"
            >
              About me
            </Link>
          </div>

          <dl className="mt-12 flex flex-wrap gap-x-10 gap-y-5" data-reveal>
            {readouts.map((item) => (
              <div key={item.label}>
                <dt className="font-mono text-[10px] tracking-[0.2em] text-muted uppercase">
                  {item.label}
                </dt>
                <dd className="mt-1.5 text-sm text-star">{item.value}</dd>
              </div>
            ))}
          </dl>

          <p
            className="scroll-cue mt-14 flex items-center gap-3 font-mono text-[10px] tracking-[0.24em] text-muted uppercase"
            aria-hidden="true"
          >
            <span>↓</span> Scroll to fly
          </p>
        </Stop>

        {/* ---------------- 01 · Earth · who I am ---------------- */}
        <Stop id="about" side="right" world="Earth">
          <Head index="01" label="About" side="right" title="Who you'd be working with" />

          <div className="mt-7 space-y-5">
            <p className="text-lg leading-relaxed text-muted" data-reveal>
              I got into this the ordinary way. I wanted a website, I found
              WordPress, and I broke it — then broke it again on purpose to
              find out why.
            </p>
            <p className="text-lg leading-relaxed text-muted" data-reveal>
              That was 2020. Since then I have learned most of what I know by
              shipping real things for real people: an encrypted voting
              platform, a pharmacy finder, portfolio sites for teachers who
              had never deployed anything.
            </p>
          </div>

          <More href="/about">Read the whole story</More>
        </Stop>

        {/* ---------------- 02 · Mars · the work ---------------- */}
        <Stop id="work" side="left" world="Mars">
          <Head index="02" label="Work" side="left" title="Things I have actually built" />

          <p className="mt-7 text-lg leading-relaxed text-muted" data-reveal>
            Real systems with real users. Three of the six are below — each one
            has its own page explaining the problem, what I built, and how it
            turned out.
          </p>

          <ul className="mt-9 space-y-6">
            {featured.map((project) => (
              <li key={project.slug} data-reveal>
                <Link href={`/work/${project.slug}`} className="group block">
                  <h3 className="font-display text-2xl leading-tight transition group-hover:text-accent">
                    {project.title}
                  </h3>
                  <p className="mt-1.5 font-mono text-[10px] tracking-[0.18em] text-accent uppercase">
                    {project.tag} · {project.year}
                  </p>
                  <p className="mt-2.5 leading-relaxed text-muted">{project.summary}</p>
                </Link>
              </li>
            ))}
          </ul>

          <More href="/work">All six projects</More>
        </Stop>

        {/* ---------------- 03 · Jupiter · the path ---------------- */}
        <Stop id="path" side="right" world="Jupiter">
          <Head index="03" label="Experience" side="right" title="How I got here" />

          <div className="mt-7 space-y-5">
            <p className="text-lg leading-relaxed text-muted" data-reveal>
              Self-taught WordPress and PHP for local businesses from 2020.
              A BSc in Computing in Kathmandu from 2022, where I led the build
              of the voting platform the campus now uses.
            </p>
            <p className="text-lg leading-relaxed text-muted" data-reveal>
              Independent full-stack work since 2024 — usually as the only
              developer on a project, which means the interface, the API, the
              database and the deploy are all mine.
            </p>
          </div>

          <More href="/experience">The full timeline</More>
        </Stop>

        {/* ---------------- 04 · Neptune · the toolkit ---------------- */}
        <Stop id="toolkit" side="left" world="Neptune">
          <Head index="04" label="Skills" side="left" title="What I work with" />

          <p className="mt-7 text-lg leading-relaxed text-muted" data-reveal>
            Next.js and TypeScript for applications, PostgreSQL underneath,
            Tailwind for interfaces, and PHP and WordPress when someone needs
            to edit their own site. Four groups, and what each is for:
          </p>

          <dl className="mt-8 space-y-4">
            {skillGroups.map((group) => (
              <div key={group.name} data-reveal>
                <dt className="text-star">{group.name}</dt>
                <dd className="mt-1 text-sm leading-relaxed text-muted">{group.summary}</dd>
              </div>
            ))}
          </dl>

          <More href="/skills">The detailed list</More>
        </Stop>

        {/* ---------------- 05 · Venus · how I work ---------------- */}
        <Stop id="rules" side="right" world="Venus">
          <Head index="05" label="How I work" side="right" title="How I work with people" />

          <div className="mt-7 space-y-5">
            <p className="text-lg leading-relaxed text-muted" data-reveal>
              I ask the awkward question early, because it usually changes what
              needs building at all. I ship something small and real before
              polishing the big plan.
            </p>
            <p className="text-lg leading-relaxed text-muted" data-reveal>
              And I will tell you when something is slow, unfinished or a bad
              idea, rather than hide it behind a good demo. It is a worse
              conversation now and a much better one in three months.
            </p>
          </div>

          <More href="/about">What else I believe</More>
          <More href="/writing">Field notes on the hard parts</More>
        </Stop>

        {/* ---------------- 06 · Mercury · questions ---------------- */}
        <Stop id="faq" side="left" world="Mercury">
          <Head index="06" label="FAQ" side="left" title="Questions people ask" />

          <div className="mt-8 space-y-7">
            {faqs.slice(0, 3).map((faq) => (
              <div key={faq.question} data-reveal>
                <h3 className="font-display text-xl leading-snug">{faq.question}</h3>
                <p className="mt-2 leading-relaxed text-muted">{faq.answer}</p>
              </div>
            ))}
          </div>

          <More href="/faq">All the questions</More>
        </Stop>

        {/* ---------------- 07 · the Moon · contact ---------------- */}
        <Stop id="contact" side="right" world="the Moon">
          <Head index="07" label="Contact" side="right" title="Say hello" />

          <p className="mt-7 text-lg leading-relaxed text-muted" data-reveal>
            I am open to freelance projects and full-time roles. Tell me what
            you are building and where it hurts — {profile.responseWindow.toLowerCase()}.
          </p>

          <a
            href={`mailto:${profile.email}`}
            className="group mt-9 inline-flex flex-wrap items-center gap-4 font-display text-2xl break-all text-star sm:text-3xl"
            data-reveal
          >
            {profile.email}
            <span
              aria-hidden="true"
              className="leader w-14 transition-all group-hover:w-24"
            />
          </a>

          <div data-reveal>
            <SocialIcons className="mt-9" includeEmail={false} />
          </div>

          <More href="/contact">Other ways to reach me</More>
        </Stop>
      </main>
    </>
  );
}
