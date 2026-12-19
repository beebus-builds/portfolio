"use client";

import { useState } from "react";
import { formatMessageDate } from "@/components/inbox/date-utils";

interface MessageCardProps {
  message: {
    id: number;
    name: string;
    email: string;
    subject: string;
    content: string;
    created_at: string;
    replied_at: string | null;
    reply_content: string | null;
    is_read: boolean;
  };
  onUpdated: () => void;
}

export function MessageCard({ message, onUpdated }: MessageCardProps) {
  const [replyOpen, setReplyOpen] = useState(false);
  const [replyContent, setReplyContent] = useState("");
  const [sending, setSending] = useState(false);
  const [isOpen, setIsOpen] = useState(false);

  const shortContent =
    message.content.length > 140
      ? message.content.slice(0, 140) + "…"
      : message.content;

  async function markRead() {
    await fetch(`/api/messages/${message.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isRead: true }),
    });
    onUpdated();
  }

  async function sendReply(e: React.FormEvent) {
    e.preventDefault();
    if (!replyContent.trim() || sending) return;
    setSending(true);
    try {
      await fetch(`/api/messages/${message.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ replyContent: replyContent.trim() }),
      });
      setReplyOpen(false);
      setReplyContent("");
      onUpdated();
    } catch (error) {
      console.error("Reply failed:", error);
    } finally {
      setSending(false);
    }
  }

  return (
    <div
      className={`rounded-xl border border-line/70 bg-deep/40 p-4 sm:p-6 transition ${
        !message.is_read ? "bg-accent/5 border-accent/40" : ""
      }`}
    >
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-3">
        <div className="flex items-center gap-2">
          <span className="font-mono text-[10px] tracking-[0.18em] text-muted uppercase">
            {formatMessageDate(message.created_at)}
          </span>
          {!message.is_read && (
            <span className="inline-block h-2 w-2 rounded-full bg-accent animate-pulse" />
          )}
        </div>
        <button
          onClick={() => {
            setIsOpen((open) => !open);
            if (!message.is_read) markRead();
          }}
          className="font-mono text-[10px] tracking-[0.18em] text-accent underline decoration-accent/50 underline-offset-2 hover:text-accent"
        >
          {isOpen ? "Hide" : "View"}
        </button>
      </div>

      <h3 className="font-display text-sm leading-snug">{message.subject}</h3>
      <p className="mt-1 text-xs text-muted/80">
        {message.name} &middot; <a href={`mailto:${message.email}`} className="text-accent underline decoration-accent/50 underline-offset-2 hover:text-accent">{message.email}</a>
      </p>

      <div className="mt-3 mb-4 whitespace-pre-wrap text-sm text-muted">
        {isOpen ? message.content : shortContent}
      </div>

      <div className="flex items-center gap-2">
        <button
          onClick={() => setReplyOpen(!replyOpen)}
          className="flex items-center gap-1.5 rounded-full border border-line/80 px-3 py-1 font-mono text-[10px] tracking-[0.18em] text-muted uppercase transition hover:border-accent hover:text-accent"
        >
          {message.reply_content ? "Edit reply" : "Reply"}
        </button>
        {message.replied_at && (
          <span className="font-mono text-[10px] text-muted/60">
            Replied {formatMessageDate(message.replied_at)}
          </span>
        )}
      </div>

      {replyOpen && (
        <div className="mt-4 space-y-3">
          <form onSubmit={sendReply} className="space-y-2">
            <textarea
              value={replyContent}
              onChange={(e) => setReplyContent(e.target.value)}
              placeholder="Write your reply…"
              className="w-full rounded-lg border border-line/70 bg-deep/20 px-3 py-2 text-sm text-star outline-none focus:border-accent disabled:opacity-50"
              rows={4}
              disabled={sending}
            ></textarea>
            <button
              type="submit"
              disabled={sending || !replyContent.trim()}
              className="w-full sm:w-auto rounded-lg border border-accent bg-accent px-4 py-2 font-mono text-[10px] tracking-[0.18em] text-white uppercase disabled:opacity-40 disabled:cursor-not-allowed transition hover:bg-accent/90"
            >
              {sending ? "Sending…" : "Send reply"}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
