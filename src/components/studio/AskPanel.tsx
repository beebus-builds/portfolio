"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { MAX_QUESTION_CHARS } from "@/lib/ask";
import { routeBySlug } from "@/lib/studio";
import type { Attention } from "./StudioScene";

type Turn = { role: "user" | "assistant"; content: string; slug?: string | null };

const HISTORY_STORE = "studio.ask.history";
const VOICE_STORE = "studio.ask.voice";
const SUGGESTIONS = ["What do you build?", "Are you available for work?", "Show me your best project", "What's your stack?"];
const REQUEST_TIMEOUT_MS = 35_000;

type Recognition = {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  onresult: ((event: { results: ArrayLike<ArrayLike<{ transcript: string }> & { isFinal: boolean }> }) => void) | null;
  onend: (() => void) | null;
  onerror: (() => void) | null;
  start: () => void;
  stop: () => void;
};

function recognitionCtor(): (new () => Recognition) | null {
  if (typeof window === "undefined") return null;
  const w = window as unknown as { SpeechRecognition?: new () => Recognition; webkitSpeechRecognition?: new () => Recognition };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

function restoreHistory(): Turn[] {
  try {
    const parsed: unknown = JSON.parse(window.sessionStorage.getItem(HISTORY_STORE) ?? "[]");
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((t): t is Turn => typeof t === "object" && t !== null && (t.role === "user" || t.role === "assistant") && typeof t.content === "string")
      .slice(-16);
  } catch {
    return [];
  }
}

/** How long a reply takes to say out loud, roughly. */
export function speakingMs(text: string): number {
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  return Math.min(14_000, Math.max(2_400, words * 330));
}

/**
 * Talk to Bibash. Questions go to /api/ask (the model answers in his voice,
 * grounded in the portfolio; a local fallback answers if it can't), and the
 * character in the room turns round, thinks, and says the answer.
 */
export default function AskPanel({
  open,
  away,
  onClose,
  onAttention,
  onReply,
  onOpenPage,
}: {
  open: boolean;
  /** He's at the office: answers come by text, not across the desk. */
  away: boolean;
  onClose: () => void;
  onAttention: (attention: Attention | null) => void;
  onReply: (text: string, ms: number) => void;
  onOpenPage: (slug: string) => void;
}) {
  const [turns, setTurns] = useState<Turn[]>([]);
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const [voice, setVoice] = useState(false);
  const [listening, setListening] = useState(false);
  const [canSpeak, setCanSpeak] = useState(false);
  const [canListen, setCanListen] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const log = useRef<HTMLOListElement>(null);
  const recognition = useRef<Recognition | null>(null);
  const talkTimer = useRef<number | null>(null);
  const request = useRef<AbortController | null>(null);
  const turnsRef = useRef<Turn[]>([]);

  useEffect(() => {
    const restored = restoreHistory();
    turnsRef.current = restored;
    setTurns(restored);
    setCanSpeak(typeof window.speechSynthesis !== "undefined");
    setCanListen(recognitionCtor() !== null);
    try {
      setVoice(window.localStorage.getItem(VOICE_STORE) === "on");
    } catch {
      /* private mode */
    }
  }, []);

  const stopTalking = useCallback(() => {
    if (talkTimer.current !== null) window.clearTimeout(talkTimer.current);
    talkTimer.current = null;
    if (typeof window !== "undefined") window.speechSynthesis?.cancel();
  }, []);

  // Opening the panel turns Bibash round; closing it lets him get back to work.
  useEffect(() => {
    if (!open) return;
    onAttention("listening");
    const id = window.setTimeout(() => input.current?.focus(), 60);
    return () => {
      window.clearTimeout(id);
      stopTalking();
      request.current?.abort();
      recognition.current?.stop();
      onAttention(null);
    };
  }, [open, onAttention, stopTalking]);

  useEffect(() => {
    log.current?.lastElementChild?.scrollIntoView({ block: "nearest" });
  }, [turns, busy]);

  const remember = useCallback((next: Turn[]) => {
    turnsRef.current = next;
    setTurns(next);
    try {
      window.sessionStorage.setItem(HISTORY_STORE, JSON.stringify(next.slice(-16)));
    } catch {
      /* private mode */
    }
  }, []);

  const speak = useCallback(
    (text: string) => {
      stopTalking();
      const ms = speakingMs(text);
      onReply(text, ms);
      const synth = typeof window !== "undefined" ? window.speechSynthesis : undefined;
      if (voice && synth && typeof SpeechSynthesisUtterance !== "undefined") {
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.rate = 1.03;
        utterance.pitch = 0.95;
        utterance.onstart = () => onAttention("talking");
        utterance.onend = () => onAttention("listening");
        utterance.onerror = () => onAttention("listening");
        onAttention("talking");
        synth.speak(utterance);
        return;
      }
      onAttention("talking");
      talkTimer.current = window.setTimeout(() => onAttention("listening"), ms);
    },
    [onAttention, onReply, stopTalking, voice]
  );

  const ask = useCallback(
    async (question: string) => {
      const text = question.trim().slice(0, MAX_QUESTION_CHARS);
      if (!text || busy) return;
      stopTalking();
      const history: Turn[] = [...turnsRef.current, { role: "user", content: text }];
      remember(history);
      setDraft("");
      setBusy(true);
      onAttention("thinking");
      const controller = new AbortController();
      request.current = controller;
      const timeout = window.setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
      let reply: Turn;
      try {
        const response = await fetch("/api/ask", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ messages: history.slice(-16).map(({ role, content }) => ({ role, content })) }),
          signal: controller.signal,
        });
        const data = (await response.json().catch(() => null)) as { reply?: string; slug?: string | null; error?: string } | null;
        reply =
          response.ok && data?.reply
            ? { role: "assistant", content: data.reply, slug: data.slug ?? null }
            : { role: "assistant", content: data?.error ?? "Lost my train of thought there. Try asking again?" };
      } catch {
        if (controller.signal.aborted && !open) return;
        reply = { role: "assistant", content: "The connection dropped while I was thinking. Ask me again?" };
      } finally {
        window.clearTimeout(timeout);
        setBusy(false);
      }
      remember([...history, reply]);
      speak(reply.content);
    },
    [busy, onAttention, open, remember, speak, stopTalking]
  );

  const toggleVoice = () => {
    const next = !voice;
    setVoice(next);
    if (!next) stopTalking();
    try {
      window.localStorage.setItem(VOICE_STORE, next ? "on" : "off");
    } catch {
      /* private mode */
    }
  };

  const toggleMic = () => {
    if (listening) {
      recognition.current?.stop();
      return;
    }
    const Ctor = recognitionCtor();
    if (!Ctor) return;
    const rec = new Ctor();
    rec.lang = "en-US";
    rec.interimResults = true;
    rec.continuous = false;
    let finalText = "";
    rec.onresult = (event) => {
      const parts = Array.from(event.results);
      setDraft(parts.map((r) => r[0]?.transcript ?? "").join(""));
      const last = parts[parts.length - 1];
      if (last?.isFinal) finalText = parts.map((r) => r[0]?.transcript ?? "").join("");
    };
    rec.onend = () => {
      setListening(false);
      recognition.current = null;
      if (finalText.trim()) void ask(finalText);
    };
    rec.onerror = () => setListening(false);
    recognition.current = rec;
    stopTalking();
    onAttention("listening");
    setListening(true);
    rec.start();
  };

  if (!open) return null;

  return (
    <section
      className="studio__panel studio__ask"
      role="dialog"
      aria-modal="false"
      aria-labelledby="ask-title"
      onKeyDown={(event) => {
        if (event.key === "Escape") {
          event.stopPropagation();
          onClose();
        }
      }}
    >
      <header className="studio__panel-head">
        <div>
          <h2 id="ask-title">Ask Bibash</h2>
          <p>{away ? "He's at the office, but he'll text back." : "He turned his chair round. Go ahead."}</p>
        </div>
        <div className="studio__panel-tools">
          {canSpeak && (
            <button type="button" className="studio__chip" aria-pressed={voice} onClick={toggleVoice} title="Read answers out loud">
              {voice ? "🔊 voice" : "🔈 voice"}
            </button>
          )}
          <button type="button" className="studio__panel-close" onClick={onClose} aria-label="Close the chat">
            ×
          </button>
        </div>
      </header>

      <ol className="studio__ask-log" ref={log} role="log" aria-live="polite">
        {turns.length === 0 && (
          <li className="studio__ask-turn studio__ask-turn--assistant">
            Hey! Ask me anything: what I build, what I&apos;m working on, whether I&apos;m free for a project.
          </li>
        )}
        {turns.map((turn, i) => {
          const route = turn.slug ? routeBySlug(turn.slug) : null;
          return (
            <li key={i} className={`studio__ask-turn studio__ask-turn--${turn.role}`}>
              {turn.content}
              {route && (
                <button type="button" className="studio__ask-link" onClick={() => onOpenPage(route.slug)}>
                  Open {route.label} →
                </button>
              )}
            </li>
          );
        })}
        {busy && (
          <li className="studio__ask-turn studio__ask-turn--assistant studio__ask-typing" aria-label="Bibash is thinking">
            <span />
            <span />
            <span />
          </li>
        )}
      </ol>

      {turns.length === 0 && (
        <div className="studio__ask-suggest">
          {SUGGESTIONS.map((s) => (
            <button key={s} type="button" className="studio__chip" onClick={() => void ask(s)} disabled={busy}>
              {s}
            </button>
          ))}
        </div>
      )}

      <form
        className="studio__ask-form"
        onSubmit={(event) => {
          event.preventDefault();
          void ask(draft);
        }}
      >
        <input
          ref={input}
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          maxLength={MAX_QUESTION_CHARS}
          placeholder={listening ? "Listening…" : "Ask a question"}
          aria-label="Your question"
          autoComplete="off"
        />
        {canListen && (
          <button type="button" className="studio__chip" aria-pressed={listening} onClick={toggleMic} aria-label={listening ? "Stop listening" : "Ask by voice"}>
            {listening ? "■" : "🎙"}
          </button>
        )}
        <button type="submit" className="studio__send" disabled={busy || !draft.trim()}>
          Ask
        </button>
      </form>
    </section>
  );
}
