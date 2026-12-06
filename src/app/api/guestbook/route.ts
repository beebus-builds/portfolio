import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { authorized } from "@/lib/adminAuth";
import { addNote, deleteNote, listNotes } from "@/lib/guestbook";
import { validateNote } from "@/lib/guestbookRules";
import { clientIp, isRateLimited } from "@/lib/rateLimit";

export const runtime = "nodejs";

const POST_LIMIT = 3;
const POST_WINDOW_MS = 30 * 60 * 1000;
const NO_STORE = { "Cache-Control": "no-store" };

/** The board, newest first. Without a database the board is just empty. */
export async function GET() {
  if (!process.env.DATABASE_URL) return NextResponse.json({ notes: [], offline: true }, { headers: NO_STORE });
  try {
    return NextResponse.json({ notes: await listNotes(), offline: false }, { headers: NO_STORE });
  } catch (error) {
    console.error("Guestbook read failed:", error instanceof Error ? error.message : error);
    return NextResponse.json({ notes: [], offline: true }, { headers: NO_STORE });
  }
}

/** Pin a note. A few per visitor per half hour is plenty for a guestbook. */
export async function POST(req: NextRequest) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
  }
  const result = validateNote(body);
  if (!result.ok) return NextResponse.json({ error: result.error }, { status: 400 });
  if (!process.env.DATABASE_URL) {
    return NextResponse.json({ error: "The board is offline right now. Try again later." }, { status: 503 });
  }
  if (isRateLimited("guestbook", clientIp(req), POST_LIMIT, POST_WINDOW_MS)) {
    return NextResponse.json({ error: "You've pinned a few already. Thank you!" }, { status: 429 });
  }
  try {
    return NextResponse.json({ note: await addNote(result.value) }, { status: 201 });
  } catch (error) {
    console.error("Guestbook write failed:", error instanceof Error ? error.message : error);
    return NextResponse.json({ error: "The pin slipped. Try again in a moment." }, { status: 500 });
  }
}

/** Moderation: `DELETE /api/guestbook?id=12` with the admin bearer token. */
export async function DELETE(req: NextRequest) {
  if (!authorized(req)) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const id = Number(req.nextUrl.searchParams.get("id"));
  if (!Number.isInteger(id) || id < 1) return NextResponse.json({ error: "Invalid id" }, { status: 400 });
  try {
    const removed = await deleteNote(id);
    return NextResponse.json({ removed }, { status: removed ? 200 : 404 });
  } catch (error) {
    console.error("Guestbook delete failed:", error instanceof Error ? error.message : error);
    return NextResponse.json({ error: "Delete failed" }, { status: 500 });
  }
}
