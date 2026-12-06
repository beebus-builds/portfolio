import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { ensureSchema, query } from "@/lib/db";
import {
  createMemoryStore,
  MAX_OTHERS,
  parsePing,
  PRESENCE_TTL_MS,
  publicKey,
  toVisitor,
  type PresenceStore,
  type Visitor,
} from "@/lib/presence";
import { clientIp, isRateLimited } from "@/lib/rateLimit";

export const runtime = "nodejs";

/** A heartbeat every ~2.5s is ~24 a minute; leave room for a few open tabs. */
const RATE_LIMIT = 90;
const RATE_WINDOW_MS = 60_000;

const SCHEMA = `CREATE TABLE IF NOT EXISTS studio_presence (
  key TEXT PRIMARY KEY,
  x REAL NOT NULL,
  y REAL NOT NULL,
  z REAL NOT NULL,
  seen_at TIMESTAMPTZ NOT NULL DEFAULT now()
)`;

const memory = createMemoryStore();

/**
 * With a database every server instance shares one view of the room, so
 * visitors on different instances still see each other. Without one (local
 * dev) or if it fails, each instance keeps its own list in memory.
 */
const database: PresenceStore = {
  async touch(ping) {
    await ensureSchema("studio_presence", SCHEMA);
    const key = publicKey(ping.id);
    const [x, y, z] = ping.p;
    await query(
      `INSERT INTO studio_presence (key, x, y, z, seen_at) VALUES ($1, $2, $3, $4, now())
       ON CONFLICT (key) DO UPDATE SET x = EXCLUDED.x, y = EXCLUDED.y, z = EXCLUDED.z, seen_at = now()`,
      [key, x, y, z]
    );
    // Sweep old rows now and then rather than on every heartbeat.
    if (Math.random() < 0.05) await query(`DELETE FROM studio_presence WHERE seen_at < now() - interval '5 minutes'`);
    const rows = await query<{ key: string; x: number; y: number; z: number }>(
      `SELECT key, x, y, z FROM studio_presence
       WHERE key <> $1 AND seen_at > now() - ($2::int * interval '1 millisecond')
       ORDER BY seen_at DESC LIMIT $3`,
      [key, PRESENCE_TTL_MS, MAX_OTHERS]
    );
    return rows.map((row) => toVisitor(row.key, [Number(row.x), Number(row.y), Number(row.z)]));
  },
};

export async function POST(req: NextRequest) {
  if (isRateLimited("presence", clientIp(req), RATE_LIMIT, RATE_WINDOW_MS)) {
    return NextResponse.json({ error: "Too many heartbeats" }, { status: 429 });
  }
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
  }
  const ping = parsePing(body);
  if (!ping) return NextResponse.json({ error: "Invalid heartbeat" }, { status: 400 });

  let others: Visitor[];
  try {
    others = process.env.DATABASE_URL ? await database.touch(ping, Date.now()) : await memory.touch(ping, Date.now());
  } catch (error) {
    console.error("Presence store failed, using memory:", error instanceof Error ? error.message : error);
    others = await memory.touch(ping, Date.now());
  }
  return NextResponse.json({ others }, { headers: { "Cache-Control": "no-store" } });
}
