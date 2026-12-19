/**
 * Ingests all portfolio content into Neon as embedded documents.
 *
 * Run once after deploy, and whenever content changes:
 *   npx tsx src/scripts/embed-portfolio.ts
 *
 * Requires DATABASE_URL and OPENAI_API_KEY in your env.
 */

import { ensureSchema, upsertDocument } from "@/lib/rag";
import {
  projects,
  education,
  experience,
  skillGroups,
  story,
  values,
  faqs,
  profile,
  techStack,
} from "@/lib/content";
import { posts } from "@/lib/writing";

async function main() {
  await ensureSchema();
  console.log("✅ Schema ensured");

  // ── Profile ──
  await upsertDocument({
    source: "about",
    sourceId: "profile",
    title: "About Bibash",
    content: [
      `Name: ${profile.name}`,
      `Role: ${profile.role}`,
      `Location: ${profile.location}`,
      `Timezone: ${profile.timezone}`,
      `Status: ${profile.status}`,
      `Intro: ${profile.intro}`,
      `Summary: ${profile.summary}`,
      `Email: ${profile.email}`,
    ].join("\n"),
    metadata: { email: profile.email, location: profile.location },
  });

  // ── Intro / summary ──
  await upsertDocument({
    source: "about",
    sourceId: "intro",
    title: "One-line intro",
    content: profile.intro,
    metadata: {},
  });

  await upsertDocument({
    source: "about",
    sourceId: "summary",
    title: "Longer summary",
    content: profile.summary,
    metadata: {},
  });

  // ── Story ──
  await upsertDocument({
    source: "about",
    sourceId: "story",
    title: "The story",
    content: story.join("\n\n"),
    metadata: {},
  });

  // ── Values ──
  for (const value of values) {
    await upsertDocument({
      source: "about",
      sourceId: `value-${value.title.toLowerCase().replace(/\s+/g, "-")}`,
      title: value.title,
      content: `${value.title}: ${value.body}`,
      metadata: {},
    });
  }

  // ── Tech stack ──
  await upsertDocument({
    source: "skills",
    sourceId: "tech-stack",
    title: "Tech stack",
    content: `Technologies Bibash uses: ${techStack.join(", ")}.`,
    metadata: { tech: techStack },
  });

  // ── Skill groups ──
  for (const group of skillGroups) {
    const skillsText = group.skills
      .map((s) => `- ${s.name}: ${s.detail}`)
      .join("\n");
    await upsertDocument({
      source: "skill",
      sourceId: group.name.toLowerCase().replace(/\s+/g, "-"),
      title: group.name,
      content: `${group.summary}\n\n${skillsText}`,
      metadata: { group: group.name },
    });
  }

  // ── Projects ──
  for (const project of projects) {
    await upsertDocument({
      source: "project",
      sourceId: project.slug,
      title: project.title,
      content: [
        `Title: ${project.title}`,
        `Tag: ${project.tag}`,
        `Year: ${project.year}`,
        `Role: ${project.role}`,
        `Summary: ${project.summary}`,
        `Problem: ${project.problem}`,
        `Approach: ${project.approach.join(" ")}`,
        `Outcome: ${project.outcome}`,
        `Tech: ${project.tech.join(", ")}`,
        `Highlights: ${project.highlights.join(" ")}`,
        project.url ? `Live: ${project.url}` : "",
        `Repo: ${project.repo}`,
      ]
        .filter(Boolean)
        .join("\n"),
      metadata: {
        slug: project.slug,
        tag: project.tag,
        year: project.year,
        tech: project.tech,
        url: project.url,
        repo: project.repo,
      },
    });
  }

  // ── Experience ──
  for (const role of experience) {
    await upsertDocument({
      source: "experience",
      sourceId: role.company.toLowerCase().replace(/\s+/g, "-"),
      title: `${role.role} at ${role.company}`,
      content: [
        `Company: ${role.company}`,
        `Role: ${role.role}`,
        `Period: ${role.period}`,
        `Location: ${role.location}`,
        `Summary: ${role.summary}`,
        `Points: ${role.points.join(" ")}`,
      ].join("\n"),
      metadata: {
        company: role.company,
        period: role.period,
        location: role.location,
      },
    });
  }

  // ── Education ──
  await upsertDocument({
    source: "education",
    sourceId: "program",
    title: "Education program",
    content: [
      `Program: ${education.program} (${education.abbreviation})`,
      `Institution: ${education.institution}`,
      `University: ${education.university}`,
      `Faculty: ${education.faculty}`,
      `Location: ${education.location}`,
      `Duration: ${education.duration}`,
      `Stage: ${education.stage}`,
      `Status: ${education.status}`,
      `Summary: ${education.summary}`,
      `Focus: ${education.focus.map((f) => `${f.course} — ${f.title}`).join("; ")}`,
    ].join("\n"),
    metadata: {
      program: education.program,
      institution: education.institution,
      university: education.university,
    },
  });

  // ── Semesters ──
  for (const semester of education.semesters) {
    const courses = semester.courses.map((c) => `${c.code} — ${c.title}`).join(", ");
    await upsertDocument({
      source: "education",
      sourceId: `semester-${semester.number}`,
      title: `${semester.ordinal} semester`,
      content: [
        `Semester ${semester.number} (${semester.ordinal}): ${semester.status}`,
        `Courses: ${courses}`,
        semester.practical ? `Practical: ${semester.practical}` : "",
      ]
        .filter(Boolean)
        .join("\n"),
      metadata: {
        semester: semester.number,
        status: semester.status,
      },
    });
  }

  // ── FAQs ──
  for (const faq of faqs) {
    await upsertDocument({
      source: "faq",
      sourceId: faq.question.toLowerCase().replace(/\s+/g, "-"),
      title: faq.question,
      content: faq.answer,
      metadata: { question: faq.question },
    });
  }

  // ── Writing posts ──
  for (const post of posts) {
    const textBlocks = post.blocks
      .map((b) => {
        if (b.type === "p" || b.type === "h2" || b.type === "callout") return b.text;
        if (b.type === "list") return b.items.join(" ");
        if (b.type === "image") return `${b.alt}: ${b.caption}`;
        return "";
      })
      .filter(Boolean)
      .join("\n");

    await upsertDocument({
      source: "writing",
      sourceId: post.slug,
      title: post.title,
      content: [
        `Title: ${post.title}`,
        `Lede: ${post.lede}`,
        `Category: ${post.category}`,
        `Tags: ${post.tags.join(", ")}`,
        `Body: ${textBlocks}`,
      ].join("\n"),
      metadata: {
        slug: post.slug,
        category: post.category,
        tags: post.tags,
        projectSlug: post.projectSlug,
      },
    });
  }

  console.log("✅ All portfolio content embedded and stored");
}

main().catch((err) => {
  console.error("❌ Embedding failed:", err);
  process.exit(1);
});
