/**
 * The corkboard on the studio wall: visitors pin a short sticky note and it
 * stays up for everyone after them. Notes are plain text, capped short, and
 * links are refused outright: the cheapest spam filter there is.
 */

export const NOTE_COLORS = ["#ffe27a", "#ff9ec7", "#9ef0c4", "#9ed3ff", "#ffc48a"] as const;
export const MAX_NAME = 24;
export const MAX_MESSAGE = 140;
export const BOARD_SIZE = 24;

export type NoteColor = (typeof NOTE_COLORS)[number];
export type GuestNote = { id: number; name: string; message: string; color: string; created_at: string };
export type NoteInput = { name: string; message: string; color: NoteColor };

const LINKISH = /(https?:\/\/|www\.|\b[a-z0-9-]+\.(com|net|org|io|xyz|ru|cn|info|biz|top|site|online|link|click)\b|@[a-z0-9-]+\.[a-z]{2,})/i;
const BLOCKED = /\b(viagra|casino|crypto ?pump|porn|xxx|nigg\w*|fag+ot\w*|retard\w*|kys)\b/i;

/** Printable text only, whitespace collapsed. */
export function cleanText(value: string): string {
  return value
    .replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u2028-\u202e\u2060-\u206f]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function validateNote(input: unknown): { ok: true; value: NoteInput } | { ok: false; error: string } {
  if (typeof input !== "object" || input === null) return { ok: false, error: "Invalid note" };
  const raw = input as Record<string, unknown>;
  // A hidden field real visitors never fill in.
  if (typeof raw.website === "string" && raw.website.trim()) return { ok: false, error: "Invalid note" };
  const name = cleanText(typeof raw.name === "string" ? raw.name : "") || "A visitor";
  const message = cleanText(typeof raw.message === "string" ? raw.message : "");
  if (name.length > MAX_NAME) return { ok: false, error: `Keep the name under ${MAX_NAME} characters.` };
  if (message.length < 2) return { ok: false, error: "Write a little something first." };
  if (message.length > MAX_MESSAGE) return { ok: false, error: `Keep it under ${MAX_MESSAGE} characters, it's a sticky note.` };
  if (LINKISH.test(name) || LINKISH.test(message)) return { ok: false, error: "No links on the board, sorry." };
  if (BLOCKED.test(name) || BLOCKED.test(message)) return { ok: false, error: "That one can't go on the board." };
  const color = (NOTE_COLORS as readonly string[]).includes(raw.color as string) ? (raw.color as NoteColor) : NOTE_COLORS[0];
  return { ok: true, value: { name, message, color } };
}
