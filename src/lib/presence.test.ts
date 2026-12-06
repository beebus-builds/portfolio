import { describe, expect, it } from "vitest";
import { createMemoryStore, MAX_OTHERS, parsePing, PRESENCE_TTL_MS, publicKey, visitorLook } from "./presence";

describe("parsePing", () => {
  it("accepts a well-formed heartbeat and clamps it inside the room", () => {
    expect(parsePing({ id: "abcd-1234-efgh", p: [99, -5, 0.12345] })).toEqual({ id: "abcd-1234-efgh", p: [2.3, 0.15, 0.123] });
  });

  it("rejects bad ids and points", () => {
    expect(parsePing(null)).toBeNull();
    expect(parsePing({ id: "short", p: [0, 1, 0] })).toBeNull();
    expect(parsePing({ id: "has spaces in it!", p: [0, 1, 0] })).toBeNull();
    expect(parsePing({ id: "abcd-1234-efgh", p: [0, 1] })).toBeNull();
    expect(parsePing({ id: "abcd-1234-efgh", p: [0, Number.NaN, 0] })).toBeNull();
    expect(parsePing({ id: "abcd-1234-efgh", p: ["0", 1, 0] })).toBeNull();
  });
});

describe("visitors", () => {
  it("hashes ids so they can't be replayed, and gives each a stable look", () => {
    expect(publicKey("abcd-1234-efgh")).toMatch(/^[0-9a-f]{12}$/);
    expect(publicKey("abcd-1234-efgh")).not.toContain("abcd");
    const look = visitorLook("k1");
    expect(look).toEqual(visitorLook("k1"));
    expect(look.hue).toBeGreaterThanOrEqual(0);
    expect(look.hue).toBeLessThan(360);
    expect(look.name).toMatch(/^[a-z]+ [a-z]+$/);
  });

  it("returns everyone else, and forgets visitors who left", async () => {
    const store = createMemoryStore();
    expect(await store.touch({ id: "visitor-aaaa", p: [0, 1, 0] }, 1000)).toEqual([]);
    const seenByB = await store.touch({ id: "visitor-bbbb", p: [1, 1, 1] }, 2000);
    expect(seenByB).toHaveLength(1);
    expect(seenByB[0]!.key).toBe(publicKey("visitor-aaaa"));
    expect(seenByB[0]!.p).toEqual([0, 1, 0]);
    // A is gone once the TTL passes without a heartbeat.
    expect(await store.touch({ id: "visitor-bbbb", p: [1, 1, 1] }, 1000 + PRESENCE_TTL_MS + 1)).toEqual([]);
  });

  it("caps how many others are returned", async () => {
    const store = createMemoryStore();
    for (let i = 0; i < 20; i++) await store.touch({ id: `visitor-${i}-xxxx`, p: [0, 1, 0] }, 1000);
    expect(await store.touch({ id: "visitor-self", p: [0, 1, 0] }, 1000)).toHaveLength(MAX_OTHERS);
  });
});
