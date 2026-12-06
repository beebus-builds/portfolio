import { afterEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";
import { POST } from "./route";

function ping(body: unknown, ip: string): NextRequest {
  return new NextRequest("http://localhost:3002/api/presence", {
    method: "POST",
    headers: { "content-type": "application/json", "x-forwarded-for": ip },
    body: typeof body === "string" ? body : JSON.stringify(body),
  });
}

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("POST /api/presence", () => {
  it("rejects malformed heartbeats", async () => {
    expect((await POST(ping("{not json", "10.1.0.1"))).status).toBe(400);
    expect((await POST(ping({ id: "x", p: [0, 0, 0] }, "10.1.0.1"))).status).toBe(400);
  });

  it("lets two visitors see each other without exposing their ids", async () => {
    vi.stubEnv("DATABASE_URL", "");
    await POST(ping({ id: "route-visitor-one", p: [0.5, 1.2, 0.4] }, "10.1.0.2"));
    const response = await POST(ping({ id: "route-visitor-two", p: [0, 1, 1] }, "10.1.0.3"));
    expect(response.status).toBe(200);
    const { others } = (await response.json()) as { others: { key: string; p: number[]; name: string }[] };
    const one = others.find((v) => v.p[0] === 0.5);
    expect(one).toBeTruthy();
    expect(JSON.stringify(others)).not.toContain("route-visitor-one");
    expect(one!.name).toMatch(/ /);
  });

  it("rate limits a flood from one address", async () => {
    vi.stubEnv("DATABASE_URL", "");
    let last = 200;
    for (let i = 0; i < 95; i++) last = (await POST(ping({ id: "flood-visitor-1", p: [0, 1, 0] }, "10.1.0.9"))).status;
    expect(last).toBe(429);
  });
});
