// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";

vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn(), prefetch: vi.fn() }) }));
// The WebGL scene is out of scope here; this test covers the no-WebGL fallback.
vi.mock("next/dynamic", () => ({ default: () => () => null }));

import Studio from "./Studio";

beforeEach(() => {
  // jsdom has no canvas: report "no WebGL" quietly so the flat fallback renders.
  vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(null);
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe("Studio", () => {
  it("keeps the homepage to the room only", () => {
    render(<Studio />);

    expect(screen.getByText(/Bibash is at the desk/)).toBeTruthy();
    expect(screen.queryByRole("textbox")).toBeNull();
    // Without WebGL the room chrome keeps what still works: the chat, the
    // guestbook and the lights. Sound and head tracking need the 3D room.
    expect(screen.queryAllByRole("button").map((b) => b.textContent)).toEqual([
      "💬 ask Bibash",
      "📌 guestbook",
      "◐ lights live",
    ]);
    expect(screen.getByRole("button", { name: "Toggle the room lights" })).toBeTruthy();
    expect(screen.queryByText(/Now playing/)).toBeNull();
    expect(screen.queryByText(/Coffee/)).toBeNull();

    // Without WebGL the dock is still the way through the portfolio.
    const nav = screen.getByRole("navigation", { name: "Portfolio pages" });
    expect(nav.querySelectorAll("a").length).toBe(9); // 8 rooms + 1 summary + lights button is not a link
    expect(screen.getByText("Projects").closest("a")?.getAttribute("href")).toBe("/projects");
    expect(screen.getByText("Summary").closest("a")?.getAttribute("href")).toBe("/summary");
  });

  it("opens the chat with Bibash and the guestbook from the dock", () => {
    render(<Studio />);

    fireEvent.click(screen.getByRole("button", { name: "💬 ask Bibash" }));
    expect(screen.getByRole("dialog", { name: "Ask Bibash" })).toBeTruthy();
    expect(screen.getByRole("textbox", { name: "Your question" })).toBeTruthy();
    fireEvent.keyDown(screen.getByRole("textbox", { name: "Your question" }), { key: "Escape" });
    expect(screen.queryByRole("dialog", { name: "Ask Bibash" })).toBeNull();

    fireEvent.click(screen.getByRole("button", { name: "📌 guestbook" }));
    expect(screen.getByRole("dialog", { name: "The guestbook" })).toBeTruthy();
  });
});
