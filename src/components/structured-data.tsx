import { education, experience, profile, projects, skillGroups } from "@/lib/content";
import { absolute, profiles, site, siteUrl } from "@/lib/site";
import { posts } from "@/lib/writing";

/** The site's top-level pages, in the order the navigation lists them. */
const pages = [
  { name: "About", path: "/about" },
  { name: "Work", path: "/work" },
  { name: "Writing", path: "/writing" },
  { name: "Experience", path: "/experience" },
  { name: "Education", path: "/education" },
  { name: "Skills", path: "/skills" },
  { name: "FAQ", path: "/faq" },
  { name: "Contact", path: "/contact" },
];

/**
 * One JSON-LD graph describing the page to search and answer engines.
 *
 * It is a single @graph rather than several loose blocks so the nodes can
 * reference each other by @id — the Person is the same entity the WebSite is
 * about, which is the same entity the projects were authored by. That
 * cross-referencing is what lets an engine resolve "Bibash Poudel" to one
 * person instead of three unrelated mentions.
 */
export function StructuredData() {
  const personId = absolute("/#person");
  const siteId = absolute("/#website");

  const graph = [
    {
      "@type": "Person",
      "@id": personId,
      name: profile.name,
      givenName: "Bibash",
      familyName: "Poudel",
      jobTitle: profile.role,
      description: site.longDescription,
      url: siteUrl,
      email: `mailto:${profile.email}`,
      image: absolute("/opengraph-image"),
      // The profiles that prove this is the same person elsewhere.
      sameAs: [...profiles],
      address: {
        "@type": "PostalAddress",
        addressLocality: "Bhaktapur",
        addressRegion: "Bagmati",
        addressCountry: "NP",
      },
      nationality: { "@type": "Country", name: "Nepal" },
      knowsLanguage: ["en", "ne"],
      knowsAbout: skillGroups.flatMap((group) =>
        group.skills.map((skill) => skill.name),
      ),
      // Still studying, so this is an affiliation rather than `alumniOf`.
      affiliation: {
        "@type": "CollegeOrUniversity",
        name: education.institution,
        parentOrganization: { "@type": "CollegeOrUniversity", name: education.university },
      },
      worksFor: {
        "@type": "Organization",
        name: "Freelance / Independent",
      },
      hasOccupation: {
        "@type": "Occupation",
        name: profile.role,
        occupationLocation: { "@type": "Country", name: "Nepal" },
        skills: skillGroups
          .flatMap((group) => group.skills.map((skill) => skill.detail))
          .join(", "),
      },
      seeks: {
        "@type": "Demand",
        name: profile.status,
      },
    },

    {
      "@type": "WebSite",
      "@id": siteId,
      url: siteUrl,
      name: site.name,
      description: site.description,
      inLanguage: site.language,
      about: { "@id": personId },
      publisher: { "@id": personId },
    },

    {
      "@type": "ProfilePage",
      "@id": absolute("/#profilepage"),
      url: siteUrl,
      name: site.name,
      description: site.longDescription,
      isPartOf: { "@id": siteId },
      about: { "@id": personId },
      mainEntity: { "@id": personId },
      inLanguage: site.language,
    },

    // The degree as a programme, not just a name on a CV. It points at the
    // same college the Person is affiliated with, and lists the papers the
    // education page shows in full.
    {
      "@type": "EducationalOccupationalProgram",
      "@id": absolute("/education#bit"),
      name: `${education.program} (${education.abbreviation})`,
      description: education.summary,
      educationalCredentialAwarded: education.program,
      timeToComplete: "P4Y",
      programType: "Undergraduate",
      url: absolute("/education"),
      provider: {
        "@type": "CollegeOrUniversity",
        "@id": absolute("/education#college"),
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
          educationalCredentialAwarded: education.program,
        })),
      ),
    },

    // Each project as its own addressable creative work. Now that every
    // project has a real page, the @id points at that page rather than at an
    // anchor on this one — the same id the project page's own CreativeWork
    // node uses, so the two describe one thing instead of two.
    ...projects.map((project) => ({
      "@type": "CreativeWork",
      "@id": `${absolute(`/work/${project.slug}`)}#project`,
      name: project.title,
      description: project.summary,
      url: absolute(`/work/${project.slug}`),
      dateCreated: project.year,
      creator: { "@id": personId },
      author: { "@id": personId },
      keywords: project.tech.join(", "),
      ...(project.url ? { sameAs: [project.url] } : {}),
    })),

    ...experience.map((role) => {
      // Only periods that start with a year can be dates; "Final year" cannot.
      const [start, end] = role.period.split(" — ");
      const dated = /^\d{4}$/.test(start ?? "");

      return {
        "@type": "OrganizationRole",
        roleName: role.role,
        description: role.points.join(" "),
        ...(dated ? { startDate: start } : {}),
        ...(dated && end && /^\d{4}$/.test(end) ? { endDate: end } : {}),
      };
    }),

    // The field notes live under one Blog node, and each note declares itself
    // a BlogPosting with a matching @id on its own page. An engine can follow
    // the graph from the site to the writing and from a note back to its author.
    {
      "@type": "Blog",
      "@id": absolute("/writing#blog"),
      url: absolute("/writing"),
      name: "Field notes by Bibash Poudel",
      description:
        "Notes on encrypted voting, slow connections, automation and repeatable tooling — the problems behind the projects.",
      inLanguage: site.language,
      author: { "@id": personId },
      publisher: { "@id": personId },
      isPartOf: { "@id": siteId },
      hasPart: posts.map((post) => ({
        "@id": `${absolute(`/writing/${post.slug}`)}#article`,
      })),
    },

    // The site's main sections, so an engine can surface them as sublinks
    // under the homepage result rather than guessing at the structure.
    {
      "@type": "SiteNavigationElement",
      "@id": absolute("/#nav"),
      name: pages.map((page) => page.name),
      url: pages.map((page) => absolute(page.path)),
    },
  ];

  const json = JSON.stringify({ "@context": "https://schema.org", "@graph": graph });

  return (
    <script
      type="application/ld+json"
      // The payload is our own content, serialised by JSON.stringify, so the
      // only escaping it needs is for a literal </script> inside a string.
      dangerouslySetInnerHTML={{ __html: json.replace(/</g, "\\u003c") }}
    />
  );
}
