import { projectBySlug } from "./content";

/**
 * Field notes: the problems behind the projects, written for the people who
 * have the same problem and are looking for someone who has solved it before.
 *
 * Body text uses a tiny inline-link syntax — [label](/path) — so links to
 * project pages, other notes and the contact page live with the prose instead
 * of being a separate, easily forgotten list. The renderer is in
 * `src/components/writing/prose.tsx`.
 */
export type Block =
  | { type: "p"; text: string }
  | { type: "h2"; text: string }
  | { type: "list"; items: string[] }
  | { type: "callout"; text: string }
  | { type: "image"; src: string; alt: string; caption: string };

export interface WritingPost {
  slug: string;
  title: string;
  /** Short enough to be the description in a search result. */
  lede: string;
  /** Full ISO timestamp, used verbatim in datePublished and dateModified. */
  publishedAt: string;
  updatedAt?: string;
  readingMinutes: number;
  category: string;
  tags: string[];
  image: string;
  imageAlt: string;
  /** The project this note grows out of. Drives the "built as part of" link. */
  projectSlug: string;
  /** Slugs of other notes, so every page links to two more. */
  related: string[];
  blocks: Block[];
}

export const posts: WritingPost[] = [
  {
    slug: "counting-encrypted-votes-without-reading-ballots",
    title: "Counting encrypted votes without reading a single ballot",
    lede: "How iVote adds ballots together while they stay sealed — and why destroying the key matters more than the algorithm.",
    publishedAt: "2026-09-14T09:15:00+05:45",
    readingMinutes: 7,
    category: "Security",
    tags: ["Paillier encryption", "Next.js", "FastAPI", "elections"],
    image: "/images/writing/encrypted-voting.svg",
    imageAlt: "Diagram of encrypted ballots being added together into one encrypted total without being decrypted.",
    projectSlug: "ivote",
    related: ["nearest-pharmacy-on-a-slow-connection", "repeatable-wordpress-audit-fixes"],
    blocks: [
      {
        type: "p",
        text: "A campus election looks simple from the outside: a list of candidates, a button, a result. The hard part is the promise underneath it — that nobody, including the person running the server, can connect my vote back to me. The [iVote project](/work/ivote) exists to keep that promise, and the design decision that matters most is not the encryption. It is what happens to the key afterwards.",
      },
      { type: "h2", text: "The two questions that decide the design" },
      {
        type: "p",
        text: "Every voting system fails or holds up on two questions. Can anyone see how I voted? And can anyone vote twice as me? A paper ballot answers the first with a private booth and the second with a marked name. Moving that online without a booth means the cryptography has to do both jobs, and a system that only answers one is not a voting system — it is a form with extra steps.",
      },
      {
        type: "p",
        text: "I started with the assumption that the server is curious. Not malicious in a dramatic way, just able to read anything it stores. If a ballot is ever in the database in plain text, that assumption is enough to break the promise. So the server never gets a plain ballot at all.",
      },
      { type: "h2", text: "Add the ciphertexts, not the votes" },
      {
        type: "p",
        text: "Paillier homomorphic encryption has one useful property: multiply two encrypted numbers and you get an encryption of their sum. That is the whole trick. Each ballot is encrypted on its way in, the server multiplies the ciphertexts, and the result is an encrypted total. Only after the polls close is that single total decrypted — never an individual vote.",
      },
      {
        type: "image",
        src: "/images/writing/encrypted-voting.svg",
        alt: "Encrypted ballots flowing into a counting box and emerging as one encrypted total; the key is shown being destroyed after the count.",
        caption: "The server combines sealed ballots. It never holds a readable vote, and it never holds the private key at the same time as the ballots.",
      },
      {
        type: "list",
        items: [
          "Each choice is encrypted before it leaves the browser.",
          "The server records ciphertexts and multiplies them into a running total.",
          "Blink detection at sign-in stops a held-up photograph from casting a vote.",
          "The private key is destroyed after the count, not filed away 'just in case'.",
        ],
      },
      {
        type: "p",
        text: "That last line is the one people ask about. If you keep the key, a future compromise — or a future owner — can go back and unpick the election. Deleting it is irreversible, which is exactly the point. It is also uncomfortable: there is no recovery path if the count goes wrong. That discomfort is the feature.",
      },
      { type: "callout", text: "Privacy is not a setting you add at the end. It is a constraint on where the data is allowed to exist, at every step." },
      { type: "h2", text: "Identity is the harder half" },
      {
        type: "p",
        text: "Encrypting a ballot does not prove the voter is who they say they are. Face verification with blink detection handles the common shortcut of holding a photo to a webcam, but it is a mitigation, not magic. I treat the identity check and the vote as deliberately separate systems: one decides whether you may vote, the other decides what you voted, and neither can read the other's data.",
      },
      {
        type: "p",
        text: "The rest of the platform — creating an election, registering voters, opening and closing the ballot, publishing results — matters because a cryptographically perfect vote that nobody can administer is useless. If you are weighing a similar problem, the full build and the trade-offs are on the [project page](/work/ivote), and the [contact page](/contact) is the fastest way to ask me about yours.",
      },
    ],
  },
  {
    slug: "nearest-pharmacy-on-a-slow-connection",
    title: "Finding the nearest open pharmacy on a slow connection",
    lede: "What Pharma Connect taught me about building for the moment someone needs an answer, not a dashboard.",
    publishedAt: "2026-10-02T18:40:00+05:45",
    readingMinutes: 6,
    category: "Product engineering",
    tags: ["TypeScript", "Next.js", "mobile web", "healthcare"],
    image: "/images/writing/pharmacy-map.svg",
    imageAlt: "Map-style diagram of a phone finding the nearest of several pharmacy markers on a slow mobile connection.",
    projectSlug: "pharma-connect",
    related: ["a-website-in-one-sitting", "counting-encrypted-votes-without-reading-ballots"],
    blocks: [
      {
        type: "p",
        text: "In a smaller Nepali town, finding out which pharmacy is open and has what you need usually means phoning around or walking there. The information exists; it just is not anywhere you can search. [Pharma Connect](/work/pharma-connect) answers one question — where do I go right now — and almost every design decision came from taking that question literally.",
      },
      { type: "h2", text: "Location first, not location as a filter" },
      {
        type: "p",
        text: "Most apps treat location as a setting you configure. Someone looking for medicine at dusk is not configuring anything. The app opens, asks for location once, and leads with the nearest open options. Nothing between the person and the answer gets to be a preference panel.",
      },
      {
        type: "image",
        src: "/images/writing/pharmacy-map.svg",
        alt: "A phone marker connected to the nearest pharmacy pins, with a narrow data pipe feeding only the essential result list.",
        caption: "The shortest path from 'I need this' to 'go here'. Everything else is a detail.",
      },
      { type: "h2", text: "Slow is a requirement, not a device problem" },
      {
        type: "p",
        text: "A lot of the people this is for are on mobile data in places where it is genuinely slow. That changes what 'done' means. Small pages, light images and no client-side work that could wait for the server are not polish — they are the difference between an answer and a blank screen. I measure whether the useful part arrives, not whether the whole bundle finished.",
      },
      {
        type: "list",
        items: [
          "The first screen contains the result, not a loading identity for a result.",
          "Types run from the database to the button, so a changed API response fails at build time instead of on a patient's phone.",
          "Images are sized for the screen that will actually show them.",
        ],
      },
      {
        type: "p",
        text: "End-to-end typing gets less attention than a new framework, but on a project like this it does more work than any amount of UI polish. When the shape of a response changes, I want to hear about it in a terminal, not from someone standing outside a closed pharmacy.",
      },
      {
        type: "p",
        text: "The same instinct shows up in the [teacher portfolio tool](/writing/a-website-in-one-sitting): remove choices, make the common path fast, and let the technology disappear. If you are building something where the answer has to arrive quickly, I would enjoy hearing the constraints — [say hello](/contact).",
      },
    ],
  },
  {
    slug: "a-website-in-one-sitting",
    title: "A website in one sitting, for people who never wanted a website",
    lede: "How removing choices, not adding features, let a teacher publish a portfolio without learning a page builder.",
    publishedAt: "2026-10-21T08:30:00+05:45",
    readingMinutes: 5,
    category: "Product engineering",
    tags: ["Next.js", "onboarding", "design systems", "education"],
    image: "/images/writing/one-sitting.svg",
    imageAlt: "Flow from a teacher's details to a published portfolio page, with templates and shared components in between.",
    projectSlug: "automate",
    related: ["nearest-pharmacy-on-a-slow-connection", "repeatable-wordpress-audit-fixes"],
    blocks: [
      {
        type: "p",
        text: "Teachers kept asking for a simple site to show their work. Every existing answer either cost money every month or assumed they would happily learn a page builder. Most of them wanted to type their name and have a website exist. The [Automate project](/work/automate) started from that plain statement rather than from a feature list.",
      },
      { type: "h2", text: "A blank canvas is where people stop" },
      {
        type: "p",
        text: "Giving someone total freedom sounds generous. In practice, a blank canvas asks dozens of questions they did not come to answer: which layout, which font, what goes where. I replaced that with a few opinionated templates. Fewer choices meant people actually finished, which is the only metric that matters at that stage.",
      },
      {
        type: "image",
        src: "/images/writing/one-sitting.svg",
        alt: "A teacher's name and work feeding into one of three templates, then a shared component library, then a live site.",
        caption: "Three templates, one component library, one published site. The choices are made before the user arrives.",
      },
      { type: "h2", text: "Write for the person, not the release notes" },
      {
        type: "p",
        text: "The onboarding assumes no technical background at all. No mention of deploy, no environment setup, no jargon that makes someone feel they have missed a step. That copy is part of the product: it is what turns a signup into a published page. It is the same thinking behind the [FAQ on this site](/faq) — answer the question before the visitor has to work out how to ask it.",
      },
      {
        type: "callout",
        text: "The easiest product to use is the one that never asks a question the user did not have to begin with.",
      },
      { type: "h2", text: "One library behind every template" },
      {
        type: "p",
        text: "The templates look different but share a component library. A fix to a button, a form or a spacing rule happens once and lands everywhere. That is less glamorous than designing a new template, and it is the reason the thing stays maintainable after launch. It is the same argument I make about [repeatable audit fixes](/writing/repeatable-wordpress-audit-fixes): solve a class of problem once instead of solving it again on every project.",
      },
      {
        type: "p",
        text: "If you are building a tool for people who are not technical, the useful question is not 'what can they customise' but 'what can they safely ignore'. I am happy to talk it through — [get in touch](/contact).",
      },
    ],
  },
  {
    slug: "posters-that-publish-themselves",
    title: "The poster that posts itself at full time",
    lede: "A small automation that removed ten minutes of manual work after every football match — and what it taught me about picking problems.",
    publishedAt: "2026-11-06T20:10:00+05:45",
    readingMinutes: 5,
    category: "Automation",
    tags: ["Python", "Flask", "automation", "football"],
    image: "/images/writing/poster-automation.svg",
    imageAlt: "A final whistle feeding live score data into a generated poster which posts itself to Facebook.",
    projectSlug: "match-day-poster",
    related: ["repeatable-wordpress-audit-fixes", "a-website-in-one-sitting"],
    blocks: [
      {
        type: "p",
        text: "Someone was making match graphics by hand after every game. Open the design file, type the score, export, upload, repeat — roughly ten minutes, several times a week, indefinitely. [Match Day Poster](/work/match-day-poster) is the automation that removed that job entirely. It is my favourite kind of project: small, specific, and permanently done.",
      },
      { type: "h2", text: "Start with the data that already exists" },
      {
        type: "p",
        text: "Live scores and fixtures were already available across several leagues. That changed the problem from 'design a poster' to 'turn a result into a poster and send it somewhere'. Once the result is structured data, the layout is a template and the publishing step is an API call. Nothing needs a person in the loop.",
      },
      {
        type: "image",
        src: "/images/writing/poster-automation.svg",
        alt: "A final whistle icon leading to a score feed, a generated poster card, and an automatic Facebook post.",
        caption: "Final whistle in, finished post out. The manual step was the part worth deleting.",
      },
      {
        type: "p",
        text: "Because the data was already there, two extra features were nearly free: predictions before kickoff, and a profile page for each team. I added them after the core loop worked, not before. Automating the wrong thing thoroughly is still the wrong thing.",
      },
      { type: "h2", text: "Small problems are good problems" },
      {
        type: "p",
        text: "This will not appear in a list of impressive technical achievements. It uses ordinary tools. But it gave a person back ten minutes after every match, forever, and it never asks to be maintained. I take that trade happily — the same one that led to the [WordPress plugin](/writing/repeatable-wordpress-audit-fixes).",
      },
      {
        type: "list",
        items: [
          "The trigger is an event that already happens, not a schedule somebody has to remember.",
          "The output needs no review because the input is already authoritative.",
          "Success is measured by a task no longer existing, not by features shipped.",
        ],
      },
      {
        type: "p",
        text: "If there is a repetitive job in your team that everyone has stopped noticing, that is usually the cheapest place to start. Describe it to me on the [contact page](/contact) and I will tell you honestly whether it is worth automating.",
      },
    ],
  },
  {
    slug: "repeatable-wordpress-audit-fixes",
    title: "I turned my WordPress audit checklist into a plugin",
    lede: "The same fixes kept turning up on every site. Here is why I stopped doing them by hand and what I refused to automate.",
    publishedAt: "2026-11-24T11:05:00+05:45",
    updatedAt: "2026-12-01T10:00:00+05:45",
    readingMinutes: 6,
    category: "WordPress",
    tags: ["WordPress", "PHP", "tooling", "maintenance"],
    image: "/images/writing/plugin-audit.svg",
    imageAlt: "A checklist of WordPress audit items being turned into one plugin screen with individual switches.",
    projectSlug: "himalayan-plugin",
    related: ["a-website-in-one-sitting", "posters-that-publish-themselves"],
    blocks: [
      {
        type: "p",
        text: "Every WordPress audit turned up the same list: the same performance settings, the same compliance gaps, the same maintenance jobs nobody had run. I was doing identical work on site after site and charging for my time instead of solving it once. [Himalayan Plugin](/work/himalayan-plugin) is that list turned into something a site owner can use themselves.",
      },
      { type: "h2", text: "Automate what is repeated, not everything imaginable" },
      {
        type: "p",
        text: "The first draft was too ambitious. I wrote down every fix that exists and immediately cut most of it. The plugin only does the things I actually repeat — the ones where I could predict the outcome before I started. A clever fix nobody asked for is a new way to break someone else's site.",
      },
      {
        type: "image",
        src: "/images/writing/plugin-audit.svg",
        alt: "A paper checklist with four items becoming a WordPress admin screen of individually switchable routines.",
        caption: "The interface is a checklist, not a control panel. Every item can be read before it is switched on.",
      },
      { type: "h2", text: "It has to read like a checklist" },
      {
        type: "p",
        text: "A site owner should be able to look at the screen and understand what each routine does. So the plugin reads like a list of plain statements rather than a wall of settings, with safe defaults and every routine individually switchable. That constraint shaped the code more than any performance target did.",
      },
      {
        type: "callout",
        text: "Somebody else's site is not the place to be clever. Safe defaults and an obvious undo are features.",
      },
      {
        type: "p",
        text: "The result is hours of repeated manual work per site reduced to reading a list and deciding what to turn on. It is the same principle as the [poster automation](/writing/posters-that-publish-themselves) and the [teacher portfolio tool](/writing/a-website-in-one-sitting): find the part you keep doing, then make it happen once.",
      },
      {
        type: "p",
        text: "If your WordPress site has been 'fine for years' and you suspect the maintenance has quietly stopped, that is a common starting point for a conversation. [Tell me what you are running](/contact) and I will tell you what I would check first.",
      },
    ],
  },
];

export function postBySlug(slug: string) {
  return posts.find((post) => post.slug === slug);
}

export function relatedPosts(post: WritingPost) {
  return post.related
    .map((slug) => postBySlug(slug))
    .filter((entry): entry is WritingPost => Boolean(entry));
}

export function projectFor(post: WritingPost) {
  return projectBySlug(post.projectSlug);
}

/** Fixed-time-zone display: the moment is part of the metadata, not a guess. */
export function formatPostDate(iso: string) {
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Kathmandu",
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  }).format(new Date(iso)) + " NPT";
}
