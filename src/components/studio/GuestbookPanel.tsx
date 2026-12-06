"use client";

import { useEffect, useRef, useState } from "react";
import { MAX_MESSAGE, MAX_NAME, NOTE_COLORS, type GuestNote, type NoteColor } from "@/lib/guestbookRules";

/** Read the corkboard and pin a note of your own. */
export default function GuestbookPanel({
  open,
  notes,
  offline,
  onClose,
  onPinned,
}: {
  open: boolean;
  notes: GuestNote[];
  offline: boolean;
  onClose: () => void;
  onPinned: (note: GuestNote) => void;
}) {
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");
  const [color, setColor] = useState<NoteColor>(NOTE_COLORS[0]);
  const [website, setWebsite] = useState("");
  const [status, setStatus] = useState<{ kind: "ok" | "error"; text: string } | null>(null);
  const [sending, setSending] = useState(false);
  const first = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (!open) return;
    const id = window.setTimeout(() => first.current?.focus(), 60);
    return () => window.clearTimeout(id);
  }, [open]);

  if (!open) return null;

  const submit = async () => {
    if (sending || message.trim().length < 2) return;
    setSending(true);
    setStatus(null);
    try {
      const response = await fetch("/api/guestbook", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, message, color, website }),
      });
      const data = (await response.json().catch(() => null)) as { note?: GuestNote; error?: string } | null;
      if (response.ok && data?.note) {
        onPinned(data.note);
        setMessage("");
        setStatus({ kind: "ok", text: "Pinned! It's up on the wall now." });
      } else {
        setStatus({ kind: "error", text: data?.error ?? "The pin slipped. Try again?" });
      }
    } catch {
      setStatus({ kind: "error", text: "Couldn't reach the board. Check your connection?" });
    } finally {
      setSending(false);
    }
  };

  return (
    <section
      className="studio__panel studio__guestbook"
      role="dialog"
      aria-modal="false"
      aria-labelledby="guestbook-title"
      onKeyDown={(event) => {
        if (event.key === "Escape") {
          event.stopPropagation();
          onClose();
        }
      }}
    >
      <header className="studio__panel-head">
        <div>
          <h2 id="guestbook-title">The guestbook</h2>
          <p>{offline ? "The board is offline right now." : "Leave a note on the corkboard. Everyone after you will see it."}</p>
        </div>
        <button type="button" className="studio__panel-close" onClick={onClose} aria-label="Close the guestbook">
          ×
        </button>
      </header>

      <form
        className="studio__guest-form"
        onSubmit={(event) => {
          event.preventDefault();
          void submit();
        }}
      >
        <label className="studio__field">
          <span>Your note</span>
          <textarea
            ref={first}
            value={message}
            onChange={(event) => setMessage(event.target.value)}
            maxLength={MAX_MESSAGE}
            rows={3}
            placeholder="Say hi, leave a tip, tell me what to build next…"
            disabled={offline}
            required
          />
          <small>
            {message.length}/{MAX_MESSAGE}
          </small>
        </label>
        <div className="studio__guest-row">
          <label className="studio__field">
            <span>Name</span>
            <input
              value={name}
              onChange={(event) => setName(event.target.value)}
              maxLength={MAX_NAME}
              placeholder="A visitor"
              autoComplete="nickname"
              disabled={offline}
            />
          </label>
          <fieldset className="studio__swatches" disabled={offline}>
            <legend>Colour</legend>
            {NOTE_COLORS.map((swatch) => (
              <label key={swatch} style={{ background: swatch }} title={swatch}>
                <input type="radio" name="note-color" value={swatch} checked={color === swatch} onChange={() => setColor(swatch)} />
                <span className="sr-only">Colour {swatch}</span>
              </label>
            ))}
          </fieldset>
        </div>
        {/* Left empty by people; bots fill in every field they find. */}
        <input
          className="studio__honeypot"
          tabIndex={-1}
          autoComplete="off"
          aria-hidden="true"
          value={website}
          onChange={(event) => setWebsite(event.target.value)}
          name="website"
        />
        <div className="studio__guest-actions">
          <p role="status" className={status ? `studio__guest-status studio__guest-status--${status.kind}` : "studio__guest-status"}>
            {status?.text ?? "No links, keep it kind."}
          </p>
          <button type="submit" className="studio__send" disabled={offline || sending || message.trim().length < 2}>
            {sending ? "Pinning…" : "📌 Pin it"}
          </button>
        </div>
      </form>

      <ol className="studio__guest-notes">
        {notes.length === 0 && <li className="studio__guest-empty">No notes yet. Be the first on the board.</li>}
        {notes.map((note) => (
          <li key={note.id} style={{ ["--note" as string]: note.color }}>
            <p>{note.message}</p>
            <span>
              — {note.name}
              {note.created_at && <time dateTime={note.created_at}> · {new Date(note.created_at).toLocaleDateString()}</time>}
            </span>
          </li>
        ))}
      </ol>
    </section>
  );
}
