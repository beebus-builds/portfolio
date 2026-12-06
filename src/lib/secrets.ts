/**
 * Notes written in UV ink around the studio. They only show up when the
 * lights are off and the visitor's flashlight passes over them, and each one
 * hints at another secret in the room.
 */

export type Secret = {
  id: string;
  lines: string[];
  /** Where the note is, in the studio's coordinates (metres). */
  position: [number, number, number];
  rotation: [number, number, number];
};

const BACK_WALL = -0.728;
const SIDE_WALL = -2.188;

export const SECRETS: Secret[] = [
  { id: "coffee", lines: ["running on fumes.", "type: coffee"], position: [0.52, 1.72, BACK_WALL], rotation: [0, 0, -0.06] },
  { id: "konami", lines: ["↑ ↑ ↓ ↓ ← → ← → B A", "(party mode)"], position: [SIDE_WALL, 2.12, 1.25], rotation: [0, Math.PI / 2, 0.04] },
  { id: "hire", lines: ["shortcut for recruiters:", "sudo hire bibash"], position: [SIDE_WALL, 0.78, 1.45], rotation: [0, Math.PI / 2, -0.05] },
  { id: "commute", lines: ["press D and I'll", "drive to the office"], position: [1.22, 0.62, BACK_WALL], rotation: [0, 0, 0.04] },
  { id: "ask", lines: ["I talk back.", "press / and ask me"], position: [-1.62, 0.62, BACK_WALL], rotation: [0, 0, 0.05] },
];

export const SECRETS_STORE = "studio.secrets.found";

/** Found ids from storage, keeping only ones that still exist. */
export function restoreFound(raw: string | null): string[] {
  try {
    const parsed: unknown = raw ? JSON.parse(raw) : [];
    if (!Array.isArray(parsed)) return [];
    const known = new Set(SECRETS.map((s) => s.id));
    return [...new Set(parsed.filter((id): id is string => typeof id === "string" && known.has(id)))];
  } catch {
    return [];
  }
}
