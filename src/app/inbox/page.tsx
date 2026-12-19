import type { Metadata } from "next";
import { PageShell } from "@/components/page-shell";
import { MessageList } from "@/components/inbox/message-list";

export const metadata: Metadata = {
  title: "Inbox",
  description: "Messages sent through the portfolio contact form.",
  alternates: { canonical: "/inbox" },
};

export default function InboxPage() {
  return (
    <PageShell
      eyebrow="Inbox"
      world="contact"
      title="Messages"
      lede="Visitors who reach out through the site land here. Read, mark as read, and reply."
      crumbs={[{ href: "/", label: "Home" }]}
    >
      <div className="mt-12 mx-auto max-w-4xl">
        <MessageList />
      </div>
    </PageShell>
  );
}
