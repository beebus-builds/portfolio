import { query } from "@/lib/db";
import { z } from "zod";

const patchSchema = z.object({
  isRead: z.optional(z.boolean()),
  replyContent: z.optional(z.string().max(5000)),
});

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params;
    const messageId = Number(id);
    if (!messageId) {
      return new Response(JSON.stringify({ error: "Invalid message id" }), {
        status: 400,
        headers: { "Content-Type": "application/json" },
      });
    }

    const body = await request.json();
    const { isRead, replyContent } = patchSchema.parse(body);

    const updates: string[] = [];
    const params_: unknown[] = [];
    let paramIndex = 1;

    if (isRead !== undefined) {
      updates.push(`is_read = $${paramIndex++}`);
      params_.push(isRead);
    }

    if (replyContent !== undefined) {
      updates.push(`reply_content = $${paramIndex++}`);
      params_.push(replyContent);
      updates.push(`replied_at = NOW()`);
    }

    if (updates.length === 0) {
      return new Response(JSON.stringify({ error: "Nothing to update" }), {
        status: 400,
        headers: { "Content-Type": "application/json" },
      });
    }

    params_.push(messageId);

    await query(
      `UPDATE portfolio_messages SET ${updates.join(", ")} WHERE id = $${paramIndex}`,
      params_,
    );

    return new Response(JSON.stringify({ ok: true }), {
      headers: { "Content-Type": "application/json" },
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return new Response(JSON.stringify({ error: "Invalid request body" }), {
        status: 400,
        headers: { "Content-Type": "application/json" },
      });
    }
    console.error("Message PATCH error:", error);
    return new Response(JSON.stringify({ error: "Internal server error" }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }
}
