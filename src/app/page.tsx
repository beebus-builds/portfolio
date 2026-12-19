import Image from "next/image";
import Link from "next/link";
import { SpaceStage } from "@/components/space-stage";
import { SocialIcons } from "@/components/social-links";
import { StructuredData } from "@/components/structured-data";
import { faqs, profile, projects, skillGroups } from "@/lib/content";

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
            className={`mb-6 flex items-center gap-4 font-mono text-[10px] tracking-[0.2em] text-accent uppercase sm:mb-7 ${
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

      {/* Hero section with constellation background */}
      <section className="relative min-h-screen flex items-center justify-center pt-32 sm:pt-40">
        {/* Constellation background */}
        <div 
          className="absolute inset-0 overflow-hidden pointer-events-none opacity-30"
          aria-hidden="true"
        >
          <svg 
            className="absolute w-full h-full" 
            viewBox="0 0 1200 800"
            preserveAspectRatio="none"
          >
            {/* Deep space gradient */}
            <defs>
              <linearGradient id="starfieldHero" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#080b12" />
                <stop offset="50%" stopColor="#101722" />
                <stop offset="100%" stopColor="#080b12" />
              </linearGradient>
              <radialGradient id="nebula" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#e8ad58" stopOpacity="0.1" />
                <stop offset="100%" stopColor="#e8ad58" stopOpacity="0" />
              </radialGradient>
            </defs>
            <rect width="1200" height="800" fill="url(#starfieldHero)" />
            
            {/* Nebula clouds */}
            <circle cx="200" cy="200" r="120" fill="url(#nebula)" />
            <circle cx="800" cy="300" r="150" fill="url(#nebula)" />
            
            {/* Constellation points */}
            {Array.from({ length: 60 }).map((_, i) => {
              const x = Math.random() * 1200;
              const y = Math.random() * 800;
              const size = Math.random() * 1.5 + 0.3;
              const opacity = Math.random() * 0.4 + 0.3;
              return (
                <circle
                  key={i}
                  cx={x}
                  cy={y}
                  r={size}
                  fill="#ffffff"
                  opacity={opacity}
                />
              );
            })}
            
            {/* Constellation lines */}
            <g stroke="#e8ad58" strokeWidth="0.3" opacity="0.2">
              <line x1="300" y1="200" x2="400" y2="250" />
              <line x1="400" y1="250" x2="500" y2="220" />
              <line x1="100" y1="400" x2="200" y2="450" />
              <line x1="700" y1="300" x2="800" y2="350" />
              <line x1="600" y1="100" x2="700" y2="150" />
            </g>
          </svg>
        </div>
        
        {/* Content */}
        <main id="main" className="relative z-10 mx-auto max-w-6xl px-6 sm:px-10">
          <Stop id="top" side="left" world="Saturn">
            <div className="mb-5 flex items-center gap-3" data-reveal>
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
              className="glow-text mt-4 w-full font-display text-[clamp(2.5rem,11vw,6.5rem)] leading-[0.9] tracking-tight sm:mt-5 sm:w-[118%] sm:leading-[0.86]"
              data-reveal
            >
              {profile.name}
            </h1>

            <p className="mt-7 max-w-lg text-lg leading-relaxed text-muted" data-reveal>
              {profile.intro}
            </p>

            <div className="mt-9 flex flex-wrap items-center gap-4" data-reveal>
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

            <dl className="mt-10 flex flex-wrap gap-x-8 gap-y-4" data-reveal>
              {readouts.map((item) => (
                <div key={item.label}>
                  <dt className="font-mono text-[9px] tracking-[0.14em] text-muted uppercase">
                    {item.label}
                  </dt>
                  <dd className="mt-1.5 text-sm text-star">{item.value}</dd>
                </div>
              ))}
            </dl>

            <p
              className="scroll-cue mt-12 flex items-center gap-3 font-mono text-[10px] tracking-[0.18em] text-muted uppercase"
              aria-hidden="true"
            >
              <span>↓</span> Scroll to explore
            </p>
          </Stop>
        </main>
      </section>

      {/* Rest of the page content */}
      <main id="main" className="relative z-10">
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
    </>
  );
}