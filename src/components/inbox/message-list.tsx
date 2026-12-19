"use client";

import { useEffect, useState } from "react";
import { MessageCard } from "./message-card";

interface Message {
  id: number;
  name: string;
  email: string;
  subject: string;
  content: string;
  created_at: string;
  replied_at: string | null;
  reply_content: string | null;
  is_read: boolean;
}

export function MessageList() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(true);
  const [unreadOnly, setUnreadOnly] = useState(false);

  useEffect(() => {
    loadMessages();
  }, [unreadOnly]);

  async function loadMessages() {
    setLoading(true);
    try {
      const res = await fetch(
        `/api/messages?unreadOnly=${unreadOnly ? "true" : "false"}`,
        { cache: "no-store" },
      );
      const data = await res.json();
      setMessages(data.messages ?? []);
    } catch (error) {
      console.error("Failed to load messages:", error);
    } finally {
      setLoading(false);
    }
  }

  async function handleMessageUpdated() {
    await loadMessages();
  }

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center text-muted">
        Loading messages…
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="font-mono text-[10px] tracking-[0.24em] text-accent uppercase">
            Messages
          </h2>
          <p className="mt-1 text-sm text-muted">
            {messages.length} total{" "}
            {messages.filter((m) => !m.is_read).length} unread
          </p>
        </div>

        <label className="inline-flex items-center gap-2 rounded-full border border-line/80 px-3 py-1.5 font-mono text-[10px] tracking-[0.18em] text-muted uppercase transition hover:border-accent hover:text-accent cursor-pointer">
          <input
            type="checkbox"
            checked={unreadOnly}
            onChange={(e) => setUnreadOnly(e.target.checked)}
            className="accent-accent"
          />
          Unread only
        </label>
      </div>

      {messages.length === 0 ? (
        <div className="rounded-2xl border border-line/70 bg-deep/40 p-10 text-center text-muted">
          <p className="text-sm">No messages yet.</p>
          <p className="mt-2 text-xs text-muted/70">
            When someone fills out the contact form, it will appear here.
          </p>
        </div>
      ) : (
        <div className="grid gap-4">
          {messages.map((message) => (
            <MessageCard
              key={message.id}
              message={message}
              onUpdated={handleMessageUpdated}
            />
          ))}
        </div>
      )}
    </div>
  );
}
