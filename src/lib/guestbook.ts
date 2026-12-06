import { ensureSchema, query } from "@/lib/db";
import { BOARD_SIZE, type GuestNote, type NoteInput } from "@/lib/guestbookRules";

const SCHEMA = `CREATE TABLE IF NOT EXISTS guestbook_notes (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  message TEXT NOT NULL,
  color TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
)`;

export async function listNotes(limit = BOARD_SIZE): Promise<GuestNote[]> {
  await ensureSchema("guestbook_notes", SCHEMA);
  const capped = Math.min(Math.max(Math.floor(limit), 1), 100);
  return query<GuestNote>(
    `SELECT id, name, message, color, created_at FROM guestbook_notes ORDER BY created_at DESC LIMIT $1`,
    [capped]
  );
}

export async function addNote(note: NoteInput): Promise<GuestNote> {
  await ensureSchema("guestbook_notes", SCHEMA);
  const rows = await query<GuestNote>(
    `INSERT INTO guestbook_notes (name, message, color) VALUES ($1, $2, $3)
     RETURNING id, name, message, color, created_at`,
    [note.name, note.message, note.color]
  );
  return rows[0]!;
}

export async function deleteNote(id: number): Promise<boolean> {
  await ensureSchema("guestbook_notes", SCHEMA);
  const rows = await query<{ id: number }>(`DELETE FROM guestbook_notes WHERE id = $1 RETURNING id`, [id]);
  return rows.length > 0;
}
