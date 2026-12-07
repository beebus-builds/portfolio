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
  role: "Full-stack developer",
  location: "Sindhuli, Nepal",
  coordinates: "27.7172° N / 85.4360° E",
  timezone: "UTC+05:45",
  status: "Open to work",

  /** The home page's opening line. One sentence, no jargon. */
  intro:
    "I build websites and web apps — the part you click and the part that keeps it running. I work from Sindhuli in Nepal, with teams anywhere.",

  /** A slightly longer version, for pages that need a second breath. */
  summary:
    "I have been building for the web since 2020. These days that mostly means Next.js and TypeScript on the front, typed APIs and PostgreSQL behind them, and custom WordPress work when a client needs to edit their own site.",

  email: "poudelbibash044@gmail.com",
  responseWindow: "I usually reply within a day",

  links: [
    {
      label: "Email",
      value: "poudelbibash044@gmail.com",
      href: "mailto:poudelbibash044@gmail.com",
      note: "The best way to reach me. I read everything.",
    },
    {
      label: "GitHub",
      value: "github.com/beebus-builds",
      href: "https://github.com/beebus-builds",
      note: "The code behind most of the projects on this site.",
    },
    {
      label: "LinkedIn",
      value: "linkedin.com/in/bibashpoudel",
      href: "https://linkedin.com/in/bibashpoudel",
      note: "Work history, and where recruiters usually find me.",
    },
  ],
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
    url: "https://pharmaconnectnepal.vercel.app",
    repo: "pharma_connect",
    highlights: [
      "Finds the nearest open pharmacy from your location.",
      "Typed from the database to the button, so bad data is caught early.",
      "Built light on purpose, for slow rural connections.",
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
    url: null,
    repo: "nico_paz",
    highlights: [
      "A bento gallery that holds its shape on any screen.",
      "Spanish and English treated as equals, through Polylang.",
      "WooCommerce for merchandise, plus a proper dark mode.",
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
/*  Story                                                                      */
/* -------------------------------------------------------------------------- */

/** The about page, in paragraphs. Written to be read, not skimmed for keywords. */
export const story = [
  "I grew up in Sindhuli, in the hills a few hours south of Kathmandu. I got into this the ordinary way: I wanted a website, I found WordPress, and I broke it. Then I broke it again on purpose to find out why the first time happened.",
  "PHP came next, then the browser, and that is where I got stuck in the good way. I once spent the better part of a week on a single interaction that lasted 300 milliseconds. Nobody asked me to. I still think it was worth it, and most of what I believe about building things comes from that week.",
  "These days I work mostly in Next.js and TypeScript, with PostgreSQL behind it, and I still take WordPress work — partly because I am good at it, and partly because a lot of people need a site they can edit themselves more than they need a framework.",
  "Almost everything I know came from shipping real things for real people rather than from a course. An encrypted voting platform. An app for finding a pharmacy. Portfolio sites for teachers who had never deployed anything. Each one taught me something a tutorial would have skipped.",
  "I work remotely with teams anywhere. I like small teams and hard problems, and I am happiest somewhere the details are actually the point.",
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
    role: "Full-stack developer",
    period: "2024 — now",
    location: "Sindhuli, Nepal · Remote",
    summary:
      "Building and shipping client projects end to end, usually as the only developer on them.",
    points: [
      "Delivered complete products rather than pieces of them — voting platforms, pharmacy logistics, and WordPress builds for clients abroad.",
      "Handled the whole stack myself: the interface, the API, the database schema, and the deploy.",
      "Worked with small teams where one developer has to cover what a department normally would.",
    ],
  },
  {
    company: "BSc Computing",
    role: "Student developer, campus tools club",
    period: "2022 — 2026",
    location: "Kathmandu, Nepal",
    summary:
      "Studying, and turning coursework into things that actually ran somewhere.",
    points: [
      "Led the build of iVote, the encrypted voting platform now used for campus elections.",
      "Helped juniors get comfortable with TypeScript, Git and the terminal.",
      "Made a habit of deploying every project properly instead of handing in a zip file.",
    ],
  },
  {
    company: "Early web work",
    role: "Self-taught WordPress and PHP",
    period: "2020 — 2022",
    location: "Sindhuli, Nepal",
    summary: "Learning in public, on sites that belonged to other people.",
    points: [
      "Built themes and plugin-based sites for local businesses, including my first custom WordPress theme.",
      "Learned performance, SEO and accessibility by getting them wrong on live sites first.",
      "Worked out that most of the job is asking the right question before writing anything.",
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
    name: "Building the thing",
    summary:
      "The structural half — the APIs, the database, and what happens when something fails at two in the morning.",
    skills: [
      { name: "Web applications", detail: "Next.js · React · TypeScript · Node · REST APIs" },
      { name: "Databases", detail: "PostgreSQL · Neon · schema design · caching" },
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
  "Tailwind CSS",
  "PHP",
  "WordPress",
  "Three.js",
  "Python",
  "FastAPI",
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
      "Bibash Poudel is a full-stack web developer based in Sindhuli, Nepal. He builds websites and web applications end to end — the interface, the API behind it, and the database under that — using Next.js, TypeScript and PostgreSQL, and he also builds custom WordPress themes and plugins.",
  },
  {
    question: "What does Bibash Poudel build?",
    answer:
      "Working web products rather than demos. Recent work includes iVote, a university voting platform where ballots are counted while staying encrypted; Pharma Connect, an app for finding the nearest stocked pharmacy on a slow connection; and custom WordPress themes and plugins for clients outside Nepal.",
  },
  {
    question: "What technologies does Bibash Poudel use?",
    answer:
      "Mainly Next.js, React, TypeScript and Node.js, with PostgreSQL and Neon for data and Tailwind CSS for interfaces. He uses Three.js and React Three Fiber for 3D on the web, PHP and WordPress for content-managed sites, and Python with FastAPI where a separate service makes sense.",
  },
  {
    question: "Where is Bibash Poudel based, and does he work remotely?",
    answer:
      "He is based in Sindhuli, Nepal, in the hills south of Kathmandu, on UTC+05:45, and works remotely with teams anywhere. That offset overlaps a European afternoon and an Australian morning, so there is a usable window on both sides.",
  },
  {
    question: "Is Bibash Poudel available for freelance or full-time work?",
    answer:
      "Yes. He is open to both freelance projects and full-time roles. Email is the fastest way to reach him, at poudelbibash044@gmail.com, and he usually replies within a day.",
  },
  {
    question: "How much experience does Bibash Poudel have?",
    answer:
      "He has been building for the web since 2020, starting with self-taught WordPress and PHP work for local businesses, and has worked as an independent full-stack developer since 2024 while completing a BSc in Computing. Six shipped projects are written up on this site.",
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
