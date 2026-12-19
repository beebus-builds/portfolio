/**
 * Everything the site says about Bibash, in one place.
 *
 * Tone rule for anything added here: write it the way you would say it to
 * someone across a table. Plain words, short sentences, concrete nouns. If a
 * line could appear on any developer's site, it is not worth keeping. The
 * space theme lives in the visuals on the home page, not in the writing —
 * a visitor should never have to decode a metaphor to learn what I do.
 */

export const profile = {
  name: "Bibash Poudel",
  role: "BIT student and web developer",
  location: "Lokanthali, Bhaktapur, Nepal",
  coordinates: "27.6710° N / 85.4298° E",
  timezone: "UTC+05:45",
  status: "Open to junior and mid-level roles",

  /** The home page's opening line. One sentence, no jargon. */
  intro:
    "I am in the final semester of BIT at Bhaktapur Multiple Campus, and I build websites and web apps alongside it — the part you click and the part that keeps it running.",

  /** A slightly longer version, for pages that need a second breath. */
  summary:
    "Final-semester BIT student at Bhaktapur Multiple Campus, Tribhuvan University. I build with Next.js and TypeScript, put PostgreSQL behind it, and take on custom WordPress work when someone needs a site they can edit themselves.",

  email: "poudelbibash044@gmail.com",
  responseWindow: "I usually reply within a day",

  // Social accounts and chat channels live in `src/lib/social.ts`, which is
  // the single place to add one: it drives the icons, the contact page and
  // the JSON-LD `sameAs` list together.
};

/* -------------------------------------------------------------------------- */
/*  Projects                                                                   */
/* -------------------------------------------------------------------------- */

export interface Project {
  /** URL segment — this is the project's permanent address at /work/<slug>. */
  slug: string;
  title: string;
  /** Short name for breadcrumbs, nav and link text. */
  shortTitle: string;
  tag: string;
  year: string;
  role: string;
  /** One sentence a stranger can understand. Used in lists and search results. */
  summary: string;
  /** The honest version of why this existed. */
  problem: string;
  /** What I actually built, in order. */
  approach: string[];
  /** What came out of it. No invented numbers. */
  outcome: string;
  tech: string[];
  url: string | null;
  repo: string;
  highlights: string[];
}

export const projects: Project[] = [
  {
    slug: "ivote",
    title: "iVote — secure online voting",
    shortTitle: "iVote",
    tag: "Full-stack · Security",
    year: "2025",
    role: "Full-stack developer, and the one who worried about the cryptography",
    summary:
      "A university election platform where votes are counted without anyone — including the server — ever reading an individual ballot.",
    problem:
      "Campus elections ran on paper, which meant queues, manual counting and a result nobody could independently check. Moving that online sounds easy until you ask the two questions that matter: can anyone see how I voted, and can someone vote twice as me? Most quick answers to those questions are wrong.",
    approach: [
      "Encrypted each ballot with Paillier homomorphic encryption. The useful property is that encrypted numbers can be added together, so the server can total every vote while each one stays sealed.",
      "Added face verification at sign-in, with blink detection, so a photo held up to a webcam does not get through.",
      "Built the full election lifecycle — creating an election, registering voters, opening and closing the ballot, publishing results — because a voting system that only handles voting is not usable by anyone.",
      "Destroyed the private key after the count. Once it is gone, nothing can go back and link a ballot to a person, including me.",
    ],
    outcome:
      "A working election platform that counts accurately without trusting the server operator. It is the project I am most willing to be questioned about, because the design holds up when you poke at it.",
    tech: ["Next.js", "TypeScript", "Python", "FastAPI", "PostgreSQL"],
    url: "https://vote-teal.vercel.app",
    repo: "vote",
    highlights: [
      "The server tallies votes without ever decrypting a single ballot.",
      "Blink detection stops someone voting with a photo of your face.",
      "The private key is erased after counting, so ballots cannot be traced later.",
    ],
  },
  {
    slug: "setu",
    title: "Setu — a newsroom in three languages",
    shortTitle: "Setu",
    tag: "Full-stack · News",
    year: "2026",
    role: "Full-stack developer and the newsroom's only writer",
    summary:
      "An independent news platform for Nepal, Germany and the Nepali world, where every story is published in English, Nepali and German at once.",
    problem:
      "News that concerns Nepalis abroad and Germans in Nepal keeps getting written in one language and translated badly, or not at all. Readers in Kathmandu, Berlin and everywhere in between get half stories, because nobody built the platform that would let one newsroom serve all three editions properly.",
    approach: [
      "Made the three editions one article. An editor writes a story once in English, then adds the Nepali and German versions on the same screen, so the three languages cannot drift apart.",
      "Designed the fallback instead of leaving a hole: if a story has no Nepali edition yet, Nepali readers see the English one with a clear notice, and search engines only index one canonical version.",
      "Built the whole newsroom into the site — writing, comment moderation, a calendar that keeps Bikram Sambat festivals and German holidays side by side, and a price page that tracks the euro–rupee rate and remittance costs.",
      "Made it installable as an app, with read-aloud and a side-by-side bilingual reading mode, because much of the readership reads on phones.",
    ],
    outcome:
      "A working trilingual newsroom — front page, search, comments and all — where a reader picks a language once and the entire site follows. Built for readers in Kathmandu, Berlin and everywhere in between.",
    tech: ["Next.js", "TypeScript", "Prisma", "Neon Postgres", "Tailwind CSS"],
    url: "https://setu-news.vercel.app",
    repo: "setu",
    highlights: [
      "One article, three languages — English, Nepali and German stay in sync.",
      "A calendar that handles Bikram Sambat festivals and German holidays in one place.",
      "Installable as an app, with read-aloud and bilingual side-by-side reading.",
    ],
  },
  {
    slug: "transport",
    title: "Transport — every bus, live",
    shortTitle: "Transport",
    tag: "Full-stack · Real-time",
    year: "2026",
    role: "Full-stack developer",
    summary:
      "A free platform that connects commuters to the buses that carry them: a driver app, an operator console and a live map over one shared truth.",
    problem:
      "Knowing where the bus is usually means guessing, phoning, or watching an empty road. Bus companies have no cheap way to put their fleet on a map, and riders have no way to see every bus in town in one place.",
    approach: [
      "Made the driver app a sensor: it sends a position the size of a text message every ten seconds, so a whole shift costs less mobile data than a single WhatsApp photo.",
      "Kept the data flow one-way — driver to core, core to operator and commuters — so the console is the control room and the commuter map is a read-only view of the same truth.",
      "Enforced tenant isolation in the database itself, with Postgres row-level security, so a bug in the application still cannot show one company another company's fleet.",
      "Built arrival estimates from real schedules and real driving history, with an honest fallback — and a visible label for which one is being used — when neither exists yet.",
      "Shipped it as an installable app with an offline queue, so a driver in a tunnel keeps recording, and the pings arrive in order when signal returns.",
    ],
    outcome:
      "Three surfaces — driver, operator, commuter — running on one deployment, with demo data and accounts you can try from the live site.",
    tech: ["Next.js", "TypeScript", "Neon Postgres", "MapLibre GL", "Service Workers"],
    url: "https://transport-navy-omega.vercel.app",
    repo: "transport",
    highlights: [
      "A whole shift of tracking costs less data than one WhatsApp photo.",
      "Tenant isolation is enforced by the database, not the application code.",
      "Drivers in tunnels keep recording; pings queue and arrive when signal returns.",
    ],
  },
  {
    slug: "pharma-connect",
    title: "Pharma Connect",
    shortTitle: "Pharma Connect",
    tag: "Full-stack",
    year: "2024",
    role: "Developer",
    summary:
      "An app that shows people the nearest pharmacy that actually has what they need, built to work on a slow connection.",
    problem:
      "If you need medicine in a smaller Nepali town, finding out which pharmacy is open and stocked usually means phoning around or walking there. The information exists, it is just not anywhere you can search.",
    approach: [
      "Made location the first thing the app uses, not a filter buried in settings — you open it and the nearest options are already listed.",
      "Typed the whole thing end to end, so a change to an API response fails at build time instead of on a patient's phone.",
      "Kept the pages small and the images light. A lot of the people this is for are on mobile data in places where it is slow.",
    ],
    outcome:
      "A clean, fast way to answer one specific question — where do I go right now — without making anyone read a manual first.",
    tech: ["TypeScript", "Next.js", "CSS"],
    url: "https://pharmaconnect-six.vercel.app/",
    repo: "pharma_connect",
    highlights: [
      "Finds the nearest open pharmacy from your location.",
      "Typed from the database to the button, so bad data is caught early.",
      "Built light on purpose, for slow rural connections.",
    ],
  },
  {
    slug: "shram-jagaran",
    title: "Shram Jagaran — a CMS for a trade union",
    shortTitle: "Shram Jagaran",
    tag: "Full-stack · CMS",
    year: "2026",
    role: "Full-stack developer",
    summary:
      "A bilingual content and membership system for the Shram Jagaran trade union — members, complaints, events, legal cases and donations in one place.",
    problem:
      "A trade union runs on paperwork: membership lists, complaints, training records, legal cases, donations. When that lives in spreadsheets and paper, the members who need it cannot reach it across provinces, and the people who manage it cannot keep it straight.",
    approach: [
      "Built it bilingual from day one — English and Nepali — because a union for workers cannot put half of them behind a language.",
      "Modelled the organisation's real hierarchy: seven roles from national down to branch level, with twenty-six specific permissions, so a branch admin can manage their own members without seeing anyone else's.",
      "Split the system into a Next.js front end and a Go API, with the infrastructure described in Terraform, because a union's records should outlive any one server.",
    ],
    outcome:
      "A production system a real union can run its membership on — complaints, events, news, legal cases and donations, with an admin dashboard for every level of the organisation.",
    tech: ["Next.js", "Go", "TypeScript", "PostgreSQL", "Terraform"],
    url: "https://shram-jagaran.vercel.app",
    repo: "dad",
    highlights: [
      "English and Nepali are first-class, not a translation layer.",
      "Seven roles and twenty-six permissions mirror how the union actually works.",
      "One system for members, complaints, events, legal cases and donations.",
    ],
  },
  {
    slug: "automatejob",
    title: "AutomateJob — job hunting without the busywork",
    shortTitle: "AutomateJob",
    tag: "Full-stack · Job tech",
    year: "2026",
    role: "Full-stack developer",
    summary:
      "A job-search platform that matches people to postings with its own explainable matcher — no paid AI — and automates the alerts, tracking and employer side.",
    problem:
      "Job hunting is a second job: scrolling boards, rewriting CVs, watching for alerts. And most 'AI' job tools rent a paid model to do what a little classical text matching does better, cheaper, and with an explanation attached.",
    approach: [
      "Wrote the matcher from first principles — TF-IDF, a skill ontology, cosine similarity — so every score can be explained to the person reading it, with no API bill and no model to download.",
      "Aggregated free job feeds with a local fallback, so the board keeps working even when a source is down.",
      "Automated the parts nobody enjoys: hourly alert checks, daily digests by email and SMS, and generated cover letters and job posts.",
      "Built the employer side too — an ATS with analytics and PDF reports — because a job board is two-sided or it is nothing.",
    ],
    outcome:
      "A working job platform on both sides — seeker and employer — with alerts by email and SMS, a Nepali–English toggle, and a matcher you can audit line by line.",
    tech: ["Next.js", "FastAPI", "Python", "Tailwind CSS"],
    url: "https://automatejob.vercel.app",
    repo: "job",
    highlights: [
      "The matcher is classical text math — explainable, free, auditable.",
      "Alerts arrive by email and SMS, hourly or as one daily digest.",
      "Employers get an ATS with analytics and PDF reports.",
    ],
  },
  {
    slug: "octane-union",
    title: "Octane Union — a racing simulator in the browser",
    shortTitle: "Octane Union",
    tag: "Game · WebGL",
    year: "2026",
    role: "Solo developer, on an open-source base",
    summary:
      "A 3D open-wheel multiplayer racing game that runs in the browser, built on LibreCorsa — an open-source racing simulator — with my own cars, circuits and deployment on top.",
    problem:
      "A simulator with real physics — high-rate vehicle dynamics, thermal tyre models — is normally a download, not a link. LibreCorsa proved a serious sim can run in a browser. The interesting work was what to build on that base: cars, circuits, and a deployment that is honestly mine.",
    approach: [
      "Modelled a low-poly F1 car in Blender — three revisions, from boxy prototype to a 24,000-triangle car with per-player tinting — and wired it into the game's asset pipeline.",
      "Built a pipeline that generates real Grand Prix circuits from map data: raceway geometry pulled from OpenStreetMap, resampled every five metres, with kerbs, run-off and DRS zones derived from the shape of the track.",
      "Added DRS and slipstream aero to the physics, with headless tests that prove the draft actually tows.",
      "Imported licensed car packs and circuit outlines with their credits and licences intact, and deployed the whole game as a static export behind a dependency-free server.",
    ],
    outcome:
      "A live browser racing game — pick a Grand Prix, race it, all from a URL. It is also my most honest lesson in open source: building on someone else's foundation well means keeping their credits, their licence and their name in the story.",
    tech: ["TypeScript", "Three.js", "Next.js", "Blender", "WebGL"],
    url: "https://beebus-builds.github.io/monoposto/",
    repo: "monoposto",
    highlights: [
      "Circuits generated from real map data, kerbs and DRS zones included.",
      "A Blender-modelled F1 car, three revisions deep.",
      "Built on LibreCorsa — credited, licensed, and extended.",
    ],
  },
  {
    slug: "automate",
    title: "Automate — portfolio sites for teachers",
    shortTitle: "Automate",
    tag: "Full-stack",
    year: "2024",
    role: "Developer",
    summary:
      "A tool that lets a teacher publish a real personal website without learning anything about web development.",
    problem:
      "Teachers kept asking for a simple site to show their work. Every existing answer either cost money every month or assumed they would happily learn a page builder. Most of them just wanted to type their name and have a website exist.",
    approach: [
      "Took the choices away. A few opinionated templates instead of a blank canvas, because a blank canvas is where non-technical people stop.",
      "Wrote the onboarding for someone who has never heard the word 'deploy'. No jargon, no setup steps that assume a technical background.",
      "Shared one component library across every template, so fixing something once fixes it everywhere.",
    ],
    outcome:
      "A teacher can sign up and have a published portfolio in a single sitting, without asking anyone for help.",
    tech: ["TypeScript", "Next.js", "CSS"],
    url: null,
    repo: "automate",
    highlights: [
      "Signup to a live site in one sitting.",
      "Written for people with no technical background at all.",
      "One shared component library behind every template.",
    ],
  },
  {
    slug: "match-day-poster",
    title: "Match Day Poster",
    shortTitle: "Match Day Poster",
    tag: "Automation",
    year: "2024",
    role: "Developer",
    summary:
      "Football match posters that design and publish themselves to Facebook the moment a game ends.",
    problem:
      "Someone was making match graphics by hand after every game — open the design file, type the score, export, upload. The same ten minutes, several times a week, forever.",
    approach: [
      "Pulled live scores and fixtures in automatically, across several leagues.",
      "Generated the poster from the result and posted it to Facebook at the final whistle, with no one in the loop.",
      "Added score predictions before kickoff and per-team profiles, since the data was already there.",
    ],
    outcome:
      "A job that used to need a person after every match now needs nobody. It is a small thing, and it is my favourite kind of small thing.",
    tech: ["Python", "Flask", "JavaScript", "HTML", "CSS"],
    url: null,
    repo: "Automated-Posts",
    highlights: [
      "Posters publish themselves at the final whistle.",
      "Predictions before kickoff, results after.",
      "Several leagues, with profiles for each team.",
    ],
  },
  {
    slug: "nico-paz-theme",
    title: "Nico Paz — custom WordPress theme",
    shortTitle: "Nico Paz theme",
    tag: "WordPress",
    year: "2025",
    role: "WordPress developer",
    summary:
      "A bilingual WordPress theme with a shop built in, made for the Argentine footballer Nico Paz.",
    problem:
      "An athlete's site has to do several jobs at once — look like the person, sell merchandise, and read naturally in both Spanish and English. Off-the-shelf themes do one of those well and fight you on the rest.",
    approach: [
      "Built the theme from scratch with Tailwind CSS rather than bending an existing one into shape.",
      "Wired in WooCommerce for merchandise and Polylang so Spanish and English are equal, not an afterthought translation.",
      "Designed a bento-style gallery that stays balanced from a phone screen up to a desktop, and a dark mode that was considered rather than inverted.",
    ],
    outcome:
      "One site that handles two languages, a shop and a photo-heavy gallery without feeling like three sites stapled together.",
    tech: ["PHP", "WordPress", "JavaScript", "Tailwind CSS", "WooCommerce"],
    url: "https://nico-paz.vercel.app",
    repo: "nico_paz",
    highlights: [
      "A bento gallery that holds its shape on any screen.",
      "Spanish and English treated as equals, through Polylang.",
      "WooCommerce for merchandise, plus a proper dark mode.",
    ],
  },
  {
    slug: "under-100kb",
    title: "Under 100KB — WordPress image compression",
    shortTitle: "Under 100KB",
    tag: "WordPress · Tooling",
    year: "2026",
    role: "Plugin developer",
    summary:
      "A WordPress plugin that finds every oversized image in the media library and compresses it in place — with backups, so nothing is ever lost.",
    problem:
      "WordPress sites accumulate heavy images — phone photos at six megabytes, PNGs nobody ever compressed — and every one of them is paid for in load time by every visitor. The fixes that exist are either subscription services or settings panels that make you guess.",
    approach: [
      "Made compression a ladder, not a button: re-encode at descending quality until the file fits, downscale only if quality alone cannot get there, and strip metadata for savings that cost nothing.",
      "Copied every original to a backup folder before touching it, with one-click restore — a destructive tool should be reversible.",
      "Handled the generated sub-sizes too, so thumbnails and medium versions come under the limit as well, not just the full image.",
      "Told the truth when physics wins: if an image still cannot fit, the row is flagged 'still over' instead of silently destroying it.",
    ],
    outcome:
      "A media library where every served size is under the limit, a restore button for anything that went wrong, and no monthly bill. It also runs from WP-CLI, so a whole site can be batched from the command line.",
    tech: ["PHP", "WordPress", "Imagick", "GD"],
    url: "https://img-under-100kb.vercel.app",
    repo: "img-under-100kb",
    highlights: [
      "Compresses in place — quality ladder first, downscaling second.",
      "Backs up every original, with one-click restore.",
      "Flags what physically cannot fit instead of pretending.",
    ],
  },
  {
    slug: "imagepro",
    title: "ImagePro — online image tools",
    shortTitle: "ImagePro",
    tag: "Web tool",
    year: "2026",
    role: "Developer",
    summary:
      "Fifteen image tools — compress, resize, crop, convert, watermark, OCR — that run in your browser, plus a layered canvas editor and a keyed server API.",
    problem:
      "Most 'free' image tool sites are a funnel: upload your photo, sign up, pay to download without a watermark. The processing that actually matters — resize, convert, compress — does not need an account or a server round trip at all.",
    approach: [
      "Moved the processing into the browser with the Canvas API, so most edits happen on the visitor's own device — no upload, no signup, no waiting.",
      "Kept a server API for the jobs that need one, with API keys hashed at rest and daily quotas, so heavy work is metered without an account system.",
      "Added a layered canvas editor — layers, brush, text, shapes, undo and redo — because fixing a photo usually means more than one operation.",
      "Stated the limits up front: the site says when the smallest available output is still over the requested size, instead of promising what it cannot deliver.",
    ],
    outcome:
      "A working suite of image tools with no signup wall, an editor that behaves like an editor, and an API other developers can get keys for.",
    tech: ["JavaScript", "Canvas API", "Node.js", "Express", "Sharp"],
    url: "https://saas-for-image-optimization.vercel.app",
    repo: "saas-for-image-optimization",
    highlights: [
      "Most edits run in the browser — no upload, no account.",
      "A layered canvas editor with undo/redo, not just single-purpose tools.",
      "A server API with hashed keys and daily quotas for the heavy jobs.",
    ],
  },
  {
    slug: "himalayan-plugin",
    title: "Himalayan Plugin",
    shortTitle: "Himalayan Plugin",
    tag: "WordPress · Tooling",
    year: "2025",
    role: "WordPress plugin developer",
    summary:
      "A WordPress plugin that does the technical cleanup I had been doing by hand on every site I touched.",
    problem:
      "Every WordPress audit turned up the same list of fixes — the same performance settings, the same compliance gaps, the same maintenance jobs nobody had run. I was doing identical work on site after site and charging people for my time instead of solving it once.",
    approach: [
      "Collected the fixes I actually repeat, not every fix that exists, and put them behind one admin screen.",
      "Wrote it to read like a checklist rather than a settings panel, so the site owner can see what each item does.",
      "Made every routine individually switchable, with safe defaults, because somebody else's site is not the place to be clever.",
    ],
    outcome:
      "Hours of repeated manual work per site, reduced to reading a list and deciding what to turn on.",
    tech: ["PHP", "WordPress", "JavaScript", "CSS"],
    url: null,
    repo: "himalayan-plugin",
    highlights: [
      "Automates the fixes that otherwise eat hours across many sites.",
      "Reads like a checklist, so non-technical owners understand it.",
      "Everything is optional, with safe defaults.",
    ],
  },
];

export function projectBySlug(slug: string) {
  return projects.find((project) => project.slug === slug);
}

/* -------------------------------------------------------------------------- */
/*  Education                                                                  */
/* -------------------------------------------------------------------------- */

export interface Course {
  /** The TU course code, e.g. BIT201. Empty for papers the syllabus lists without one. */
  code: string;
  title: string;
}

export interface Semester {
  number: number;
  /** "First", "Second" … so headings do not read "1 semester". */
  ordinal: string;
  status: "Completed" | "In progress";
  /** The papers examined that semester, in the order TU lists them. */
  courses: Course[];
  /** The elective slot, where the semester has one. */
  elective?: {
    label: string;
    options: Course[];
  };
  /** Practical work that sits outside the written papers. */
  practical?: string;
}

/**
 * The degree, as TU actually runs it.
 *
 * Course codes and paper titles follow the Institute of Science and
 * Technology's BIT curriculum. Elective slots differ by campus and intake, so
 * the options are listed as the syllabus offers them rather than claimed as
 * the ones I sat.
 */
export const education = {
  program: "Bachelor of Information Technology",
  abbreviation: "BIT",
  institution: "Bhaktapur Multiple Campus",
  university: "Tribhuvan University",
  universityShort: "TU",
  faculty: "Institute of Science and Technology",
  location: "Bhaktapur, Nepal",
  duration: "4 years · 8 semesters",
  stage: "8th semester — final year",
  status: "Currently pursuing",
  summary:
    "A four-year Tribhuvan University degree taught at Bhaktapur Multiple Campus, run by the Institute of Science and Technology. Eight semesters, five written papers each, and an internship at the end. It is broad on purpose — C and C++, data structures, databases, networks, operating systems, information security, plus a management or economics paper most semesters.",
  /** The papers that have mattered most to the work on this site. */
  focus: [
    {
      course: "BIT201",
      title: "Data structures and algorithms",
      note: "Where the habit of asking what a thing costs comes from — a slow query and a slow loop are the same problem in different clothes.",
    },
    {
      course: "BIT254",
      title: "Computer networks",
      note: "What actually happens between a click and a response, and the several places in that trip where it can quietly fail.",
    },
    {
      course: "BIT451",
      title: "Network and system administration",
      note: "Servers, users, permissions and backups — the work that keeps a site alive after the deploy, not just at the demo.",
    },
  ],
  semesters: [
    {
      number: 1,
      ordinal: "First",
      status: "Completed",
      courses: [
        { code: "BIT101", title: "Introduction to Information Technology" },
        { code: "BIT102", title: "C Programming" },
        { code: "BIT103", title: "Digital Logic" },
        { code: "MTH104", title: "Basic Mathematics" },
        { code: "SCO105", title: "Sociology" },
      ],
    },
    {
      number: 2,
      ordinal: "Second",
      status: "Completed",
      courses: [
        { code: "BIT151", title: "Microprocessor and Computer Architecture" },
        { code: "BIT152", title: "Discrete Structure" },
        { code: "BIT153", title: "Object Oriented Programming" },
        { code: "STA154", title: "Basic Statistics" },
        { code: "ECO155", title: "Economics" },
      ],
    },
    {
      number: 3,
      ordinal: "Third",
      status: "Completed",
      courses: [
        { code: "BIT201", title: "Data Structures and Algorithms" },
        { code: "BIT202", title: "Database Management System" },
        { code: "BIT203", title: "Numerical Methods" },
        { code: "BIT204", title: "Operating Systems" },
        { code: "MGT205", title: "Principles of Management" },
      ],
    },
    {
      number: 4,
      ordinal: "Fourth",
      status: "Completed",
      courses: [
        { code: "BIT251", title: "Web Technology I" },
        { code: "BIT252", title: "Artificial Intelligence" },
        { code: "BIT253", title: "Systems Analysis and Design" },
        { code: "BIT254", title: "Network and Data Communications" },
        { code: "ORS255", title: "Operations Research" },
      ],
    },
    {
      number: 5,
      ordinal: "Fifth",
      status: "Completed",
      courses: [
        { code: "BIT301", title: "Web Technology II" },
        { code: "BIT302", title: "Software Engineering" },
        { code: "BIT303", title: "Information Security" },
        { code: "BIT304", title: "Computer Graphics" },
        { code: "ENG305", title: "Technical Writing" },
      ],
    },
    {
      number: 6,
      ordinal: "Sixth",
      status: "Completed",
      courses: [
        { code: "BIT351", title: "Net-Centric Computing" },
        { code: "BIT352", title: "Database Administration" },
        { code: "BIT353", title: "Management Information System" },
        { code: "RSM354", title: "Research Methodology" },
      ],
      elective: {
        label: "One elective",
        options: [
          { code: "BIT355", title: "Geographical Information System" },
          { code: "BIT356", title: "Multimedia Computing" },
          { code: "BIT357", title: "Wireless Networking" },
          { code: "BIT358", title: "Society and Ethics in IT" },
        ],
      },
    },
    {
      number: 7,
      ordinal: "Seventh",
      status: "Completed",
      courses: [
        { code: "BIT401", title: "Advanced Java Programming" },
        { code: "BIT402", title: "Software Project Management" },
        { code: "BIT403", title: "E-Commerce" },
      ],
      elective: {
        label: "One elective",
        options: [
          { code: "BIT405", title: "DSS and Expert System" },
          { code: "BIT406", title: "Mobile Application Development" },
          { code: "BIT407", title: "Simulation and Modeling" },
          { code: "BIT408", title: "Cloud Computing" },
        ],
      },
      practical: "Plus project work",
    },
    {
      number: 8,
      ordinal: "Eighth",
      status: "In progress",
      courses: [
        { code: "BIT451", title: "Network and System Administration" },
        { code: "BIT452", title: "E-Governance" },
        { code: "BIT454", title: "Data Warehousing and Data Mining" },
      ],
      elective: {
        label: "One elective",
        options: [
          { code: "", title: "Image Processing" },
          { code: "", title: "Introduction to Telecommunications" },
          { code: "", title: "Knowledge Management" },
          { code: "", title: "Network Security" },
        ],
      },
      practical: "Plus the internship",
    },
  ] satisfies Semester[],
};

/* -------------------------------------------------------------------------- */
/*  Story                                                                      */
/* -------------------------------------------------------------------------- */

/** The about page, in paragraphs. Written to be read, not skimmed for keywords. */
export const story = [
  "I am in the last semester of BIT at Bhaktapur Multiple Campus, a four-year programme run by Tribhuvan University's Institute of Science and Technology. It is broad on purpose: C and C++, data structures, databases, networks, operating systems, information security, and a management paper in most semesters.",
  "The three that stuck are data structures and algorithms, computer networks, and network and system administration. They are the papers that explain why something is slow, why a page is unreachable, and why a server falls over at the worst possible moment — which are the questions that actually come up once a project is live.",
  "The web work grew out of wanting to see the coursework in a browser instead of a terminal. That turned into Next.js and TypeScript, PostgreSQL behind it, and WordPress for people who need a site they can edit themselves without calling a developer.",
  "Most of what I know came from shipping rather than from lectures: an encrypted voting platform, a pharmacy finder built for slow connections, portfolio sites for teachers who had never deployed anything. Coursework gives you the vocabulary. A project with a real user tells you whether you understood it.",
  "I live in Lokanthali, Bhaktapur, and I work remotely with teams anywhere. I like small teams and hard problems, and I would rather hand over something honest and unfinished than something polished that does not work.",
];

export interface Role {
  company: string;
  role: string;
  period: string;
  location: string;
  summary: string;
  points: string[];
}

export const experience: Role[] = [
  {
    company: "Freelance and independent work",
    role: "Web developer",
    period: "2024 — now",
    location: "Bhaktapur, Nepal · Remote",
    summary:
      "Building and shipping client projects end to end, usually as the only developer on them, fitted around a full-time degree.",
    points: [
      "Delivered complete products rather than pieces of them — a voting platform, a pharmacy finder, and WordPress builds for clients abroad.",
      "Handled the whole stack myself: the interface, the API, the database schema, and the deploy.",
      "Learned to scope honestly, because a semester does not move for a client deadline.",
    ],
  },
  {
    company: "SmartSites Nepal",
    role: "Mid-level web developer",
    period: "2025 — 2026",
    location: "Bhaktapur, Nepal",
    summary:
      "A year inside an existing team and codebase, which is a different job from building your own project from an empty folder.",
    points: [
      "Built and maintained client WordPress sites — page templates, content structure, and the fixes that only show up after launch.",
      "Worked to someone else's review process and naming, instead of inventing my own on every project.",
      "Learned what production asks for: content the client can edit, pages that survive a plugin update, and handover notes another developer can follow.",
    ],
  },
  {
    company: "Digital product marketing",
    role: "Laptops, desktops and mobile phones",
    period: "2022 — 2024",
    location: "Nepal",
    summary:
      "Two years selling and marketing consumer tech before the web work took over. It is where I learned to explain a technical thing to someone who does not want a lecture.",
    points: [
      "Marketed laptops, desktops and mobile phones — matching a spec sheet to what the customer actually intends to do with it.",
      "Handled product positioning and the questions people ask before buying, in a market where two models often differ by one number.",
      "Watching people decide taught me more about interfaces than any tutorial: they skip what they do not understand, and they are right to.",
    ],
  },
  {
    company: "Bhaktapur Multiple Campus",
    role: "BIT student — 8th semester",
    period: "Final year",
    location: "Bhaktapur, Nepal",
    summary:
      "Tribhuvan University's Bachelor of Information Technology, taught at BMC. Eight semesters of computing fundamentals, with the internship and project work at the end.",
    points: [
      "Coursework in data structures and algorithms, database systems, computer networks, operating systems and information security.",
      "Specialised papers in network and system administration, database administration and data warehousing.",
      "Turned most of the practical work into something deployed and usable, rather than a zip file handed in on the last day.",
    ],
  },
];

/* -------------------------------------------------------------------------- */
/*  Skills                                                                     */
/* -------------------------------------------------------------------------- */

export interface Skill {
  name: string;
  detail: string;
}

export interface SkillGroup {
  name: string;
  summary: string;
  skills: Skill[];
}

export const skillGroups: SkillGroup[] = [
  {
    name: "Foundations from BIT",
    summary:
      "The papers that outlive whatever framework is popular this year. The codes are the TU courses they came from — the full list is on the education page.",
    skills: [
      {
        name: "Data structures and algorithms",
        detail: "BIT201 · arrays, linked lists, stacks, queues, trees, graphs, sorting and searching",
      },
      {
        name: "Computer networks",
        detail: "BIT254 · TCP/IP, routing, error control, the layered model",
      },
      {
        name: "Network and system administration",
        detail: "BIT451 · servers, services, users, permissions, backups",
      },
      {
        name: "Databases",
        detail: "BIT202 · BIT352 · ER modelling, normalisation, SQL, transactions, administration",
      },
      {
        name: "Operating systems and security",
        detail: "BIT204 · BIT303 · scheduling, deadlocks, memory, encryption, authentication",
      },
    ],
  },
  {
    name: "Building the thing",
    summary:
      "The structural half — the APIs, the database, and what happens when something fails at two in the morning.",
    skills: [
      { name: "Web applications", detail: "Next.js · React · TypeScript · Node · REST APIs" },
      { name: "Databases in practice", detail: "PostgreSQL · Neon · schema design · caching" },
      { name: "Testing", detail: "Vitest · Playwright · checks that run before every deploy" },
    ],
  },
  {
    name: "The part you see",
    summary:
      "Interfaces people can use without being taught — including on a phone, and including with a screen reader.",
    skills: [
      { name: "Interface work", detail: "Tailwind CSS · design systems · accessibility" },
      { name: "Motion", detail: "Scroll-driven animation that respects reduced-motion settings" },
      { name: "3D on the web", detail: "Three.js · React Three Fiber · WebGL" },
    ],
  },
  {
    name: "Getting it live",
    summary:
      "Deployment and the plumbing around it. If it only works on my machine, it is not finished.",
    skills: [
      { name: "WordPress", detail: "PHP · custom themes · plugins · WooCommerce" },
      { name: "Servers and the shell", detail: "Linux · SSH · permissions · logs · backups" },
      { name: "Hosting and pipelines", detail: "Vercel · Cloudinary · CI" },
      { name: "Performance and SEO", detail: "Core Web Vitals · semantic HTML · metadata" },
    ],
  },
  {
    name: "Everything else",
    summary:
      "The parts that are not code but decide whether the code was worth writing.",
    skills: [
      { name: "Figuring out what to build", detail: "Prototyping · scoping · honest estimates" },
      { name: "Explaining a product", detail: "Marketing · positioning · copy for non-technical readers" },
      { name: "Writing it down", detail: "Documentation · architecture notes · handover" },
      { name: "Thinking it through", detail: "Edge cases · threat models · what breaks first" },
    ],
  },
];

export const techStack = [
  "Next.js",
  "TypeScript",
  "React",
  "Node.js",
  "PostgreSQL",
  "SQL",
  "Tailwind CSS",
  "PHP",
  "WordPress",
  "Python",
  "FastAPI",
  "Three.js",
  "Java",
  "C",
  "C++",
  "Linux",
  "Git",
  "Neon",
];

/* -------------------------------------------------------------------------- */
/*  How I work                                                                 */
/* -------------------------------------------------------------------------- */

export const values = [
  {
    title: "Clear beats clever",
    body: "If the next person cannot read it in one sitting, I wrote it for myself instead of for them. That is usually a mistake I can fix before anyone else has to.",
  },
  {
    title: "The edges are the product",
    body: "Empty states, error messages, and the half-second after someone clicks. People judge software by what happens when something goes wrong, not when it goes right.",
  },
  {
    title: "I will tell you what is broken",
    body: "I would rather say a thing is slow, unfinished or a bad idea than hide it behind a good demo. It is a worse conversation now and a much better one later.",
  },
  {
    title: "Small teams suit me",
    body: "I do my best work where one developer has to cover a lot of ground and decisions do not need four meetings.",
  },
];

export const principles = [
  "Ask the awkward question early — usually it changes what needs building at all.",
  "Ship something small and real before polishing the big plan.",
  "Get the data model right. Most bugs are a confused shape, not a confused screen.",
  "Measure what people feel, not what is easiest to count.",
  "Leave the code tidier than I found it, with tests where they actually matter.",
];

/* -------------------------------------------------------------------------- */
/*  FAQ                                                                        */
/* -------------------------------------------------------------------------- */

export interface Faq {
  question: string;
  /**
   * Each answer has to stand alone: search engines and AI assistants quote a
   * single paragraph without the page around it, so the answer repeats enough
   * context to still make sense on its own.
   */
  answer: string;
}

export const faqs: Faq[] = [
  {
    question: "Who is Bibash Poudel?",
    answer:
      "Bibash Poudel is a web developer and final-year BIT student at Bhaktapur Multiple Campus, Tribhuvan University, based in Lokanthali, Bhaktapur, Nepal. He builds websites and web applications end to end — the interface, the API behind it, and the database under that — using Next.js, TypeScript and PostgreSQL, and he also builds custom WordPress themes and plugins.",
  },
  {
    question: "What is Bibash Poudel studying?",
    answer:
      "He is in the 8th and final semester of the Bachelor of Information Technology (BIT) at Bhaktapur Multiple Campus, a four-year, eight-semester programme run by Tribhuvan University's Institute of Science and Technology. The degree covers programming in C, C++ and Java, data structures and algorithms, database systems, computer networks, operating systems, information security, and network and system administration, alongside management, economics and research papers.",
  },
  {
    question: "What does Bibash Poudel build?",
    answer:
      "Working web products rather than demos. Recent work includes iVote, a university voting platform where ballots are counted while staying encrypted; Setu, a trilingual newsroom for Nepal and Germany; Transport, a live bus-tracking platform for commuters and operators; and custom WordPress themes and plugins for clients outside Nepal.",
  },
  {
    question: "What technologies does Bibash Poudel use?",
    answer:
      "Mainly Next.js, React, TypeScript and Node.js, with PostgreSQL and Neon for data and Tailwind CSS for interfaces. From the BIT programme he also works in C, C++ and Java, and administers Linux servers as part of the network and system administration paper. He uses Three.js and React Three Fiber for 3D on the web, PHP and WordPress for content-managed sites, and Python with FastAPI where a separate service makes sense.",
  },
  {
    question: "Where is Bibash Poudel based, and does he work remotely?",
    answer:
      "He is based in Lokanthali, Bhaktapur, in the Kathmandu Valley of Nepal, on UTC+05:45, and works remotely with teams anywhere. That offset overlaps a European afternoon and an Australian morning, so there is a usable window on both sides.",
  },
  {
    question: "Is Bibash Poudel available for work?",
    answer:
      "Yes. He is in his final semester, so he is open to junior and mid-level developer roles and freelance projects. Email is the fastest way to reach him, at poudelbibash044@gmail.com, and he usually replies within a day.",
  },
  {
    question: "How much experience does Bibash Poudel have?",
    answer:
      "He has worked in web development since 2024, including a year as a mid-level web developer at SmartSites Nepal in 2025–2026, and before that spent 2022–2024 marketing laptops, desktops and mobile phones. He is completing a BIT at Bhaktapur Multiple Campus, and thirteen shipped projects are written up on this site.",
  },
  {
    question: "What marketing experience does Bibash Poudel have?",
    answer:
      "From 2022 to 2024 he worked in marketing for digital products — laptops, desktops and mobile phones — covering product positioning and the questions customers ask before buying. It is the reason his documentation and interfaces assume the reader is intelligent but in a hurry, not technical.",
  },
  {
    question: "How does Bibash Poudel usually start a project?",
    answer:
      "With questions before code. He works out what the thing actually has to do and where it is likely to break, then ships a small working version early so there is something real to react to, rather than presenting a finished build at the end and hoping it matches what was wanted.",
  },
  {
    question: "Does Bibash Poudel still take WordPress work?",
    answer:
      "Yes. Alongside Next.js and TypeScript applications, he builds custom WordPress themes and plugins — including WooCommerce stores and multi-language sites — for clients who need to edit their own content without a developer involved.",
  },
];
