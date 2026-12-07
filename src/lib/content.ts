export const profile = {
  name: "Bibash Poudel",
  role: "Creative developer",
  location: "Sindhuli, Nepal",
  coordinates: "27.7172° N / 85.4360° E",
  timezone: "UTC+05:45",
  status: "Open to work",
  intro:
    "This is my whole story on one page. I build digital systems that feel a little more human — interfaces with intent, backends that hold their weight, and the unglamorous plumbing that keeps both honest. Scroll, and you'll meet the work, the path, and the person behind it.",
  bio: [
    "I started in WordPress and PHP, learned to love the browser while chasing a single 300ms interaction, and never stopped caring about the last 10% of craft. Today I work across Next.js, TypeScript, and design systems.",
    "Based in Sindhuli, in the hills south of Kathmandu, working with teams everywhere. I like small teams, hard problems, and products where the details are the point.",
    "Most of what I know came from shipping real things — voting platforms, pharmacy logistics, teacher tools, and WordPress builds for people who needed a web presence more than they needed a framework.",
  ],
  email: "poudelbibash044@gmail.com",
  responseWindow: "Usually within 24 hours",
  links: [
    {
      label: "Email",
      value: "poudelbibash044@gmail.com",
      href: "mailto:poudelbibash044@gmail.com",
      note: "Best for professional inquiries",
    },
    {
      label: "GitHub",
      value: "github.com/beebus-builds",
      href: "https://github.com/beebus-builds",
      note: "Code, experiments, side projects",
    },
    {
      label: "LinkedIn",
      value: "linkedin.com/in/bibashpoudel",
      href: "https://linkedin.com/in/bibashpoudel",
      note: "Work history and network",
    },
  ],
};

export interface Project {
  /** Stable anchor, so every project has its own linkable URL. */
  id: string;
  title: string;
  tag: string;
  year: string;
  role: string;
  description: string;
  tech: string[];
  url: string | null;
  repo: string;
  highlights: string[];
}

export const projects: Project[] = [
  {
    title: "iVote — Secure Online Voting",
    tag: "Full-stack · Security",
    year: "2025",
    role: "Full-stack developer & security architecture",
    description:
      "A university election platform with end-to-end encrypted voting using Paillier homomorphic encryption, face verification with blink-based liveness detection, and a full election lifecycle.",
    tech: ["Next.js", "TypeScript", "Python", "FastAPI", "PostgreSQL"],
    url: "https://vote-teal.vercel.app",
    repo: "vote",
    id: "ivote",
    highlights: [
      "Homomorphic encryption lets the server tally votes without ever decrypting a ballot.",
      "Blink-based liveness detection stops deepfake impersonation at the ballot box.",
      "Private keys are erased after tallying, so votes become mathematically impossible to trace.",
    ],
  },
  {
    title: "Pharma Connect",
    tag: "Full-stack",
    year: "2024",
    role: "Developer",
    description:
      "An application that connects patients to their nearest pharmacies, making healthcare logistics accessible through a clean, fast interface built for low-bandwidth users.",
    tech: ["TypeScript", "Next.js", "CSS"],
    url: "https://pharmaconnectnepal.vercel.app",
    repo: "pharma_connect",
    id: "pharma-connect",
    highlights: [
      "Location-aware pharmacy discovery so patients find the nearest open store.",
      "Typed end to end — from API responses to UI state.",
      "Designed for slow connections, common in rural Nepali towns.",
    ],
  },
  {
    title: "Automate — Teacher Portfolios",
    tag: "Full-stack",
    year: "2024",
    role: "Developer",
    description:
      "A platform that lets teachers publish personal portfolio websites without touching web tooling. Opinionated templates, streamlined onboarding, and content-first editing.",
    tech: ["TypeScript", "Next.js", "CSS"],
    url: null,
    repo: "automate",
    id: "automate",
    highlights: [
      "A teacher can go from signup to a published portfolio in one sitting.",
      "Onboarding assumes zero technical background.",
      "Reusable component architecture shared across every template.",
    ],
  },
  {
    title: "Match Day Poster",
    tag: "Automation",
    year: "2024",
    role: "Developer",
    description:
      "Real-time football match tracking with live scores, automated Facebook posting, score predictions, multi-league support, and team profiles under a glassmorphism UI.",
    tech: ["Python", "Flask", "JavaScript", "HTML", "CSS"],
    url: null,
    repo: "Automated-Posts",
    id: "match-day-poster",
    highlights: [
      "Match-day posters post themselves to Facebook at the final whistle.",
      "Interactive score predictions before kickoff.",
      "Multi-league support with per-team profiles.",
    ],
  },
  {
    title: "Nico Paz WordPress Theme",
    tag: "WordPress",
    year: "2025",
    role: "WordPress developer",
    description:
      "A custom WordPress theme for Argentine footballer Nico Paz: Tailwind CSS styling, WooCommerce integration, Polylang multi-language support, dark mode, and a responsive bento gallery.",
    tech: ["PHP", "WordPress", "JavaScript", "Tailwind CSS", "WooCommerce"],
    url: null,
    repo: "nico_paz",
    id: "nico-paz-theme",
    highlights: [
      "Bento grid gallery that holds up from phone to desktop.",
      "Bilingual Spanish and English audiences via Polylang.",
      "WooCommerce-ready for merchandise, with a polished dark mode.",
    ],
  },
  {
    title: "Himalayan Plugin",
    tag: "WordPress · Tooling",
    year: "2025",
    role: "WordPress plugin developer",
    description:
      "A WordPress plugin that packages the technical audit fixes I kept applying by hand — optimization, compliance, and maintenance routines behind one clean admin screen.",
    tech: ["PHP", "WordPress", "JavaScript", "CSS"],
    url: null,
    repo: "himalayan-plugin",
    id: "himalayan-plugin",
    highlights: [
      "Automates repetitive fixes that otherwise take hours across a fleet of sites.",
      "Reads like a checklist, not a config panel, for non-technical owners.",
      "Safe defaults with every routine individually toggleable.",
    ],
  },
];

export interface Role {
  company: string;
  role: string;
  period: string;
  location: string;
  points: string[];
}

export const experience: Role[] = [
  {
    company: "Freelance / Independent",
    role: "Creative developer & full-stack engineer",
    period: "2024 — Present",
    location: "Sindhuli, Nepal · Remote",
    points: [
      "Shipped client products end to end: voting platforms, pharmacy logistics, and WordPress builds for international brands.",
      "Own the whole stack — Next.js front ends, typed APIs, Postgres schemas, and Vercel deployments.",
      "Partner with small teams where one developer has to mean a full department.",
    ],
  },
  {
    company: "University — BSc Computing",
    role: "Student developer, campus tools club",
    period: "2022 — 2026",
    location: "Kathmandu, Nepal",
    points: [
      "Led the build of iVote, an encrypted online voting platform used in campus elections.",
      "Mentored juniors on TypeScript, Git workflows, and not fearing the terminal.",
      "Turned coursework into production: every project shipped with a real deploy, not a zip file.",
    ],
  },
  {
    company: "Early web experiments",
    role: "Self-taught WordPress & PHP",
    period: "2020 — 2022",
    location: "Sindhuli, Nepal",
    points: [
      "Built theme and plugin sites for local businesses and shipped my first custom WordPress theme.",
      "Learned performance, SEO, and accessibility the hard way — by breaking real sites.",
      "Discovered that good software is 30% code and 70% asking the right question.",
    ],
  },
];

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
    name: "Systems",
    summary:
      "The unglamorous half: typed APIs, schemas, caching, and failure paths that still hold up on a bad day.",
    skills: [
      { name: "Full-stack systems", detail: "Next.js · React · TypeScript · Node · REST" },
      { name: "Data & infrastructure", detail: "PostgreSQL · Neon · schema design · caching" },
      { name: "Testing & reliability", detail: "Vitest · Playwright · CI gating" },
    ],
  },
  {
    name: "Interface",
    summary:
      "Pixels with intent — accessible components, considered motion, and layouts that survive a phone screen.",
    skills: [
      { name: "Interface engineering", detail: "Tailwind · design systems · accessibility" },
      { name: "Motion & interaction", detail: "Scroll choreography · reduced-motion aware" },
      { name: "3D & realtime", detail: "Three.js · React Three Fiber · WebGL" },
    ],
  },
  {
    name: "Platform",
    summary:
      "Deployment, databases, and the plumbing between them. If it only works on my machine, it is not finished.",
    skills: [
      { name: "WordPress engineering", detail: "PHP · WooCommerce · custom themes · plugins" },
      { name: "Serverless & edge", detail: "Vercel · Cloudinary · CI pipelines" },
      { name: "Performance & SEO", detail: "Core Web Vitals · semantic markup · metadata" },
    ],
  },
  {
    name: "Craft",
    summary:
      "The last ten percent: prototype, sharpen, and delete the clever bit that nobody needed.",
    skills: [
      { name: "Creative direction", detail: "Concept · prototyping · interaction storytelling" },
      { name: "Technical writing", detail: "Docs · architecture notes · teaching what I build" },
      { name: "Product thinking", detail: "Threat models · edge cases · honest constraints" },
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

export const values = [
  {
    title: "Clarity over cleverness",
    body: "The best abstraction is usually the one the next person can read in one sitting.",
  },
  {
    title: "Craft at the edges",
    body: "Empty states, error messages, and the 300ms after a click are part of the product.",
  },
  {
    title: "Honest constraints",
    body: "I would rather say what is slow or unfinished than hide it behind a demo.",
  },
  {
    title: "Small teams, big ownership",
    body: "The places where one developer has to mean a full department are where I do my best work.",
  },
];

export const principles = [
  "Ask the awkward question early — the one that changes what needs building.",
  "Ship something small and real before polishing the grand plan.",
  "Keep the data model honest; most bugs are a confused shape, not a confused screen.",
  "Measure the thing users feel, not the thing that is easiest to count.",
  "Leave the repo cleaner than I found it, with tests where they matter.",
];

export interface Faq {
  question: string;
  /**
   * Answers lead with the fact and stay self-contained, because an answer
   * engine quotes one paragraph without the surrounding page.
   */
  answer: string;
}

export const faqs: Faq[] = [
  {
    question: "Who is Bibash Poudel?",
    answer:
      "Bibash Poudel is a creative full-stack developer based in Sindhuli, Nepal. He builds web products end to end — Next.js and TypeScript front ends, typed APIs, PostgreSQL schemas and custom WordPress themes and plugins — for small teams and independent clients.",
  },
  {
    question: "What does Bibash Poudel build?",
    answer:
      "Production web applications and sites. Recent work includes iVote, a university election platform using Paillier homomorphic encryption and blink-based liveness detection; Pharma Connect, a pharmacy-finding app built for low-bandwidth users; and custom WordPress themes and plugins for international clients.",
  },
  {
    question: "What technologies does Bibash Poudel use?",
    answer:
      "Next.js, React, TypeScript and Node.js on the application side; PostgreSQL and Neon for data; Tailwind CSS and design systems for interface work; Three.js and React Three Fiber for 3D; and PHP, WordPress and WooCommerce for content-managed sites. Python and FastAPI where a service calls for them.",
  },
  {
    question: "Where is Bibash Poudel based, and does he work remotely?",
    answer:
      "He is based in Sindhuli, Nepal, in the hills south of Kathmandu, on UTC+05:45, and works remotely with teams anywhere. Nepal's offset overlaps a European working day in the afternoon and an Australian one in the morning.",
  },
  {
    question: "Is Bibash Poudel available for freelance or full-time work?",
    answer:
      "Yes. He is currently open to work, taking on both freelance projects and full-time roles. The fastest way to reach him is email at poudelbibash044@gmail.com, and he usually replies within 24 hours.",
  },
  {
    question: "How much experience does Bibash Poudel have?",
    answer:
      "He has been building for the web since 2020, starting with self-taught WordPress and PHP work for local businesses, and has worked as an independent full-stack developer since 2024 alongside a BSc in Computing. Six shipped projects are documented on this page.",
  },
];
