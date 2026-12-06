import { describe, expect, it } from "vitest";
import { createAmbience } from "./ambience";

describe("createAmbience", () => {
  it("is a silent no-op where there is no Web Audio", () => {
    const sound = createAmbience();
    expect(() => {
      sound.update({ weather: "rain", phase: "night", typing: true, present: true });
      sound.setListener([0, 1, 2], [0, 0, -1], [0, 1, 0]);
      sound.cue("chime");
      sound.dispose();
    }).not.toThrow();
    expect(sound.running).toBe(false);
  });
});
