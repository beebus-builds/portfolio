"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";
import { MusicIcon } from "@/components/icons";
import { Sound } from "@/lib/sound";

/**
 * The only switch for the site's sound: the generative ambient score, the
 * ship's thruster and the terminal's key clicks all sit behind it.
 *
 * Nothing plays on load. If the visitor left sound on last time, the first
 * gesture anywhere on the page starts it — the browser will not let an
 * AudioContext run before a gesture, and holding a silent "on" state would be
 * a lie. "M" toggles it from the keyboard, except while typing.
 */
export function SoundToggle() {
  const buttonRef = useRef<HTMLButtonElement>(null);
  const playing = useSyncExternalStore(
    Sound.subscribe,
    Sound.isPlaying,
    () => false,
  );

  useEffect(() => {
    Sound.restore();

    // Start restored-but-not-yet-playing audio on the first gesture that is
    // not the toggle itself. The toggle's own click decides on/off directly.
    const arm = () => {
      if (Sound.getEnabled() && !Sound.isPlaying()) Sound.enable();
    };

    const onPointerDown = (event: PointerEvent) => {
      if (buttonRef.current?.contains(event.target as Node)) return;
      arm();
    };

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      const target = event.target as HTMLElement | null;
      const tag = target?.tagName ?? "";
      if (
        target?.isContentEditable ||
        tag === "INPUT" ||
        tag === "TEXTAREA" ||
        tag === "SELECT"
      ) {
        return;
      }
      if (event.key.toLowerCase() === "m") {
        if (Sound.isPlaying()) Sound.disable();
        else Sound.enable();
        return;
      }
      arm();
    };

    window.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, []);

  return (
    <button
      ref={buttonRef}
      type="button"
      onClick={() => {
        if (Sound.isPlaying()) Sound.disable();
        else Sound.enable();
      }}
      aria-pressed={playing}
      aria-label={playing ? "Mute ambient sound" : "Play ambient sound"}
      title={playing ? "Mute ambient sound (M)" : "Play ambient sound (M)"}
      className="on-space group flex h-9 shrink-0 items-center gap-2 rounded-full border border-line px-2.5 text-muted transition hover:border-accent hover:text-accent aria-pressed:border-accent/60 aria-pressed:text-accent sm:px-3"
    >
      <MusicIcon className="size-4" />
      <span aria-hidden="true" data-on={playing} className="eq hidden items-end gap-[2px] sm:flex">
        <span />
        <span />
        <span />
      </span>
    </button>
  );
}
