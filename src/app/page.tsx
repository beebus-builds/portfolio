import Image from "next/image";
import Link from "next/link";
import { FloatingChat } from "@/components/chat/floating-chat";
import { ConstellationHero } from "@/components/constellation-hero";
import { SpaceStage } from "@/components/space-stage";
import { SocialIcons } from "@/components/social-links";
import { StructuredData } from "@/components/structured-data";
import { faqs, profile, projects, skillGroups } from "@/lib/content";
import { pad2, voyageStopById, voyageStops } from "@/lib/voyage";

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
  const stop = voyageStopById.get(id);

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
            className={`mb-6 flex items-center gap-4 font-mono text-[10px] tracking-[0.2em] text-accent uppercase sm:mb-7 ${
              right ? "sm:flex-row-reverse" : ""
            }`}
            data-reveal
          >
            <span className="whitespace-nowrap">
              Passing {world}
              {stop ? (
                <span className="text-muted">
                  {" "}
                  · {pad2(stop.index + 1)}/{pad2(voyageStops.length)}
                </span>
              ) : null}
            </span>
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
      <div className="flex items-baseline gap-3 font-mono text-[10px] tracking-[0.16em] text-muted uppercase">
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

function More({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      className="group mt-8 inline-flex items-center gap-3 font-mono text-[11px] tracking-[0.14em] text-accent uppercase"
      data-reveal
    >
      {children}
      <span aria-hidden="true" className="leader w-12 transition-all group-hover:w-20" />
    </Link>
  );
}

const readouts = [
  { label: "Based in", value: "Bhaktapur, Nepal" },
  { label: "Studying", value: "BIT · 8th semester" },
  { label: "Works", value: "Remotely, anywhere" },
  { label: "Right now", value: profile.status },
];

const featured = projects.slice(0, 3);

export default function Home() {
  return (
    <>
      <StructuredData />
      <SpaceStage />

      <main id="main" className="relative z-10">
        {/* Hero — the entrance is pure CSS (.hero-enter), so the first paint
            already carries the name and the pitch. Nothing here waits for
            hydration, an observer, or a fade deciding whether to exist.
            data-stop keeps the ship's flight path and the voyage HUD intact. */}
        <section
          id="top"
          data-stop
          data-section
          className="relative flex min-h-svh items-center px-5 pt-24 pb-16 sm:px-10 sm:pt-28 sm:pb-20"
        >
          <ConstellationHero height={800} nebula shootingStars className="opacity-30" />

          <div className="scrim on-space mx-auto w-full max-w-6xl">
            <div className="w-full max-w-[34rem]">
              <div
                className="hero-enter mb-5 flex items-center gap-3"
                style={{ ["--hero-delay" as string]: "0ms" }}
              >
                <Image
                  src="/icon.jpg"
                  alt=""
                  width={52}
                  height={52}
                  priority
                  className="size-12 rounded-full border border-line object-cover object-[center_40%]"
                />
                <p className="font-mono text-[10px] tracking-[0.16em] text-accent uppercase">
                  {profile.role} · {profile.status}
                </p>
              </div>

              <h1
                className="hero-enter glow-text font-display text-[clamp(2.5rem,11vw,6.5rem)] leading-[0.95] tracking-tight text-balance"
                style={{ ["--hero-delay" as string]: "90ms" }}
              >
                {profile.name}
              </h1>

              <p
                className="hero-enter mt-6 max-w-lg text-lg leading-relaxed text-muted"
                style={{ ["--hero-delay" as string]: "180ms" }}
              >
                {profile.intro}
              </p>

              <div
                className="hero-enter mt-8 flex flex-wrap items-center gap-4"
                style={{ ["--hero-delay" as string]: "280ms" }}
              >
                <Link
                  href="/work"
                  className="rounded border border-accent bg-accent px-5 py-2.5 font-mono text-[11px] tracking-[0.14em] text-void uppercase transition hover:border-star hover:bg-star"
                >
                  See the work
                </Link>
                <Link
                  href="/about"
                  className="rounded border border-line px-5 py-2.5 font-mono text-[11px] tracking-[0.14em] text-star uppercase transition hover:border-accent hover:text-accent"
                >
                  About me
                </Link>
              </div>

              <dl
                className="hero-enter mt-9 flex flex-wrap gap-x-8 gap-y-4"
                style={{ ["--hero-delay" as string]: "380ms" }}
              >
                {readouts.map((item) => (
                  <div key={item.label}>
                    <dt className="font-mono text-[9px] tracking-[0.14em] text-muted uppercase">
                      {item.label}
                    </dt>
                    <dd className="mt-1.5 text-sm text-star">{item.value}</dd>
                  </div>
                ))}
              </dl>

              <div
                className="hero-enter mt-8 max-w-xl border-t border-line/60 pt-4 font-mono text-[10px] tracking-[0.14em] uppercase"
                style={{ ["--hero-delay" as string]: "470ms" }}
              >
                <p className="flex items-center gap-3 text-muted">
                  <span className="text-accent">Flight plan</span>
                  <span aria-hidden="true" className="h-px flex-1 bg-line/60" />
                  <span className="text-[9px] tracking-[0.18em]">
                    {pad2(voyageStops.length)} stops
                  </span>
                </p>
                <ol
                  aria-label="Solar system flight plan"
                  className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2"
                >
                  {voyageStops.map((stop, i) => (
                    <li key={stop.id} className="flex items-center gap-1.5 text-muted">
                      <span
                        aria-hidden="true"
                        className="h-1.5 w-1.5 rounded-full"
                        style={{
                          backgroundColor: stop.tint,
                          boxShadow: `0 0 6px ${stop.tint}`,
                        }}
                      />
                      <span className="text-star">{stop.world}</span>
                      {i < voyageStops.length - 1 ? (
                        <span aria-hidden="true" className="ml-1 text-line">
                          →
                        </span>
                      ) : null}
                    </li>
                  ))}
                </ol>
              </div>

              <p
                className="scroll-cue mt-8 flex items-center gap-3 font-mono text-[10px] tracking-[0.18em] text-muted uppercase"
                aria-hidden="true"
              >
                <span>↓</span> Scroll to launch
              </p>
            </div>
          </div>
        </section>

        {/* The voyage continues — each stop below is a scroll-revealed section */}
        <Stop id="about" side="right" world="Earth">
          <Head index="01" label="About" side="right" title="Who you'd be working with" />

          <div className="mt-7 space-y-5">
            <p className="text-lg leading-relaxed text-muted" data-reveal>
              I am in the last semester of BIT at Bhaktapur Multiple Campus,
              under Tribhuvan University. Eight semesters of C, data structures,
              databases, networks and system administration — which is where the
              habit of asking what a thing actually costs comes from.
            </p>
            <p className="text-lg leading-relaxed text-muted" data-reveal>
              Most of what I know came from shipping rather than from lectures:
              an encrypted voting platform, a pharmacy finder for slow
              connections, portfolio sites for teachers who had never deployed
              anything. A project with a real user tells you whether you
              understood the coursework.
            </p>
          </div>

          <More href="/about">Read the whole story</More>
        </Stop>

        <Stop id="work" side="left" world="Mars">
          <Head index="02" label="Work" side="left" title="Things I have actually built" />

          <p className="mt-7 text-lg leading-relaxed text-muted" data-reveal>
            Real systems with real users. Three of them are below — each one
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
                  <p className="mt-1.5 font-mono text-[10px] tracking-[0.14em] text-accent uppercase">
                    {project.tag} · {project.year}
                  </p>
                  <p className="mt-2.5 leading-relaxed text-muted">{project.summary}</p>
                </Link>
              </li>
            ))}
          </ul>

          <More href="/work">All {projects.length} projects</More>
        </Stop>

        <Stop id="path" side="right" world="Jupiter">
          <Head index="03" label="Experience" side="right" title="How I got here" />

          <div className="mt-7 space-y-5">
            <p className="text-lg leading-relaxed text-muted" data-reveal>
              Two years marketing laptops, desktops and mobile phones from 2022.
              Then a year as a mid-level web developer at SmartSites Nepal, and a
              BIT at Bhaktapur Multiple Campus that I am finishing now.
            </p>
            <p className="text-lg leading-relaxed text-muted" data-reveal>
              Independent work since 2024, usually as the only developer on a
              project — the interface, the API, the database and the deploy are
              all mine.
            </p>
          </div>

          <More href="/experience">The full timeline</More>
          <More href="/education">The degree, paper by paper</More>
        </Stop>

        <Stop id="toolkit" side="left" world="Neptune">
          <Head index="04" label="Skills" side="left" title="What I work with" />

          <p className="mt-7 text-lg leading-relaxed text-muted" data-reveal>
            Next.js and TypeScript for applications, PostgreSQL underneath,
            Tailwind for interfaces, and PHP and WordPress when someone needs to
            edit their own site. Under that, the BIT papers that matter: data
            structures and algorithms, computer networks, and system
            administration. Five groups, and what each is for:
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

        <Stop id="contact" side="right" world="the Moon">
          <Head index="07" label="Contact" side="right" title="Say hello" />

          <p className="mt-7 text-lg leading-relaxed text-muted" data-reveal>
            I am finishing a BIT and open to junior and mid-level roles and
            freelance projects. Tell me what you are building and where it hurts
            — {profile.responseWindow}.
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

      <FloatingChat />
    </>
  );
}