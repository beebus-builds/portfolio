"use client";

import { useState } from "react";
import { SendIcon } from "@/components/icons";

interface ChatInputProps {
  onSend: (message: string) => void;
  disabled?: boolean;
}

export function ChatInput({ onSend, disabled = false }: ChatInputProps) {
  const [value, setValue] = useState("");
  const [sending, setSending] = useState(false);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = value.trim();
    if (!trimmed || sending || disabled) return;
    setSending(true);
    onSend(trimmed);
    setValue("");
  };

  return (
    <form
      onSubmit={handleSend}
      className="mt-8 flex items-center gap-2 rounded-2xl border border-line/70 bg-deep/40 p-1 sm:p-1.5"
    >
      <input
        type="text"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder="Ask about my projects, skills, or availability…"
        className="flex-1 bg-transparent border-none outline-none px-4 py-2.5 sm:px-6 sm:py-3 text-sm text-star disabled:opacity-50"
        disabled={disabled || sending}
      />
      <button
        type="submit"
        disabled={disabled || sending || !value.trim()}
        className="flex h-9 w-9 items-center justify-center rounded-full border border-line/80 bg-accent/10 text-accent disabled:opacity-40 disabled:cursor-not-allowed transition hover:bg-accent/20"
      >
        <SendIcon className="h-4 w-4" />
        <span className="sr-only">Send</span>
      </button>
      {sending && (
        <span className="flex h-9 w-9 items-center justify-center text-sm text-muted animate-pulse">
          …
        </span>
      )}
    </form>
  );
}
