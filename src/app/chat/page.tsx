import type { Metadata } from "next";
import { PageShell } from "@/components/page-shell";
import { ChatInterface } from "@/components/chat/chat-interface";

export const metadata: Metadata = {
  title: "Chat",
  description: "Ask anything about Bibash Poudel's work, projects, and skills — an AI assistant trained on his portfolio.",
  alternates: { canonical: "/chat" },
  openGraph: {
    title: "Chat with Bibash's portfolio assistant",
    description: "Ask about projects, skills, experience, or availability.",
    url: "/chat",
  },
};

export default function ChatPage() {
  return (
    <PageShell
      eyebrow="Chat"
      world="contact"
      title="Ask me anything"
      lede="An assistant trained on this site — my projects, skills, experience, and writing. If it can't help, it'll point you straight to my inbox."
      crumbs={[{ href: "/", label: "Home" }]}
    >
      <div className="mt-12 mx-auto max-w-2xl">
        <ChatInterface />
      </div>
    </PageShell>
  );
}
