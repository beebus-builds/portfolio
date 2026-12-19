import { sql, query } from "@/lib/db";
import { z } from "zod";

const createMessageSchema = z.object({
  name: z.string().min(1).max(100),
  email: z.string().email().max(200),
  subject: z.string().min(1).max(200),
  content: z.string().min(1).max(5000),
});

const listMessagesSchema = z.object({
  unreadOnly: z.optional(z.string()),
});

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const { unreadOnly } = listMessagesSchema.parse({
      unreadOnly: searchParams.get("unreadOnly"),
    });

    let rows;
    if (unreadOnly === "true") {
      rows = await query<{
        id: number;
        name: string;
        email: string;
        subject: string;
        content: string;
        created_at: string;
        replied_at: string | null;
        reply_content: string | null;
        is_read: boolean;
      }>(
        `SELECT * FROM portfolio_messages WHERE replied_at IS NULL ORDER BY created_at DESC`,
      );
    } else {
      rows = await query<{
        id: number;
        name: string;
        email: string;
        subject: string;
        content: string;
        created_at: string;
        replied_at: string | null;
        reply_content: string | null;
        is_read: boolean;
      }>(`SELECT * FROM portfolio_messages ORDER BY created_at DESC`);
    }

    return new Response(
      JSON.stringify({ messages: rows }),
      { headers: { "Content-Type": "application/json" } },
    );
  } catch (error) {
    console.error("Messages GET error:", error);
    return new Response(JSON.stringify({ error: "Internal server error" }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { name, email, subject, content } = createMessageSchema.parse(body);

    const [row] = await query<{ id: number }>(
      `INSERT INTO portfolio_messages (name, email, subject, content)
       VALUES ($1, $2, $3, $4)
       RETURNING id`,
      [name, email, subject, content],
    );

    return new Response(
      JSON.stringify({ id: row.id, ok: true }),
      { status: 201, headers: { "Content-Type": "application/json" } },
    );
  } catch (error) {
    if (error instanceof z.ZodError) {
      return new Response(JSON.stringify({ error: "Invalid request body" }), {
        status: 400,
        headers: { "Content-Type": "application/json" },
      });
    }
    console.error("Message POST error:", error);
    return new Response(JSON.stringify({ error: "Internal server error" }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }
}

/**
 * PATCH /api/messages/[id] — mark as read / add reply.
 * Handled by a separate route file below.
 */
