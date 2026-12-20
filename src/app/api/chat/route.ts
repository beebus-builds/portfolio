import { generateChatResponse, checkChatRateLimit } from "@/lib/rag";
import { z } from "zod";

const bodySchema = z.object({
  message: z.string().min(1).max(2000),
  conversationHistory: z
    .array(
      z.object({
        role: z.enum(["user", "assistant"]),
        content: z.string(),
      }),
    )
    .optional(),
});

export async function POST(request: Request) {
  try {
    // Rate limit per IP before touching the database or the model, so an
    // anonymous script cannot burn Gemini quota on the owner's key.
    const forwarded = request.headers.get("x-forwarded-for");
    const ip = (forwarded?.split(",")[0] ?? "unknown").trim();
    const allowed = await checkChatRateLimit(ip);
    if (!allowed) {
      return new Response(
        JSON.stringify({ error: "Too many requests. Please try again in an hour." }),
        { status: 429, headers: { "Content-Type": "application/json" } },
      );
    }

    const body = await request.json();
    const { message, conversationHistory = [] } = bodySchema.parse(body);

    // A hand-rolled stream over Gemini's SSE endpoint — plain text out.
    const stream = await generateChatResponse({
      message,
      conversationHistory,
    });

    return new Response(stream, {
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "Cache-Control": "no-cache",
      },
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return new Response(JSON.stringify({ error: "Invalid request body" }), {
        status: 400,
        headers: { "Content-Type": "application/json" },
      });
    }
    console.error("Chat error:", error);
    return new Response(JSON.stringify({ error: "Internal server error" }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }
}
