"use client";

import { useEffect, useState } from "react";
import { CheckIcon, CopyIcon, MailIcon } from "@/components/icons";
import { chatSocials, primaryChat } from "@/lib/social";
import { profile } from "@/lib/content";

/**
 * The fastest paths from "I want to talk to this person" to actually talking.
 *
 * The slow part of contacting someone is never finding the address. It is the
 * blank message after the mail client opens — people stall on how to begin,
 * and a good share of them simply close the tab. So this does three things:
 *
 *  1. Starts the email for them. Each button opens a draft with a subject and
 *     an opening line already written, matched to why they came. They edit a
 *     half-written note instead of facing an empty one.
 *  2. Copies the address in one click, for anyone who would rather paste it
 *     somewhere else than hand the page control of their mail client.
 *  3. Says what time it is where he lives. "Replies within a day" is a claim;
 *     a clock showing 11pm in Bhaktapur is a reason to believe it, and it
 *     quietly tells a stranger they are writing to a person in a place.
 */

const intents = [
  {
    id: "hire",
    label: "I want to hire you",
    hint: "A role, or a project with a budget",
    subject: "A role I think you'd suit",
    body: `Hi Bibash,

I came across your site and wanted to get in touch about a role.

Here's what we're working on:

What I'm hoping you could help with:

Rough timing and budget:

`,
  },
  {
    id: "project",
    label: "I have a project",
    hint: "An idea, half-built, or live and misbehaving",
    subject: "A project I'd like your help with",
    body: `Hi Bibash,

I have something I'd like your help building.

What it is:

Where it stands right now (idea / half-built / live and misbehaving):

When I'd need it by:

`,
  },
  {
    id: "question",
    label: "Just a question",
    hint: "No project attached — ask away",
    subject: "A question",
    body: `Hi Bibash,

I had a question after reading your site:

`,
  },
];

function mailto(subject: string, body: string) {
  return `mailto:${profile.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

/**
 * The time where Bibash is, and an honest read on whether he is likely awake.
 * Rendered only after mount: the server has no idea what time the visitor
 * thinks it is, and a clock in the HTML would be wrong the moment it shipped.
 */
function LocalTime() {
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    setNow(new Date());
    const timer = setInterval(() => setNow(new Date()), 30_000);
    return () => clearInterval(timer);
  }, []);

  if (!now) {
    // Reserves the line so nothing jumps when the clock arrives.
    return <span className="block h-5" />;
  }

  const formatter = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Kathmandu",
    // "numeric" rather than "2-digit": nobody writes the time as 01:43 pm.
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });

  const hour = Number(
    new Intl.DateTimeFormat("en-GB", {
      timeZone: "Asia/Kathmandu",
      hour: "2-digit",
      hour12: false,
    }).format(now),
  );

  const awake = hour >= 8 && hour < 23;

  return (
    <p className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-sm text-muted">
      <span
        aria-hidden="true"
        className={`inline-block h-1.5 w-1.5 rounded-full ${
          awake ? "bg-accent shadow-[0_0_8px_var(--color-accent)]" : "bg-muted"
        }`}
      />
      <span>
        It&rsquo;s{" "}
        <span className="text-star">{formatter.format(now)}</span> where I am
        {awake
          ? " — I'm probably around."
          : " — I'm probably asleep, but I'll see this in the morning."}
      </span>
    </p>
  );
}

export function QuickConnect() {
  const [copied, setCopied] = useState(false);

  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      // Clipboard access can be refused, and there is nothing useful to say
      // about it — the address is written in full right next to the button.
      setCopied(false);
    }
  }

  return (
    <section
      aria-labelledby="quick-connect-title"
      className="rounded-2xl border border-line/70 bg-deep/40 p-6 sm:p-8"
    >
      <h2
        id="quick-connect-title"
        className="font-mono text-[10px] tracking-[0.24em] text-accent uppercase"
      >
        The quickest ways to reach me
      </h2>

      <p className="mt-3 max-w-md leading-relaxed text-muted">
        Pick whichever is closest and I&rsquo;ll start the message for you, with
        the first few lines already written. Change anything you like before
        you send it.
      </p>

      {primaryChat ? (
        <a
          href={primaryChat.href}
          target="_blank"
          rel="noreferrer"
          className="group mt-6 flex items-center gap-4 rounded-xl border border-accent/60 bg-accent/10 px-4 py-4 transition hover:bg-accent/20"
        >
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-accent/20 text-accent">
            <primaryChat.icon className="h-5 w-5" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-star">{primaryChat.label} me</span>
            <span className="mt-0.5 block text-sm text-muted">
              Opens a chat with the first line already written
            </span>
          </span>
          <span
            aria-hidden="true"
            className="font-mono text-accent transition-transform group-hover:translate-x-1"
          >
            →
          </span>
        </a>
      ) : null}

      <p className="mt-7 font-mono text-[10px] tracking-[0.24em] text-muted uppercase">
        Or start an email
      </p>

      <ul className="mt-3 space-y-2.5">
        {intents.map((intent) => (
          <li key={intent.id}>
            <a
              href={mailto(intent.subject, intent.body)}
              className="group flex items-center gap-4 rounded-xl border border-line/70 px-4 py-3.5 transition hover:border-accent/70 hover:bg-accent/5"
            >
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-line/80 text-muted transition group-hover:border-accent group-hover:text-accent">
                <MailIcon className="h-4 w-4" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-star">{intent.label}</span>
                <span className="mt-0.5 block text-sm text-muted">{intent.hint}</span>
              </span>
              <span
                aria-hidden="true"
                className="font-mono text-accent transition-transform group-hover:translate-x-1"
              >
                →
              </span>
            </a>
          </li>
        ))}
      </ul>

      {/* Chat channels only render once a handle exists in lib/social.ts. */}
      {chatSocials.some((social) => social.id !== primaryChat?.id) ? (
        <div className="mt-6">
          <p className="font-mono text-[10px] tracking-[0.24em] text-muted uppercase">
            Or message me
          </p>
          <ul className="mt-3 flex flex-wrap gap-2.5">
            {chatSocials
              .filter((social) => social.id !== primaryChat?.id)
              .map((social) => {
              const Icon = social.icon;
              return (
                <li key={social.id}>
                  <a
                    href={social.href}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2.5 rounded-full border border-line/80 px-4 py-2 text-sm text-muted transition hover:border-accent hover:text-accent"
                  >
                    <Icon className="h-4 w-4" />
                    {social.label}
                  </a>
                </li>
              );
            })}
          </ul>
        </div>
      ) : null}

      <div className="mt-7 border-t border-line/70 pt-5">
        <div className="flex flex-wrap items-center gap-3">
          <a
            href={`mailto:${profile.email}`}
            className="text-star underline decoration-accent/50 underline-offset-4 hover:decoration-accent"
          >
            {profile.email}
          </a>

          <button
            type="button"
            onClick={copyEmail}
            className="inline-flex items-center gap-2 rounded-full border border-line/80 px-3.5 py-1.5 font-mono text-[10px] tracking-[0.18em] text-muted uppercase transition hover:border-accent hover:text-accent"
          >
            {copied ? (
              <CheckIcon className="h-3.5 w-3.5" />
            ) : (
              <CopyIcon className="h-3.5 w-3.5" />
            )}
            {copied ? "Copied" : "Copy"}
          </button>

          {/* Announced to screen readers when the copy actually happens. */}
          <span aria-live="polite" className="sr-only">
            {copied ? "Email address copied to clipboard" : ""}
          </span>
        </div>

        <div className="mt-4">
          <LocalTime />
        </div>
      </div>
    </section>
  );
}
