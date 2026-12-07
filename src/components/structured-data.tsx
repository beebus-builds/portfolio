import { experience, faqs, profile, projects, skillGroups } from "@/lib/content";
import { absolute, profiles, site, siteUrl } from "@/lib/site";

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
        addressLocality: "Sindhuli",
        addressCountry: "NP",
      },
      nationality: { "@type": "Country", name: "Nepal" },
      knowsLanguage: ["en", "ne"],
      knowsAbout: skillGroups.flatMap((group) =>
        group.skills.map((skill) => skill.name),
      ),
      alumniOf: {
        "@type": "EducationalOrganization",
        name: "BSc Computing",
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

    // Each project as its own addressable creative work, authored by the
    // person above and anchored to the section that describes it.
    ...projects.map((project) => ({
      "@type": "CreativeWork",
      "@id": absolute(`/#${project.id}`),
      name: project.title,
      description: project.description,
      url: project.url ?? absolute(`/#${project.id}`),
      dateCreated: project.year,
      creator: { "@id": personId },
      author: { "@id": personId },
      keywords: project.tech.join(", "),
      ...(project.url ? { sameAs: [project.url] } : {}),
    })),

    ...experience.map((role) => ({
      "@type": "OrganizationRole",
      roleName: role.role,
      startDate: role.period.split(" — ")[0],
      description: role.points.join(" "),
    })),

    {
      "@type": "FAQPage",
      "@id": absolute("/#faq"),
      isPartOf: { "@id": siteId },
      mainEntity: faqs.map((faq) => ({
        "@type": "Question",
        name: faq.question,
        acceptedAnswer: { "@type": "Answer", text: faq.answer },
      })),
    },
  ];

  const json = JSON.stringify({ "@context": "https://schema.org", "@graph": graph });

  return (
    <script
      type="application/ld+json"
      // The payload is our own content, serialised by JSON.stringify, so the
      // only escaping it needs is for a literal </script> inside a string.
      dangerouslySetInnerHTML={{ __html: json.replace(/</g, "\u003c") }}
    />
  );
}
