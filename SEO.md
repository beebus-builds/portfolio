# Search, answer engines, and what still needs doing by hand

The goal: searching **"Bibash Poudel"** returns this site.

## What the site already does

**On-page**

- `src/lib/site.ts` is the single source for the public URL, description and
  keywords. The URL is a constant, not an environment variable: the site
  answers on more than one Vercel hostname, and pointing the canonical tag at
  the wrong one is what made Search Console reject the sitemap with "URL not
  allowed". Every copy now points at `devbibash.vercel.app`, so duplicates
  consolidate into the verified property.
- Title, meta description, canonical, Open Graph and Twitter card are set in
  `src/app/layout.tsx`. The description leads with name, role, stack and
  place, and stays under ~155 characters so it is shown whole.
- `/robots.txt`, `/sitemap.xml` and `/manifest.webmanifest` are generated
  routes. Robots allows everything, including answer-engine crawlers. The
  sitemap lists all thirteen pages with graded priorities, because a sitemap
  claiming everything is equally important tells a crawler nothing.
- `/opengraph-image` and `/icon` are generated at build time, so the link
  preview and favicon never drift from the palette.
- One `h1` (the name), one `h2` per section, `h3` per project and per FAQ.
- The site is multi-page: `/about`, `/work`, `/experience`, `/skills`, `/faq`,
  `/contact`, and one page per project at `/work/<slug>`. Each page targets
  one subject with its own title, description and canonical, which is what
  lets a search for a project name land on that project rather than on a
  paragraph buried in a long scroll.
- Every project has its own URL (`/work/ivote`, `/work/pharma-connect`, …) and
  its own `CreativeWork` node, sharing one `@id` with the node on the home
  page so the two describe a single thing rather than two.
- Breadcrumbs appear on every inner page, as visible navigation and as
  `BreadcrumbList` markup, so results show the site's shape rather than a
  bare URL.
- The footer carries the whole site on every page, so a visitor arriving from
  a search result is one click from anything, and a crawler gets the complete
  link graph from any URL.
- Body copy cross-links to the pages it mentions, and link text names its
  destination ("Read about iVote") rather than "click here".
- The whole page is server-rendered: all the text is in the HTML, with no
  JavaScript and no WebGL required to read it.

**Answer engines (AEO)**

- A visible FAQ page at `/faq` answers the questions people actually ask —
  who he is, what he builds, what he uses, where he is, and whether he is
  free. The `FAQPage` markup lives on that same URL, which is what search
  engines require and what stops the markup drifting from the page.
  Visible matters: Google dropped rich results for FAQ markup that is not on
  the page, and answer engines quote text they can see.
- Each answer is self-contained and leads with the fact, because an engine
  lifts one paragraph without the surrounding page.

**Generative engines (GEO)**

- `src/components/structured-data.tsx` emits one JSON-LD `@graph` where nodes
  reference each other by `@id`: the `Person` is what the `WebSite` is about
  and who authored every `CreativeWork`. That is what lets an engine resolve
  "Bibash Poudel" to one entity rather than several unrelated mentions.
- `sameAs` ties the GitHub and LinkedIn profiles to the same person.
- A `SiteNavigationElement` node lists the main pages, so an engine can offer
  them as sublinks under the homepage result instead of guessing.
- `public/llms.txt` carries a page map, so a model that fetches it can cite
  the right URL for a given question rather than always citing the homepage.
- `public/llms.txt` is a plain-text summary — facts, projects with outcomes,
  stack, availability — for models that fetch it.

## What has to be done by you

None of this can be done from the repository.

### 1. Verify and submit (do this first)

1. Deploy, so `/google16490a921d5328f2.html` is live. That file is already in
   `public/` — **do not rename or delete it**, Google re-checks it.
2. In [Search Console](https://search.google.com/search-console), finish
   verification, then **Sitemaps → submit** `sitemap.xml`.
3. **URL Inspection → Request indexing** for the homepage. This is usually
   the difference between "indexed next week" and "indexed in a month".
4. Yahoo does not run its own index — it is served by Bing. Sign in to
   [Bing Webmaster Tools](https://www.bing.com/webmasters) and use *Import
   from Google Search Console*, which carries the verification across.

### 2. Make the name resolve to one person (off-page)

Ranking for your own name is an identity problem, not a keyword one. Search
engines need corroboration that the same person owns these profiles:

- **GitHub** — put `https://devbibash.vercel.app` in the profile website
  field, and in your profile README.
- **LinkedIn** — add it to the *Website* field in the contact panel.
- Any other profile you keep (X, Dev.to, Hashnode, Stack Overflow, Behance,
  university page) — same URL, same name spelling, same role wording.

Consistency is the signal. "Bibash Poudel, creative developer, Sindhuli,
Nepal" everywhere beats a different phrasing on each site. Those links are
also the `sameAs` list in `src/lib/site.ts` — keep the two in step.

### 3. Earn a few real citations

A new domain with no inbound links takes time regardless of markup. The
honest options:

- Publish the deep-dive you can already write: the homomorphic encryption in
  iVote, or the liveness detection, as a post on Dev.to or Hashnode linking
  back here. Technical write-ups attract exactly the links that matter.
- Submit the WordPress plugin work where its audience already is.
- Ask the clients you have built for to credit the site in their footer.

Avoid paid link schemes and directory blasts — they are what Google's link
spam policy targets, and they are a liability, not a shortcut.

## Expectations

Indexing a brand-new site typically takes days to a few weeks after you
request it. Once indexed, an uncommon personal name with no competing public
figure usually ranks first quickly, because the entity graph above has no
rival. What markup cannot do is make it instant, and nothing here guarantees
a position — treat anyone who promises one with suspicion.

## Checking your work

- Rich results: <https://search.google.com/test/rich-results>
- Schema graph: <https://validator.schema.org/>
- Social preview: paste the URL into LinkedIn's Post Inspector
- Live files: `/robots.txt`, `/sitemap.xml`, `/llms.txt`, `/opengraph-image`
