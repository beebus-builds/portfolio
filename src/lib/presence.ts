import { createHash } from "node:crypto";

/**
 * Live presence: every open homepage sends a heartbeat with the point in the
 * room its cursor is hovering, and gets back everyone else's. Other visitors
 * show up as fireflies drifting through the studio.
 *
 * Nothing personal is stored: a random per-tab id, a point in the room and a
 * timestamp. Ids are hashed before they are shown to anyone else, so one
 * visitor can never post heartbeats as another.
 */

export const PRESENCE_TTL_MS = 12_000;
export const MAX_OTHERS = 8;

export type Point = [number, number, number];
export type Ping = { id: string; p: Point };
export type Visitor = { key: string; p: Point; hue: number; name: string };

/** The studio's walls, so a crafted point can't put a firefly outside the room. */
const BOUNDS = { x: [-2.1, 2.3], y: [0.15, 2.6], z: [-0.65, 2.3] } as const;

const clamp = (v: number, [lo, hi]: readonly [number, number]) => Math.min(hi, Math.max(lo, v));

export function parsePing(body: unknown): Ping | null {
  if (typeof body !== "object" || body === null) return null;
  const { id, p } = body as { id?: unknown; p?: unknown };
  if (typeof id !== "string" || !/^[A-Za-z0-9-]{8,64}$/.test(id)) return null;
  if (!Array.isArray(p) || p.length !== 3 || !p.every((n) => typeof n === "number" && Number.isFinite(n))) return null;
  const [x, y, z] = p as number[];
  const round = (n: number) => Math.round(n * 1000) / 1000;
  return { id, p: [round(clamp(x!, BOUNDS.x)), round(clamp(y!, BOUNDS.y)), round(clamp(z!, BOUNDS.z))] };
}

/** The id other visitors see: stable for a session, useless for spoofing. */
export function publicKey(id: string): string {
  return createHash("sha256").update(`presence:${id}`).digest("hex").slice(0, 12);
}

const ADJECTIVES = ["teal", "amber", "quiet", "swift", "sleepy", "bright", "curious", "mellow", "cosmic", "gentle", "lucky", "misty"];
const CREATURES = ["fox", "owl", "moth", "otter", "heron", "lynx", "koi", "wren", "panda", "yak", "gecko", "crane"];

/** A friendly, deterministic look for a visitor: a colour and a two-word name. */
export function visitorLook(key: string): { hue: number; name: string } {
  let h = 2166136261;
  for (let i = 0; i < key.length; i++) h = Math.imul(h ^ key.charCodeAt(i), 16777619);
  const n = h >>> 0;
  return {
    hue: n % 360,
    name: `${ADJECTIVES[(n >>> 9) % ADJECTIVES.length]} ${CREATURES[(n >>> 17) % CREATURES.length]}`,
  };
}

export function toVisitor(key: string, p: Point): Visitor {
  return { key, p, ...visitorLook(key) };
}

export type PresenceStore = {
  /** Record a heartbeat and return everyone else still here. */
  touch: (ping: Ping, now: number) => Promise<Visitor[]>;
};

/** One server's view of who is here: enough locally and on a single instance. */
export function createMemoryStore(maxEntries = 500): PresenceStore {
  const seen = new Map<string, { p: Point; at: number }>();
  return {
    async touch(ping, now) {
      const self = publicKey(ping.id);
      seen.delete(self);
      seen.set(self, { p: ping.p, at: now });
      const others: Visitor[] = [];
      for (const [key, entry] of seen) {
        if (now - entry.at > PRESENCE_TTL_MS) seen.delete(key);
        else if (key !== self) others.push(toVisitor(key, entry.p));
      }
      // Map order is insertion order: drop the stalest if a flood arrives.
      while (seen.size > maxEntries) seen.delete(seen.keys().next().value!);
      return others.slice(-MAX_OTHERS);
    },
  };
}
