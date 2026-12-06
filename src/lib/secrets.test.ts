import { describe, expect, it } from "vitest";
import { EGGS } from "./eggs";
import { restoreFound, SECRETS } from "./secrets";

describe("UV notes", () => {
  it("are unique and sit inside the studio", () => {
    expect(new Set(SECRETS.map((s) => s.id)).size).toBe(SECRETS.length);
    for (const { position } of SECRETS) {
      const [x, y, z] = position;
      expect(x).toBeGreaterThanOrEqual(-2.2);
      expect(x).toBeLessThanOrEqual(2.3);
      expect(y).toBeGreaterThan(0);
      expect(y).toBeLessThan(3.2);
      expect(z).toBeGreaterThanOrEqual(-0.75);
    }
  });

  it("hint at secrets that really work", () => {
    const text = SECRETS.flatMap((s) => s.lines).join(" ").toLowerCase();
    expect(text).toContain(EGGS.coffee.join(""));
    expect(text).toContain(EGGS.hire.join(""));
  });

  it("restores only known, unique ids from storage", () => {
    expect(restoreFound(JSON.stringify(["coffee", "coffee", "nope", 4]))).toEqual(["coffee"]);
    expect(restoreFound("{broken")).toEqual([]);
    expect(restoreFound(null)).toEqual([]);
  });
});
