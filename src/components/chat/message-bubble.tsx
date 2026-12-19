"use client";

interface MessageBubbleProps {
  role: "user" | "assistant";
  content: string;
}

export function MessageBubble({ role, content }: MessageBubbleProps) {
  const isUser = role === "user";

  return (
    <div
      className={`mt-4 max-w-[85%] ${
        isUser ? "ml-auto text-right" : "mr-auto"
      } animate-in fade-in slide-in-from-left-4 duration-300`}
    >
      <div
        className={`inline-block rounded-2xl p-4 text-sm leading-relaxed ${
          isUser
            ? "bg-accent text-white shadow-[0_0_12px_rgba(255,255,255,0.15)]"
            : "bg-deep/40 border border-line/70 text-muted"
        }`}
      >
        {content}
      </div>
    </div>
  );
}
