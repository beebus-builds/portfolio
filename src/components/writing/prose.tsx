import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import type { Block } from "@/lib/writing";

/**
 * A deliberately tiny inline-link syntax: [label](/path). It keeps links to
 * project pages, other notes and contact next to the sentence they belong to,
 * which is where a reader actually looks for them.
 */
export function Inline({ text }: { text: string }) {
  const parts = text.split(/(\[[^\]]+\]\([^)]+\))/g);

  return (
    <>
      {parts.map((part, index) => {
        const match = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(part);
        if (!match) return <span key={index}>{part}</span>;

        const [, label, href] = match;
        const className =
          "text-star underline decoration-accent/60 underline-offset-4 transition hover:decoration-accent";
        if (!href || !label) return <span key={index}>{part}</span>;

        return href.startsWith("/") ? (
          <Link key={index} href={href} className={className}>
            {label}
          </Link>
        ) : (
          <a
            key={index}
            href={href}
            className={className}
            target="_blank"
            rel="noopener noreferrer"
          >
            {label}
          </a>
        );
      })}
    </>
  );
}

export function ArticleBody({ blocks }: { blocks: Block[] }) {
  const nodes: ReactNode[] = [];

  blocks.forEach((block, index) => {
    if (block.type === "h2") {
      const id = block.text
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, "");
      nodes.push(
        <h2
          key={index}
          id={id}
          className="mt-14 font-display text-2xl leading-snug text-star sm:text-3xl"
        >
          {block.text}
        </h2>,
      );
      return;
    }

    if (block.type === "p") {
      nodes.push(
        <p key={index} className="mt-6 max-w-2xl text-lg leading-[1.8] text-muted">
          <Inline text={block.text} />
        </p>,
      );
      return;
    }

    if (block.type === "list") {
      nodes.push(
        <ul key={index} className="mt-7 max-w-2xl space-y-4 border-l border-line pl-6">
          {block.items.map((item) => (
            <li key={item} className="relative leading-relaxed text-muted">
              <span
                aria-hidden="true"
                className="absolute -left-[1.94rem] top-2 h-1.5 w-1.5 rounded-full bg-accent"
              />
              <Inline text={item} />
            </li>
          ))}
        </ul>,
      );
      return;
    }

    if (block.type === "callout") {
      nodes.push(
        <aside
          key={index}
          className="my-10 max-w-2xl rounded-xl border border-accent/30 bg-hull/30 px-6 py-5"
        >
          <p className="font-display text-xl leading-snug text-star">
            <Inline text={block.text} />
          </p>
        </aside>,
      );
      return;
    }

    nodes.push(
      <figure key={index} className="my-12 max-w-3xl">
        <Image
          src={block.src}
          alt={block.alt}
          width={1200}
          height={630}
          unoptimized
          sizes="(max-width: 768px) 100vw, 720px"
          className="h-auto w-full rounded-xl border border-line/70 bg-deep"
        />
        <figcaption className="mt-4 border-l-2 border-accent/70 pl-4 text-sm leading-relaxed text-muted">
          {block.caption}
        </figcaption>
      </figure>,
    );
  });

  return <div className="mt-10">{nodes}</div>;
}
