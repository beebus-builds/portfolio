"use client";

import { useState } from "react";

interface ContactFormProps {}

export function ContactForm() {
  const [status, setStatus] = useState<"idle" | "sending" | "ok" | "error">(
    "idle",
  );
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    subject: "",
    content: "",
  });

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setStatus("sending");

    try {
      const res = await fetch("/api/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      if (!res.ok) throw new Error("Failed to send");

      setStatus("ok");
      setFormData({ name: "", email: "", subject: "", content: "" });
    } catch {
      setStatus("error");
    }
  }

  return (
    <section className="mt-12 rounded-2xl border border-line/70 bg-deep/40 p-6 sm:p-8">
      <h2 className="font-mono text-[10px] tracking-[0.24em] text-accent uppercase">
        Send me a message
      </h2>
      <p className="mt-3 max-w-md leading-relaxed text-muted">
        This goes straight to my inbox — not a mailto link, no middleman. I
        usually reply within a day.
      </p>

      <form onSubmit={handleSubmit} className="mt-6 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-2">
            <label className="font-mono text-[10px] tracking-[0.18em] text-muted uppercase">
              Name
            </label>
            <input
              name="name"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="Your name"
              className="w-full rounded-lg border border-line/70 bg-deep/20 px-3 py-2 text-sm text-star outline-none focus:border-accent disabled:opacity-50"
              disabled={status === "sending"}
              required
            />
          </div>
          <div className="space-y-2">
            <label className="font-mono text-[10px] tracking-[0.18em] text-muted uppercase">
              Email
            </label>
            <input
              name="email"
              type="email"
              value={formData.email}
              onChange={(e) =>
                setFormData({ ...formData, email: e.target.value })
              }
              placeholder="you@example.com"
              className="w-full rounded-lg border border-line/70 bg-deep/20 px-3 py-2 text-sm text-star outline-none focus:border-accent disabled:opacity-50"
              disabled={status === "sending"}
              required
            />
          </div>
        </div>

        <div className="space-y-2">
          <label className="font-mono text-[10px] tracking-[0.18em] text-muted uppercase">
            Subject
          </label>
          <input
            name="subject"
            value={formData.subject}
            onChange={(e) =>
              setFormData({ ...formData, subject: e.target.value })
            }
            placeholder="What&rsquo;s this about?"
            className="w-full rounded-lg border border-line/70 bg-deep/20 px-3 py-2 text-sm text-star outline-none focus:border-accent disabled:opacity-50"
            disabled={status === "sending"}
            required
          />
        </div>

        <div className="space-y-2">
          <label className="font-mono text-[10px] tracking-[0.18em] text-muted uppercase">
            Message
          </label>
          <textarea
            name="content"
            value={formData.content}
            onChange={(e) =>
              setFormData({ ...formData, content: e.target.value })
            }
            placeholder="Tell me what you&rsquo;re building…"
            rows={5}
            className="w-full rounded-lg border border-line/70 bg-deep/20 px-3 py-2 text-sm text-star outline-none focus:border-accent disabled:opacity-50"
            disabled={status === "sending"}
            required
          ></textarea>
        </div>

        <button
          type="submit"
          disabled={status === "sending"}
          className="w-full sm:w-auto rounded-lg border border-accent bg-accent px-4 py-2 font-mono text-[10px] tracking-[0.18em] text-white uppercase disabled:opacity-40 disabled:cursor-not-allowed transition hover:bg-accent/90"
        >
          {status === "sending" ? "Sending…" : "Send message"}
        </button>

        {status === "ok" && (
          <p className="mt-3 text-sm text-accent">
            Sent — I&rsquo;ll get back to you soon.
          </p>
        )}
        {status === "error" && (
          <p className="mt-3 text-sm text-destructive">
            Something went wrong. You can still email me directly at{" "}
            <a href="mailto:poudelbibash044@gmail.com" className="underline">
              poudelbibash044@gmail.com
            </a>
            .
          </p>
        )}
      </form>
    </section>
  );
}
