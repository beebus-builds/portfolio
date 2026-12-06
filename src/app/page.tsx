import { PageEffects } from "@/components/effects";
import { SpaceStage } from "@/components/space-stage";
import {
  experience,
  principles,
  profile,
  projects,
  skillGroups,
  techStack,
  values,
} from "@/lib/content";

const navItems = [
  { href: "#about", label: "Origin" },
  { href: "#work", label: "Worlds" },
  { href: "#path", label: "Trajectory" },
  { href: "#toolkit", label: "Systems" },
  { href: "#contact", label: "Signal" },
];

const readouts = [
  { label: "Origin", value: "Sindhuli, Nepal" },
  { label: "Coordinates", value: profile.coordinates },
  { label: "Clock", value: profile.timezone },
  { label: "Status", value: profile.status },
];

const githubLink = profile.links.find((link) => link.label === "GitHub") ?? {
  label: "GitHub",
  href: "https://github.com/beebus-builds",
};

type Side = "left" | "right";

/**
 * A scroll stop. Each one is a section of the document and, at the same time,
 * one waypoint on the ship's flight path — `src/components/space/flight.ts`
 * holds the matching world, keyed by this id. The text sits directly on the
 * scene: the column hugs one edge and the world fills the other, and the
 * headline is allowed to run out over the planet rather than stopping at a
 * card's edge.
 */
function Stop({
  id,
  side,
  world,
  children,
  labelledBy,
  tall = false,
}: {
  id: string;
  side: Side;
  world: string;
  children: React.ReactNode;
  labelledBy?: string;
  /** Long columns start at the top instead of centring and overflowing. */
  tall?: boolean;
}) {
  const right = side === "right";
  return (
    <section
      id={id}
      data-stop
      data-section
      aria-labelledby={labelledBy}
      className={`relative flex min-h-screen px-5 pt-32 pb-24 sm:px-10 sm:pt-36 sm:pb-32 ${
        tall ? "items-start" : "items-end sm:items-center"
      }`}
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
            <span className="whitespace-nowrap">Approaching {world}</span>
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

/**
 * Section heading. The title is wider than its column on purpose: it breaks
 * out toward the world so the type and the planet overlap.
 */
function Head({
  index,
  id,
  label,
  title,
  lede,
  side,
}: {
  index: string;
  id: string;
  label: string;
  title: string;
  lede: string;
  side: Side;
}) {
  return (
    <div data-reveal>
      <div className="flex items-baseline gap-3 font-mono text-[11px] tracking-[0.22em] text-muted uppercase">
        <span className="text-accent">{index}</span>
        <span>{label}</span>
      </div>
      <h2
        id={`${id}-title`}
        className={`glow-text mt-4 w-full font-display text-[clamp(2.1rem,8.5vw,3rem)] leading-[1.02] tracking-tight text-balance sm:w-[114%] sm:text-6xl sm:leading-[0.92] ${
          side === "right" ? "sm:-ml-[14%] sm:text-right" : ""
        }`}
      >
        {title}
      </h2>
      <p className="mt-6 leading-relaxed text-muted">{lede}</p>
    </div>
  );
}

function Rule() {
  return <span aria-hidden="true" className="my-8 block h-px w-full bg-line/70" />;
}

export default function Home() {
  return (
    <>
      <a href="#main" className="skip-link">
        Skip to content
      </a>

      <SpaceStage />
      <PageEffects />

      <header className="fixed inset-x-0 top-0 z-40 bg-gradient-to-b from-void via-void/85 to-transparent pb-10">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-6 px-6 py-4 sm:px-10">
          <a
            href="#top"
            className="on-space font-mono text-[11px] tracking-[0.26em] text-star uppercase"
          >
            <span className="text-accent">◆</span> {profile.name}
          </a>
          <nav aria-label="Sections" className="hidden items-center gap-7 md:flex">
            {navItems.map((item) => (
              <a
                key={item.href}
                href={item.href}
                data-nav-link
                className="nav-link on-space font-mono text-[11px] tracking-[0.2em] text-muted uppercase hover:text-star"
              >
                {item.label}
              </a>
            ))}
          </nav>
          <a
            href={`mailto:${profile.email}`}
            className="on-space rounded-full border border-accent/50 px-4 py-1.5 font-mono text-[10px] tracking-[0.2em] text-accent uppercase transition hover:bg-accent hover:text-void"
          >
            Hail me
          </a>
        </div>
      </header>

      <main id="main" className="relative z-10">
        {/* ---------------- 00 · Launch · Saturn ---------------- */}
        <Stop id="top" side="left" world="Saturn">
          <p
            className="font-mono text-[11px] tracking-[0.3em] text-accent uppercase"
            data-reveal
          >
            Mission 001 · {profile.status}
          </p>
          <h1
            className="glow-text mt-4 w-full font-display text-[clamp(2.5rem,11vw,6.5rem)] leading-[0.9] tracking-tight sm:mt-5 sm:w-[118%] sm:leading-[0.86]"
            data-reveal
          >
            {profile.name}
          </h1>
          <p className="mt-7 max-w-lg leading-relaxed text-muted sm:text-lg" data-reveal>
            {profile.intro}
          </p>

          <div className="mt-9 flex flex-wrap items-center gap-6" data-reveal>
            <a
              href="#about"
              className="group inline-flex items-center gap-3 font-mono text-[11px] tracking-[0.2em] text-accent uppercase"
            >
              Begin the flight
              <span
                aria-hidden="true"
                className="leader w-12 transition-all group-hover:w-20"
              />
            </a>
            <a
              href={githubLink.href}
              target="_blank"
              rel="noreferrer"
              className="font-mono text-[11px] tracking-[0.2em] text-muted uppercase underline-offset-8 hover:text-star hover:underline"
            >
              {githubLink.label}
            </a>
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

        {/* ---------------- 01 · Origin · Earth ---------------- */}
        <Stop id="about" side="right" world="Earth" labelledBy="about-title">
          <Head
            index="01"
            id="about"
            label="Origin"
            side="right"
            title="The world I launched from"
            lede="Every ship starts somewhere. Mine started on a slow connection in the hills of Sindhuli, with a WordPress install and far too much curiosity."
          />
          <div className="mt-8 space-y-5">
            {profile.bio.map((para, i) => (
              <p key={i} className="leading-relaxed text-muted" data-reveal>
                {para}
              </p>
            ))}
          </div>
        </Stop>

        {/* ---------------- 02 · Worlds · Mars ---------------- */}
        <Stop id="work" side="left" tall world="Mars" labelledBy="work-title">
          <Head
            index="02"
            id="work"
            label="Worlds"
            side="left"
            title="Places I have landed"
            lede="Each of these is a real system with real users — encrypted ballots, pharmacy maps, teacher portfolios, and themes for people who needed a website more than a framework."
          />

          <ol className="mt-10">
            {projects.map((project, i) => (
              <li key={project.repo} data-reveal>
                {i > 0 ? <Rule /> : null}
                <div className="grid grid-cols-[1.75rem_1fr] gap-x-3 sm:grid-cols-[2.25rem_1fr] sm:gap-x-4">
                  <span className="pt-1.5 font-mono text-[11px] text-accent">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <div>
                    <h3 className="font-display text-2xl leading-tight sm:text-3xl">{project.title}</h3>
                    <p className="mt-2 font-mono text-[10px] tracking-[0.18em] text-accent uppercase">
                      {project.tag} · {project.year}
                    </p>
                    <p className="mt-4 leading-relaxed text-muted">{project.description}</p>

                    <ul className="mt-4 space-y-2">
                      {project.highlights.map((point) => (
                        <li key={point} className="flex gap-3 text-sm text-muted">
                          <span aria-hidden="true" className="text-accent">
                            —
                          </span>
                          <span>{point}</span>
                        </li>
                      ))}
                    </ul>

                    <p className="mt-4 font-mono text-[10px] tracking-[0.14em] text-muted uppercase">
                      {project.tech.join(" · ")}
                    </p>

                    {project.url ? (
                      <a
                        href={project.url}
                        target="_blank"
                        rel="noreferrer"
                        className="group mt-4 inline-flex items-center gap-3 font-mono text-[11px] tracking-[0.2em] text-accent uppercase"
                      >
                        Visit live site
                        <span
                          aria-hidden="true"
                          className="leader w-10 transition-all group-hover:w-16"
                        />
                      </a>
                    ) : null}
                  </div>
                </div>
              </li>
            ))}
          </ol>
        </Stop>

        {/* ---------------- 03 · Trajectory · Jupiter ---------------- */}
        <Stop id="path" side="right" tall world="Jupiter" labelledBy="path-title">
          <Head
            index="03"
            id="path"
            label="Trajectory"
            side="right"
            title="The course so far"
            lede="A straight-ish line from breaking local business sites to shipping encrypted voting for a university campus."
          />

          <ol className="mt-10 border-l border-line pl-6 sm:pl-7">
            {experience.map((role) => (
              <li key={role.company} className="relative pb-11 last:pb-0" data-reveal>
                <span
                  aria-hidden="true"
                  className="absolute -left-[29px] top-2 h-2.5 w-2.5 sm:-left-[33px] rounded-full bg-accent shadow-[0_0_14px_var(--color-accent)]"
                />
                <p className="font-mono text-[10px] tracking-[0.2em] text-accent uppercase">
                  {role.period}
                </p>
                <h3 className="mt-2 font-display text-2xl">{role.company}</h3>
                <p className="mt-1 text-sm text-muted">
                  {role.role} · {role.location}
                </p>
                <ul className="mt-4 space-y-2.5">
                  {role.points.map((point) => (
                    <li key={point} className="flex gap-3 leading-relaxed text-muted">
                      <span aria-hidden="true" className="text-accent">
                        —
                      </span>
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ol>
        </Stop>

        {/* ---------------- 04 · Systems · Neptune ---------------- */}
        <Stop id="toolkit" side="left" tall world="Neptune" labelledBy="toolkit-title">
          <Head
            index="04"
            id="toolkit"
            label="Systems"
            side="left"
            title="What is aboard the ship"
            lede="The instruments I fly with — the typed, tested, deployable half, and the half that decides how a thing should feel."
          />

          <div className="mt-10 space-y-9">
            {skillGroups.map((group) => (
              <div key={group.name} data-reveal>
                <h3 className="font-mono text-[11px] tracking-[0.24em] text-accent uppercase">
                  {group.name}
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-muted">{group.summary}</p>
                <dl className="mt-4 space-y-2.5">
                  {group.skills.map((skill) => (
                    <div
                      key={skill.name}
                      className="flex flex-col gap-0.5 sm:flex-row sm:items-baseline sm:gap-3"
                    >
                      <dt className="shrink-0 text-sm text-star">{skill.name}</dt>
                      <span aria-hidden="true" className="dotted hidden sm:block" />
                      <dd className="shrink-0 font-mono text-[10px] tracking-[0.1em] text-muted">
                        {skill.detail}
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>
            ))}
          </div>

          <div className="relative mt-10 overflow-hidden py-2" aria-hidden="true">
            <div className="marquee flex w-max gap-8 pr-8">
              {[...techStack, ...techStack].map((tech, i) => (
                <span
                  key={`${tech}-${i}`}
                  className="font-mono text-[11px] tracking-[0.24em] text-muted uppercase"
                >
                  {tech} <span className="text-accent">·</span>
                </span>
              ))}
            </div>
          </div>
        </Stop>

        {/* ---------------- 05 · Flight rules · Venus ---------------- */}
        <Stop id="rules" side="right" tall world="Venus" labelledBy="rules-title">
          <Head
            index="05"
            id="rules"
            label="Flight rules"
            side="right"
            title="How I work in the dark"
            lede="The things I hold to when nobody is watching the telemetry."
          />

          <div className="mt-10 space-y-7">
            {values.map((value) => (
              <div key={value.title} data-reveal>
                <h3 className="font-display text-xl sm:text-2xl">{value.title}</h3>
                <p className="mt-2 leading-relaxed text-muted">{value.body}</p>
              </div>
            ))}
          </div>

          <Rule />

          <ol className="space-y-3.5" data-reveal>
            {principles.map((principle, i) => (
              <li key={principle} className="flex gap-4 text-sm leading-relaxed text-muted">
                <span className="font-mono text-[11px] text-accent">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span>{principle}</span>
              </li>
            ))}
          </ol>
        </Stop>

        {/* ---------------- 06 · Signal · the Moon ---------------- */}
        <Stop id="contact" side="left" world="the Moon" labelledBy="contact-title">
          <Head
            index="06"
            id="contact"
            label="Signal"
            side="left"
            title="Open a channel"
            lede={`Tell me what you are building and where it hurts. ${profile.responseWindow}.`}
          />

          <ul className="mt-10">
            {profile.links.map((link, i) => (
              <li key={link.label} data-reveal>
                {i > 0 ? <span aria-hidden="true" className="block h-px w-full bg-line/70" /> : null}
                <a
                  href={link.href}
                  target={link.href.startsWith("http") ? "_blank" : undefined}
                  rel={link.href.startsWith("http") ? "noreferrer" : undefined}
                  className="group flex flex-col gap-1 py-4 sm:flex-row sm:items-baseline sm:gap-4 sm:py-5"
                >
                  <span className="shrink-0 font-mono text-[10px] tracking-[0.22em] text-accent uppercase sm:w-20">
                    {link.label}
                  </span>
                  <span className="flex-1">
                    <span className="block break-words text-star group-hover:underline sm:text-lg">
                      {link.value}
                    </span>
                    <span className="mt-1 block text-xs text-muted">{link.note}</span>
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
            className="group mt-6 inline-flex items-center gap-4 font-display text-2xl text-star sm:text-3xl"
            data-reveal
          >
            Send a transmission
            <span
              aria-hidden="true"
              className="leader w-14 transition-all group-hover:w-24"
            />
          </a>
        </Stop>
      </main>

      <footer className="relative z-10 px-6 py-12 sm:px-10">
        <div className="on-space mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 font-mono text-[10px] tracking-[0.2em] text-muted uppercase">
          <span>
            {profile.name} · {profile.location}
          </span>
          <span className="normal-case tracking-normal">
            Sky:{" "}
            <a
              href="https://www.eso.org/public/images/eso0932a/"
              target="_blank"
              rel="noreferrer"
              className="underline underline-offset-4 hover:text-star"
            >
              Milky Way panorama
            </a>{" "}
            by ESO/S. Brunier (CC BY 4.0) · Ship by Quaternius (CC0)
          </span>
          <span>End of transmission · {new Date().getFullYear()}</span>
        </div>
      </footer>
    </>
  );
}
