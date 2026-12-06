import { describe, expect, it } from "vitest";
import { cleanText, MAX_MESSAGE, NOTE_COLORS, validateNote } from "./guestbookRules";

describe("validateNote", () => {
  it("cleans and accepts a normal note", () => {
    const result = validateNote({ name: "  Ada  ", message: "Lovely   studio!\n\nThe rain is a nice touch.", color: NOTE_COLORS[2] });
    expect(result).toEqual({ ok: true, value: { name: "Ada", message: "Lovely studio! The rain is a nice touch.", color: NOTE_COLORS[2] } });
  });

  it("defaults a blank name and an unknown colour", () => {
    const result = validateNote({ name: "", message: "hi there", color: "#000" });
    expect(result).toEqual({ ok: true, value: { name: "A visitor", message: "hi there", color: NOTE_COLORS[0] } });
  });

  it("refuses links, empty and overlong notes, and filled honeypots", () => {
    expect(validateNote({ message: "check out https://spam.example" }).ok).toBe(false);
    expect(validateNote({ message: "visit cheap-stuff.xyz now" }).ok).toBe(false);
    expect(validateNote({ message: "mail me at a@b.co" }).ok).toBe(false);
    expect(validateNote({ message: " " }).ok).toBe(false);
    expect(validateNote({ message: "x".repeat(MAX_MESSAGE + 1) }).ok).toBe(false);
    expect(validateNote({ message: "hello", website: "bot.example" }).ok).toBe(false);
    expect(validateNote({ message: "hello", name: "n".repeat(30) }).ok).toBe(false);
    expect(validateNote("nope").ok).toBe(false);
  });

  it("strips control and invisible characters", () => {
    expect(cleanText("a\u0000b\u200bc\u2028d")).toBe("a b c d");
  });
});
