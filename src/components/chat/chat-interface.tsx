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
  const [inputValue, setInputValue] = useState("");
  const [isStreaming, setIsStreaming] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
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

          const chunk = decoder.decode(value, { stream: true });
          // AI SDK text stream sends lines like: "0:Hello world\n"
          const lines = chunk.split("\n");
          for (const line of lines) {
            if (line.startsWith("0:")) {
              assistantContent += line.slice(2);
              setMessages((prev) =>
                prev.map((m, i) =>
                  i === assistantIndex ? { ...m, content: assistantContent } : m,
                ),
              );
            }
          }
        }

        setIsStreaming(false);
      } catch (error) {
        console.error("Chat error:", error);
        setMessages((prev) => [
          ...prev,
          {
            role: "assistant",
            content:
              "Something went wrong. You can still reach me directly at poudelbibash044@gmail.com or via the contact page.",
          },
        ]);
        setIsStreaming(false);
      }
    },
    [messages],
  );

  return (
    <div className="space-y-1">
      <div className="flex-1 overflow-y-auto pr-2 scroll-smooth" ref={messagesEndRef}>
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
