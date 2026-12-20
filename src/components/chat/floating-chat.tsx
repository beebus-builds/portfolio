"use client";

import { useEffect, useState } from "react";
import { ChatIcon, CloseIcon } from "@/components/icons";
import { ChatInterface } from "./chat-interface";

/**
 * The portfolio assistant, one click away on the page you are already on.
 *
 * Same floating pattern as the WhatsApp button, but instead of leaving the
 * site it opens the chat inline as a panel stacked above the button — the
 * conversation happens on this screen, not on a separate /chat route.
 *
 * Offsets are derived from the WhatsApp button so the two stack cleanly:
 * the toggle sits 0.75rem above it, the panel 0.75rem above the toggle.
 */
export function FloatingChat() {
  const [open, setOpen] = useState(false);

  // Escape closes the panel, the way dialogs everywhere else do.
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

  return (
    <>
      {open ? (
        <div
          id="floating-chat-panel"
          role="dialog"
          aria-label="Chat with the portfolio assistant"
          className="floating-chat fixed right-5 z-40 flex h-[min(28rem,calc(100dvh-12.5rem))] w-[min(23rem,calc(100vw-2.5rem))] flex-col overflow-hidden rounded-2xl border border-line/70 bg-void/95 shadow-[0_12px_40px_rgba(7,6,10,0.7)] backdrop-blur-sm sm:right-6 bottom-[calc(1.25rem+env(safe-area-inset-bottom,0px)+8.5rem)] sm:bottom-[calc(1.5rem+env(safe-area-inset-bottom,0px)+8.5rem)]"
        >
          <header className="flex shrink-0 items-center justify-between gap-3 border-b border-line/60 px-5 py-3.5">
            <p className="font-mono text-[10px] tracking-[0.2em] text-accent uppercase">
              Ask me anything
            </p>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close chat"
              className="rounded-full border border-line/70 p-1.5 text-muted transition hover:text-star"
            >
              <CloseIcon className="h-3.5 w-3.5" />
            </button>
          </header>

          <div className="min-h-0 flex-1 px-4 pb-4 sm:px-5">
            <ChatInterface />
          </div>
        </div>
      ) : null}

      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        aria-controls="floating-chat-panel"
        aria-label={open ? "Close chat" : "Chat with the portfolio assistant"}
        className="floating-chat group fixed right-5 bottom-[calc(1.25rem+env(safe-area-inset-bottom,0px)+4.25rem)] z-40 flex h-14 w-14 items-center justify-center rounded-full bg-accent text-void shadow-[0_6px_24px_rgba(7,6,10,0.6)] transition hover:scale-105 hover:bg-star focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent sm:right-6 sm:bottom-[calc(1.5rem+env(safe-area-inset-bottom,0px)+4.25rem)]"
      >
        {open ? (
          <CloseIcon className="h-6 w-6" />
        ) : (
          <ChatIcon className="h-6 w-6" />
        )}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute right-full mr-3 whitespace-nowrap rounded-lg bg-deep px-3 py-2 text-xs text-star opacity-0 shadow transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100"
        >
          {open ? "Close chat" : "Ask me anything"}
        </span>
      </button>
    </>
  );
}