import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";

vi.mock("@/lib/guestbook", () => ({
  listNotes: vi.fn(),
  addNote: vi.fn(),
  deleteNote: vi.fn(),
}));

import { addNote, deleteNote, listNotes } from "@/lib/guestbook";
import { DELETE, GET, POST } from "./route";

function post(body: unknown, ip: string): NextRequest {
  return new NextRequest("http://localhost:3002/api/guestbook", {
    method: "POST",
    headers: { "content-type": "application/json", "x-forwarded-for": ip },
    body: JSON.stringify(body),
  });
}

const note = { id: 1, name: "Ada", message: "hi!", color: "#ffe27a", created_at: "2026-12-01T00:00:00Z" };

beforeEach(() => {
  vi.mocked(listNotes).mockResolvedValue([note]);
  vi.mocked(addNote).mockResolvedValue(note);
  vi.mocked(deleteNote).mockResolvedValue(true);
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.clearAllMocks();
});

describe("/api/guestbook", () => {
  it("shows an empty, offline board without a database", async () => {
    vi.stubEnv("DATABASE_URL", "");
    expect(await (await GET()).json()).toEqual({ notes: [], offline: true });
    const response = await POST(post({ message: "hello there" }, "10.2.0.1"));
    expect(response.status).toBe(503);
    expect(addNote).not.toHaveBeenCalled();
  });

  it("lists and pins notes with a database", async () => {
    vi.stubEnv("DATABASE_URL", "postgres://test");
    expect(await (await GET()).json()).toEqual({ notes: [note], offline: false });
    const response = await POST(post({ name: "Ada", message: "hi!" }, "10.2.0.2"));
    expect(response.status).toBe(201);
    expect(addNote).toHaveBeenCalledWith({ name: "Ada", message: "hi!", color: "#ffe27a" });
  });

  it("rejects invalid notes before touching the database", async () => {
    vi.stubEnv("DATABASE_URL", "postgres://test");
    const response = await POST(post({ message: "see www.spam.example" }, "10.2.0.3"));
    expect(response.status).toBe(400);
    expect(addNote).not.toHaveBeenCalled();
  });

  it("limits each visitor to a few notes", async () => {
    vi.stubEnv("DATABASE_URL", "postgres://test");
    const statuses = [];
    for (let i = 0; i < 4; i++) statuses.push((await POST(post({ message: `note ${i}` }, "10.2.0.4"))).status);
    expect(statuses).toEqual([201, 201, 201, 429]);
  });

  it("degrades to offline when the database read fails", async () => {
    vi.stubEnv("DATABASE_URL", "postgres://test");
    vi.mocked(listNotes).mockRejectedValue(new Error("down"));
    vi.spyOn(console, "error").mockImplementation(() => {});
    expect(await (await GET()).json()).toEqual({ notes: [], offline: true });
  });

  it("only lets the admin delete notes", async () => {
    vi.stubEnv("ADMIN_TOKEN", "secret-token");
    const del = (auth?: string, id = "1") =>
      DELETE(new NextRequest(`http://localhost:3002/api/guestbook?id=${id}`, { method: "DELETE", headers: auth ? { authorization: auth } : {} }));
    expect((await del()).status).toBe(401);
    expect((await del("Bearer wrong")).status).toBe(401);
    expect((await del("Bearer secret-token", "abc")).status).toBe(400);
    expect((await del("Bearer secret-token")).status).toBe(200);
    expect(deleteNote).toHaveBeenCalledWith(1);
  });
});
