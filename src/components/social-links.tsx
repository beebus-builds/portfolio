import { activeSocials } from "@/lib/social";
import { MailIcon } from "@/components/icons";
import { profile } from "@/lib/content";

/**
 * The social icons, in two shapes.
 *
 * Both read from `src/lib/social.ts`, so a profile added there shows up here
 * without touching this file. Every link carries a real accessible name: the
 * icon is decorative, and a screen reader hears "GitHub", never "image".
 */

/** A compact row of icon buttons — for the footer and the header. */
export function SocialIcons({
  className = "",
  includeEmail = true,
  size = "default",
}: {
  className?: string;
  includeEmail?: boolean;
  /** `small` is for dense places like the header. */
  size?: "default" | "small";
}) {
  const box = size === "small" ? "h-9 w-9" : "h-11 w-11";
  const glyph = size === "small" ? "h-4 w-4" : "h-[1.15rem] w-[1.15rem]";

  return (
    <ul className={`flex flex-wrap items-center gap-2.5 ${className}`}>
      {activeSocials.map((social) => {
        const Icon = social.icon;
        return (
          <li key={social.id}>
            <a
              href={social.href}
              target="_blank"
              rel="me noreferrer"
              title={social.label}
              className={`${box} flex items-center justify-center rounded-full border border-line/80 text-muted transition hover:border-accent hover:bg-accent/10 hover:text-accent`}
            >
              <Icon className={glyph} />
              <span className="sr-only">{social.label}</span>
            </a>
          </li>
        );
      })}

      {includeEmail ? (
        <li>
          <a
            href={`mailto:${profile.email}`}
            title="Email"
            className={`${box} flex items-center justify-center rounded-full border border-line/80 text-muted transition hover:border-accent hover:bg-accent/10 hover:text-accent`}
          >
            <MailIcon className={glyph} />
            <span className="sr-only">Email</span>
          </a>
        </li>
      ) : null}
    </ul>
  );
}

/**
 * The full list, with the handle and a line explaining why you would pick
 * this channel over another — for the contact page, where the visitor is
 * choosing rather than glancing.
 */
export function SocialList() {
  return (
    <ul className="border-t border-line/70">
      {activeSocials.map((social) => {
        const Icon = social.icon;
        return (
          <li key={social.id}>
            <a
              href={social.href}
              target="_blank"
              rel="me noreferrer"
              className="group flex items-center gap-5 border-b border-line/70 py-5"
            >
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-line/80 text-muted transition group-hover:border-accent group-hover:bg-accent/10 group-hover:text-accent">
                <Icon className="h-[1.15rem] w-[1.15rem]" />
              </span>

              <span className="min-w-0 flex-1">
                <span className="block text-star group-hover:underline">
                  {social.label}
                </span>
                <span className="mt-0.5 block truncate text-sm text-muted">
                  {social.display}
                </span>
              </span>

              <span
                aria-hidden="true"
                className="font-mono text-accent transition-transform group-hover:translate-x-1.5"
              >
                →
              </span>
            </a>
          </li>
        );
      })}
    </ul>
  );
}
