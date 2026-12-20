"use client";

import { useState, useCallback, useEffect, useRef } from "react";
import { MessageBubble } from "./message-bubble";
import { ChatInput } from "./chat-input";

export interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

export function ChatInterface() {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: "assistant",
      content:
        "Hey — I'm trained on Bibash's portfolio. Ask me about his projects, skills, experience, or anything else on the site.",
    },
  ]);
  const [isStreaming, setIsStreaming] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Keep the newest message in view. scrollTo on the scroll container itself —
  // scrollIntoView would also try to scroll the page behind the panel.
  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
  }, [messages, isStreaming]);

  const handleSend = useCallback(
    async (message: string) => {
      const userMessage: ChatMessage = { role: "user", content: message };
      setMessages((prev) => [...prev, userMessage]);
      setIsStreaming(true);

      try {
        const response = await fetch("/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            message,
            conversationHistory: messages,
          }),
        });

        if (!response.ok || !response.body) {
          throw new Error("Failed to get response");
        }

        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        let assistantContent = "";

        // Optimistic: add an empty assistant message so we can stream into it
        setMessages((prev) => [...prev, { role: "assistant", content: "" }]);
        const assistantIndex = messages.length; // index of the new empty message

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          // The route streams plain text (toTextStreamResponse), so every
          // decoded chunk is answer text — append it as it arrives.
          assistantContent += decoder.decode(value, { stream: true });
          setMessages((prev) =>
            prev.map((m, i) =>
              i === assistantIndex ? { ...m, content: assistantContent } : m,
            ),
          );
        }

        setIsStreaming(false);
      } catch (error) {
        console.error("Chat error:", error);
        setMessages((prev) => {
          // Drop the optimistic empty bubble if the stream failed before
          // producing any text, then show the fallback once.
          const last = prev[prev.length - 1];
          const withoutEmpty =
            last?.role === "assistant" && last.content === "" ? prev.slice(0, -1) : prev;
          return [
            ...withoutEmpty,
            {
              role: "assistant",
              content:
                "Something went wrong. You can still reach me directly at poudelbibash044@gmail.com or via the contact page.",
            },
          ];
        });
        setIsStreaming(false);
      }
    },
    [messages],
  );

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div
        className="min-h-0 flex-1 overflow-y-auto pr-2 scroll-smooth"
        ref={scrollRef}
      >
        {messages.map((msg, i) => (
          <div key={i} className="mb-2">
            <MessageBubble role={msg.role} content={msg.content} />
          </div>
        ))}
        {isStreaming && (
          <div className="flex w-6 items-center justify-center">
            <span className="text-muted animate-pulse">…</span>
          </div>
        )}
      </div>

      <ChatInput
        onSend={handleSend}
        disabled={isStreaming}
      />
    </div>
  );
}
