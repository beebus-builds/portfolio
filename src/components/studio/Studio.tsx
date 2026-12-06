"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState, ViewTransition } from "react";
import { createAmbience, type Ambience } from "@/lib/ambience";
import { createEggMatcher, type Egg } from "@/lib/eggs";
import type { GuestNote } from "@/lib/guestbookRules";
import { HeadTrackingError, startHeadTracking, type HeadPose } from "@/lib/headTracking";
import { isSleepingHour, nepalClock, nepalHour, type ClockTime, type Weather } from "@/lib/live";
import { createLofiPlayer, type LofiPlayer } from "@/lib/lofi";
import type { Visitor } from "@/lib/presence";
import { restoreFound, SECRETS, SECRETS_STORE } from "@/lib/secrets";
import {
  COMMUTE_MINUTES,
  PLAYLIST,
  ROUTES,
  phaseForHour,
  routeByKey,
  routeBySlug,
  sip,
  trackIndexForPhase,
  type DayPhase,
  type MediaItem,
  type Where,
  whereIs,
} from "@/lib/studio";
import type { Attention, SceneTarget } from "./StudioScene";
import AskPanel from "./AskPanel";
import GuestbookPanel from "./GuestbookPanel";
import LoadingScreen from "./LoadingScreen";
import MediaDeck from "./MediaDeck";

const StudioScene = dynamic(() => import("./StudioScene"), {
  ssr: false,
  loading: () => <div className="studio__loading">Setting up the desk…</div>,
});

const AUTO_SIP_MS = 19000;
const SIP_LANDS_MS = 1500;
const REFILL_MS = 2600;
/** How long the camera glides toward a clicked object before navigating. */
const DIVE_MS = 750;
/** The character turns round to wave hello for this long on arrival. */
const GREETING_MS = 2600;
const PARTY_BPM = 124;
/** How long the drive loading screen stays up, before the office is open. */
const COMMUTE_LOADING_MS = 2_000;
/** How often the room re-reads the Sindhuli clock, and refreshes live data. */
const CLOCK_TICK_MS = 15_000;
const LIVE_REFRESH_MS = 30 * 60 * 1000;
/** The monitor remembers what was playing, and how loud, between visits. */
const MEDIA_STORE = "studio.media.last";
const VOLUME_STORE = "studio.media.volume";
/** How long a speech bubble stays up when Bibash says something. */
const QUIP_MS = 4200;
/** The soundscape remembers whether the visitor turned it on. */
const SOUND_STORE = "studio.sound";
const PRESENCE_ID_STORE = "studio.presence.id";
const PRESENCE_MS = 2500;

/** Room lights: follow Sindhuli's clock, off (flashlight mode), or forced on. */
type Lights = "live" | "off" | "on";

function isTypingInField(target: EventTarget | null) {
  return target instanceof HTMLElement && (target.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName));
}

/** A stored media item, validated just enough to hand back to the player. */
function restoreMedia(): MediaItem | null {
  try {
    const raw = window.localStorage.getItem(MEDIA_STORE);
    const item: unknown = raw ? JSON.parse(raw) : null;
    if (typeof item !== "object" || item === null) return null;
    const record = item as Record<string, unknown>;
    const kinds = ["youtube", "vimeo", "audio", "video", "link", "radio"];
    if (
      typeof record.id !== "string" ||
      typeof record.title !== "string" ||
      typeof record.url !== "string" ||
      typeof record.src !== "string" ||
      typeof record.kind !== "string" ||
      !kinds.includes(record.kind)
    ) {
      return null;
    }
    return item as MediaItem;
  } catch {
    return null;
  }
}

function restoreVolume(): number {
  try {
    const raw = window.localStorage.getItem(VOLUME_STORE);
    const value = raw === null ? Number.NaN : Number(raw);
    return Number.isFinite(value) ? Math.min(1, Math.max(0, value)) : 0.8;
  } catch {
    return 0.8;
  }
}

/**
 * The homepage is just the room: the character, the desk and the things around
 * it. Clicking an object in the scene is how you move through the portfolio.
 * The window shows Sindhuli's real time and weather, the monitor types real
 * commits, and a few secrets reward anyone who types the right thing.
 */
export default function Studio() {
  const router = useRouter();
  // The room follows Sindhuli's clock; the lights switch can override it.
  const [clock, setClock] = useState<ClockTime | null>(null);
  const [lights, setLights] = useState<Lights>("live");
  const lightsOverride: DayPhase | null = lights === "off" ? "night" : lights === "on" ? "afternoon" : null;
  const blackout = lights === "off";
  const livePhase: DayPhase = clock ? phaseForHour(clock.hours) : "night";
  const phase = lightsOverride ?? livePhase;
  /** Talking to Bibash: the chat panel, and what he's doing in the conversation. */
  const [askOpen, setAskOpen] = useState(false);
  const [attention, setAttention] = useState<Attention | null>(null);
  const sleeping = !!clock && isSleepingHour(clock.hours) && lights === "live" && !askOpen;
  const [webgl, setWebgl] = useState<boolean | null>(null);
  /** The GPU dropped the 3D room mid-visit; it cannot come back by itself. */
  const [gpuLost, setGpuLost] = useState(false);
  const [reduced, setReduced] = useState(false);
  const [leaving, setLeaving] = useState<string | null>(null);
  const [greeting, setGreeting] = useState(true);
  const [weather, setWeather] = useState<Weather | null>(null);
  const [gitLog, setGitLog] = useState<string[] | null>(null);
  const [party, setParty] = useState(false);
  const [hired, setHired] = useState(false);
  /** The browser is open on the monitor screen. */
  const [browserOpen, setBrowserOpen] = useState(false);
  /** The room whose blurb is showing under the dock. */
  const [hint, setHint] = useState<string | null>(null);
  /** Temporary hint shown when clicking desk gadgets (weather, clock). */
  const [tempHint, setTempHint] = useState<string | null>(null);
  /** Other visitors in the room right now, and where this visitor's cursor is. */
  const [visitors, setVisitors] = useState<Visitor[]>([]);
  const pointerWorld = useRef<[number, number, number] | null>(null);
  const player = useRef<LofiPlayer | null>(null);

  const [coffee, setCoffee] = useState(1);
  const [sipCount, setSipCount] = useState(0);
  const coffeeRef = useRef(1);
  const busySipping = useRef(false);
  const timers = useRef<number[]>([]);
  const later = useCallback((fn: () => void, ms: number) => {
    const id = window.setTimeout(fn, ms);
    timers.current.push(id);
  }, []);

  /* ---------- commute state ---------- */
  /** Where Bibash is right now: studio (home) or office. Follows Sindhuli's clock. */
  const liveHour = nepalHour(new Date());
  const [location, setLocation] = useState<Where>(whereIs(liveHour));
  /** Mid-drive: walking out, or coming back. */
  const [commute, setCommute] = useState<"out" | "in" | null>(null);
  const roamToken = useRef(0);
  /** Shown while the drive plays out. */
  const [driving, setDriving] = useState(false);

  const onDoor = useCallback(() => {
    // He has walked out the door: play the drive loading screen, then he's at the office.
    if (commute !== "out") return;
    setDriving(true);
    later(() => {
      setLocation("office");
      setCommute(null);
      setDriving(false);
    }, COMMUTE_LOADING_MS);
  }, [commute, later]);

  const onSeated = useCallback(() => {
    // He has walked back in and sat down: he's home at the desk again.
    if (commute !== "in") return;
    setLocation("studio");
    setCommute(null);
    setDriving(false);
  }, [commute]);

  /** Bibash leaves for the office at 9:30 and comes back at 6. */
  useEffect(() => {
    const update = () => {
      const hour = nepalHour(new Date());
      const at = whereIs(hour);
      if (at !== location && !commute && !driving) {
        if (location === "studio") setCommute("out");
        else setCommute("in");
      }
    };
    const id = window.setInterval(update, 10_000);
    return () => window.clearInterval(id);
  }, [location, commute, driving]);

  /* ---------- media on the monitor ---------- */
  const [mediaDeckOpen, setMediaDeckOpen] = useState(false);
  const [mediaPlaying, setMediaPlaying] = useState<MediaItem | null>(null);
  const [volume, setVolume] = useState(0.8);
  const playMedia = useCallback((item: MediaItem) => {
    if (item.kind === "radio") {
      // The built-in stations are synthesised, not streamed.
      const track = PLAYLIST.find((entry) => `radio-${entry.id}` === item.id);
      if (track) {
        player.current ??= createLofiPlayer();
        player.current.play(track);
      }
    } else {
      // A real file or embed takes over from the radio.
      player.current?.pause();
    }
    setMediaPlaying(item);
    try {
      window.localStorage.setItem(MEDIA_STORE, JSON.stringify(item));
    } catch {
      /* private mode: the monitor just won't remember */
    }
  }, []);

  const stopMedia = useCallback(() => {
    player.current?.pause();
    setMediaPlaying(null);
    try {
      window.localStorage.removeItem(MEDIA_STORE);
    } catch {
      /* private mode */
    }
  }, []);

  // Restore the last station and volume once, after hydration.
  useEffect(() => {
    setMediaPlaying(restoreMedia());
    setVolume(restoreVolume());
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem(VOLUME_STORE, String(volume));
    } catch {
      /* private mode */
    }
  }, [volume]);

  /* ---------- Bibash says things ---------- */
  const [quip, setQuip] = useState<string | null>(null);

  const say = useCallback(
    (line: string, ms = QUIP_MS) => {
      setQuip(line);
      later(() => setQuip((current) => (current === line ? null : current)), ms);
    },
    [later]
  );

  /* ---------- the soundscape ---------- */
  const audio = useRef<Ambience | null>(null);
  const [soundOn, setSoundOn] = useState(false);
  const startSound = useCallback(() => {
    audio.current ??= createAmbience();
    audio.current.start();
    setSoundOn(true);
  }, []);
  const toggleSound = useCallback(() => {
    const next = !audio.current?.running;
    if (next) startSound();
    else {
      audio.current?.stop();
      setSoundOn(false);
    }
    try {
      window.localStorage.setItem(SOUND_STORE, next ? "on" : "off");
    } catch {
      /* private mode */
    }
  }, [startSound]);

  // A returning visitor who left the sound on gets it back at their first
  // click or keypress (browsers won't start audio before a gesture).
  useEffect(() => {
    let wanted = false;
    try {
      wanted = window.localStorage.getItem(SOUND_STORE) === "on";
    } catch {
      /* private mode */
    }
    if (!wanted) return;
    const resume = () => {
      if (!audio.current?.running) startSound();
    };
    window.addEventListener("pointerdown", resume, { once: true });
    window.addEventListener("keydown", resume, { once: true });
    return () => {
      window.removeEventListener("pointerdown", resume);
      window.removeEventListener("keydown", resume);
    };
  }, [startSound]);

  useEffect(
    () => () => {
      audio.current?.dispose();
      audio.current = null;
    },
    []
  );

  /* ---------- head tracking: the screen becomes a window ---------- */
  const headRef = useRef<HeadPose | null>(null);
  const stopHead = useRef<(() => void) | null>(null);
  const headToken = useRef(0);
  const [head, setHead] = useState<"off" | "starting" | "on">("off");
  const toggleHead = useCallback(() => {
    headToken.current += 1;
    if (stopHead.current || head !== "off") {
      stopHead.current?.();
      stopHead.current = null;
      headRef.current = null;
      setHead("off");
      return;
    }
    const token = headToken.current;
    setHead("starting");
    setTempHint("Starting the camera… it stays on your device.");
    startHeadTracking((pose) => {
      headRef.current = pose;
    })
      .then((stop) => {
        if (token !== headToken.current) {
          stop();
          return;
        }
        stopHead.current = stop;
        setHead("on");
        setTempHint("Head tracking on. Move your head and the room moves with you.");
        later(() => setTempHint(null), 4500);
      })
      .catch((error: unknown) => {
        if (token !== headToken.current) return;
        setHead("off");
        const reason = error instanceof HeadTrackingError ? error.reason : "failed";
        setTempHint(
          reason === "denied"
            ? "Camera permission was declined, so the room stays mouse-driven."
            : reason === "unsupported"
              ? "This browser can't share a camera here."
              : "Head tracking couldn't start. The mouse still moves the view."
        );
        later(() => setTempHint(null), 5000);
      });
  }, [head, later]);

  useEffect(
    () => () => {
      headToken.current += 1;
      stopHead.current?.();
    },
    []
  );

  /* ---------- the guestbook corkboard ---------- */
  const [guestOpen, setGuestOpen] = useState(false);
  const [notes, setNotes] = useState<GuestNote[]>([]);
  const [boardOffline, setBoardOffline] = useState(false);
  const boardNotes = useMemo(() => notes.map(({ id, name, message, color }) => ({ id, name, message, color })), [notes]);
  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/guestbook", { signal: controller.signal })
      .then((response) => (response.ok ? response.json() : null))
      .then((data: { notes?: GuestNote[]; offline?: boolean } | null) => {
        if (!data) return;
        if (Array.isArray(data.notes)) setNotes(data.notes);
        setBoardOffline(!!data.offline);
      })
      .catch(() => {});
    return () => controller.abort();
  }, []);
  const onPinned = useCallback((note: GuestNote) => {
    setNotes((current) => [note, ...current.filter((n) => n.id !== note.id)]);
    audio.current?.cue("pin");
  }, []);

  /* ---------- notes in UV ink, found by flashlight ---------- */
  const [found, setFound] = useState<string[]>([]);
  const foundRef = useRef<string[]>([]);
  useEffect(() => {
    let restored: string[] = [];
    try {
      restored = restoreFound(window.localStorage.getItem(SECRETS_STORE));
    } catch {
      /* private mode */
    }
    foundRef.current = restored;
    setFound(restored);
  }, []);

  useEffect(() => {
    // The room keeps Sindhuli's clock, not the visitor's, and keeps it live.
    setClock(nepalClock(Date.now()));
    const tick = window.setInterval(() => setClock(nepalClock(Date.now())), CLOCK_TICK_MS);
    const prefersReduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
    setReduced(prefersReduced);
    try {
      const canvas = document.createElement("canvas");
      setWebgl(!!(canvas.getContext("webgl2") || canvas.getContext("webgl")));
    } catch {
      setWebgl(false);
    }
    const greet = window.setTimeout(() => setGreeting(false), prefersReduced ? 0 : GREETING_MS);

    // Live details are a bonus: if the request fails the room is unchanged.
    // Re-read every half hour so a long visit sees the weather change.
    const controller = new AbortController();
    const loadLive = () =>
      fetch("/api/live", { signal: controller.signal })
        .then((response) => (response.ok ? response.json() : null))
        .then((data: { weather: Weather | null; gitLog: string[] | null } | null) => {
          if (!data) return;
          setWeather(data.weather);
          setGitLog(data.gitLog);
        })
        .catch(() => {});
    void loadLive();
    const refresh = window.setInterval(() => {
      if (!document.hidden) void loadLive();
    }, LIVE_REFRESH_MS);

    const pending = timers.current;
    return () => {
      window.clearTimeout(greet);
      window.clearInterval(tick);
      window.clearInterval(refresh);
      controller.abort();
      pending.forEach((id) => window.clearTimeout(id));
      player.current?.dispose();
      player.current = null;
    };
  }, []);

  const drinkCoffee = useCallback(() => {
    if (busySipping.current) return;
    busySipping.current = true;
    if (coffeeRef.current <= 0) {
      later(() => {
        coffeeRef.current = 1;
        setCoffee(1);
        busySipping.current = false;
      }, REFILL_MS);
      return;
    }
    setSipCount((count) => count + 1);
    later(() => {
      const left = sip(coffeeRef.current);
      coffeeRef.current = left;
      setCoffee(left);
    }, SIP_LANDS_MS);
    later(() => {
      busySipping.current = false;
    }, 3700);
  }, [later]);

  // The character reaches for the mug on their own now and then.
  useEffect(() => {
    if (sleeping) return;
    const id = window.setInterval(() => {
      if (!document.hidden) drinkCoffee();
    }, AUTO_SIP_MS);
    return () => window.clearInterval(id);
  }, [drinkCoffee, sleeping]);

  const onSecret = useCallback(
    (id: string) => {
      if (foundRef.current.includes(id)) return;
      const next = [...foundRef.current, id];
      foundRef.current = next;
      setFound(next);
      try {
        window.localStorage.setItem(SECRETS_STORE, JSON.stringify(next));
      } catch {
        /* private mode */
      }
      audio.current?.cue("chime");
      const secret = SECRETS.find((s) => s.id === id);
      setTempHint(
        next.length === SECRETS.length
          ? `All ${SECRETS.length} UV notes found. You really looked around. Say hi on the contact page?`
          : `UV note ${next.length}/${SECRETS.length}: “${secret?.lines.join(" ") ?? ""}”`
      );
      later(() => setTempHint(null), 6000);
    },
    [later]
  );

  // Presence: a heartbeat with where this visitor's cursor is in the room;
  // back comes everyone else, drawn as fireflies.
  useEffect(() => {
    if (!webgl) return;
    let id = "";
    try {
      id = window.sessionStorage.getItem(PRESENCE_ID_STORE) ?? "";
      if (!id) {
        id = crypto.randomUUID();
        window.sessionStorage.setItem(PRESENCE_ID_STORE, id);
      }
    } catch {
      id = Math.random().toString(36).slice(2) + Date.now().toString(36);
    }
    const controller = new AbortController();
    const beat = () => {
      if (document.hidden) return;
      fetch("/api/presence", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, p: pointerWorld.current ?? [0.3, 1.4, 1.2] }),
        signal: controller.signal,
      })
        .then((response) => (response.ok ? response.json() : null))
        .then((data: { others?: Visitor[] } | null) => {
          if (Array.isArray(data?.others)) setVisitors(data.others);
        })
        .catch(() => {});
    };
    beat();
    const timer = window.setInterval(beat, PRESENCE_MS);
    return () => {
      window.clearInterval(timer);
      controller.abort();
    };
  }, [webgl]);

  // Keep the soundscape in step with the room.
  const typing = !greeting && !leaving && !sleeping && !attention && location === "studio" && !commute;
  useEffect(() => {
    audio.current?.update({ weather: weather?.kind ?? null, phase, typing, present: location === "studio" && !commute });
  }, [weather, phase, typing, location, commute, soundOn]);

  // The mug clinks back onto the desk at the end of each sip.
  useEffect(() => {
    if (sipCount === 0) return;
    const id = window.setTimeout(() => audio.current?.cue("clink"), 3300);
    return () => window.clearTimeout(id);
  }, [sipCount]);

  // Lights off: a click, the curtains drawing, and a first-time hint.
  const firstBlackout = useRef(true);
  const lightsMounted = useRef(false);
  useEffect(() => {
    if (!lightsMounted.current) {
      lightsMounted.current = true;
      return;
    }
    audio.current?.cue("switch");
    if (blackout) {
      audio.current?.cue("curtain");
      if (firstBlackout.current) {
        firstBlackout.current = false;
        setTempHint(`Lights off. Your cursor is a flashlight. There are ${SECRETS.length} notes in UV ink somewhere…`);
        later(() => setTempHint(null), 6500);
      }
    }
  }, [blackout, later]);

  /* ---------- easter eggs ---------- */

  const togglePartyMusic = useCallback((on: boolean) => {
    if (on) {
      player.current ??= createLofiPlayer();
      player.current.play(PLAYLIST[trackIndexForPhase("afternoon")]!);
    } else {
      player.current?.pause();
    }
  }, []);

  const hatch = useCallback(
    (egg: Egg) => {
      if (egg === "coffee") drinkCoffee();
      else if (egg === "lights")
        // live → off (flashlight) → on (only worth it after dark) → live
        setLights((current) => (current === "live" ? "off" : current === "off" && (livePhase === "night" || livePhase === "evening") ? "on" : "live"));
      else if (egg === "hire") setHired(true);
      else if (egg === "party") {
        setParty((current) => {
          togglePartyMusic(!current);
          return !current;
        });
      }
    },
    [drinkCoffee, livePhase, togglePartyMusic]
  );

  useEffect(() => {
    const match = createEggMatcher();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setHired(false);
        setAskOpen(false);
        setGuestOpen(false);
        return;
      }
      if (isTypingInField(event.target) || event.ctrlKey || event.metaKey || event.altKey) return;
      const egg = match(event.key);
      if (egg) hatch(egg);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [hatch]);

  /* ---------- navigation ---------- */

  const onTarget = useCallback(
    (target: SceneTarget) => {
      if (target.kind === "page") {
        const route = routeBySlug(target.slug);
        if (!route || leaving) return;
        // Glide toward the object first, then let the room morph into the page.
        setLeaving(route.slug);
        router.prefetch(route.href);
        later(() => router.push(route.href), reduced ? 0 : DIVE_MS);
      } else if (target.kind === "coffee") {
        drinkCoffee();
      } else if (target.kind === "media") {
        setMediaDeckOpen(true);
      } else if (target.kind === "guestbook") {
        setGuestOpen(true);
      } else if (target.kind === "browser") {
        // Clicking the monitor toggles the browser on the screen.
        setBrowserOpen((open) => !open);
      } else if (target.kind === "character") {
        // Get up and stretch, or sit back down — and say something first.
        roamToken.current = roamToken.current + 1;
        const lines = [
          mediaPlaying ? "This one's on repeat." : "Good time for a stretch.",
          coffee <= 0 ? "Out of coffee. Serious problem." : "Coffee's still warm, if you want some.",
          phase === "night" ? "Burning the midnight oil." : phase === "morning" ? "Morning. Just woke the desk up." : "One more commit, then a break.",
          location === "office" ? "Working from the office today." : "Sindhuli's quiet today, perfect for shipping.",
        ];
        say(lines[Math.floor(Math.random() * lines.length)]!);
      } else if (target.kind === "weather") {
        if (weather) {
          const words = { clear: "clear skies", cloudy: "cloudy", fog: "foggy", rain: "raining", storm: "stormy", snow: "snowing" }[weather.kind];
          const temp = weather.tempC !== null ? `${weather.tempC}°C · ` : "";
          setTempHint(`Sindhuli right now: ${temp}${words}`);
        } else {
          setTempHint("No weather data for Sindhuli yet.");
        }
        later(() => setTempHint(null), 4000);
      } else if (target.kind === "clock") {
        if (clock) {
          setTempHint(`Sindhuli time: ${String(clock.hours).padStart(2, "0")}:${String(clock.minutes).padStart(2, "0")}`);
        } else {
          setTempHint("Reading Sindhuli's clock…");
        }
        later(() => setTempHint(null), 4000);
      }
    },
    [drinkCoffee, later, leaving, reduced, router, clock, weather, mediaPlaying, coffee, phase, location, say]
  );

  // Numbers jump straight to a room: 1 About … 7 Contact.
  // `m` opens the media deck; `d` drives to the office or back home.
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (isTypingInField(event.target) || event.ctrlKey || event.metaKey || event.altKey) return;
      if (event.key === "/" && !leaving) {
        event.preventDefault();
        setAskOpen(true);
        return;
      }
      if (event.key === "m" && !leaving) {
        event.preventDefault();
        setMediaDeckOpen((open) => !open);
        return;
      }
      if (event.key === "d" && !leaving && !commute) {
        event.preventDefault();
        if (driving) return;
        setCommute(location === "studio" ? "out" : "in");
        return;
      }
      const route = routeByKey(event.key);
      if (!route || leaving) return;
      event.preventDefault();
      onTarget({ kind: "page", slug: route.slug });
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [leaving, onTarget, location, commute, driving]);

  return (
    <div className="studio" data-phase={phase} data-party={party ? "" : undefined}>
      <ViewTransition name="stage" share="stage-morph" default="none">
        <div className="studio__stage">
          {webgl === null && <div className="studio__loading">Setting up the desk…</div>}
          {webgl && !gpuLost && (
            <StudioScene
              phase={phase}
              hour={clock ? clock.hours + clock.minutes / 60 : 12}
              musicBpm={
                party
                  ? PARTY_BPM
                  : mediaPlaying?.kind === "radio"
                    ? (PLAYLIST.find((track) => `radio-${track.id}` === mediaPlaying.id)?.bpm ?? null)
                    : null
              }
              sipCount={sipCount}
              coffeeLevel={coffee}
              asking={greeting && !leaving}
              leaving={leaving}
              terminalText={null}
              reduced={reduced}
              onTarget={onTarget}
              weather={weather}
              gitLog={gitLog}
              sleeping={sleeping}
              media={mediaPlaying}
              volume={volume}
              browserOpen={browserOpen}
              quip={quip}
              away={location === "office"}
              commute={commute}
              roamToken={roamToken.current}
              onDoor={onDoor}
              onSeated={onSeated}
              attention={location === "studio" ? attention : null}
              blackout={blackout}
              secretsFound={found}
              onSecret={onSecret}
              headRef={headRef}
              visitors={visitors}
              pointerRef={pointerWorld}
              guestNotes={boardNotes}
              audioRef={audio}
              onContextLost={() => setGpuLost(true)}
            />
          )}

          {gpuLost && (
            <div className="studio__flat">
              <span className="studio__flat-desk" aria-hidden="true">
                🧑‍💻☕🎧
              </span>
              <p>
                Your graphics card dropped the 3D room — usually it just ran out of memory. Every room below still
                opens, or reload to come back to the desk.
              </p>
              <p className="studio__flat-links">
                <a
                  href="#"
                  onClick={(event) => {
                    event.preventDefault();
                    window.location.reload();
                  }}
                >
                  Reload the room
                </a>
              </p>
            </div>
          )}
          {webgl === false && (
            <div className="studio__flat">
              <span className="studio__flat-desk" aria-hidden="true">
                🧑‍💻☕🎧
              </span>
              <p>Bibash is at the desk. Your browser can’t show the 3D room, but every room below still opens.</p>
            </div>
          )}

          {/* Driving between the studio and the office. */}
          {driving && (
            <LoadingScreen
              active
              kind="drive"
              title={commute === "out" ? "Driving to the office" : "Driving home"}
              detail="12 min down the mountain road"
              minutes={COMMUTE_MINUTES}
              to={commute === "out" ? "office" : "studio"}
            />
          )}

          {/* Opening a page: glide into the object first. */}
          {leaving && (
            <LoadingScreen
              active
              kind="dive"
              title={leaving.charAt(0).toUpperCase() + leaving.slice(1)}
              detail="gliding into the desk"
            />
          )}
        </div>
      </ViewTransition>

      {/* The media deck lives on the monitor — it opens on top of the room. */}
      {mediaDeckOpen && (
        <MediaDeck
          open
          playing={mediaPlaying}
          volume={volume}
          onVolume={setVolume}
          onPlay={playMedia}
          onClose={() => setMediaDeckOpen(false)}
          onClear={stopMedia}
        />
      )}

      <AskPanel
        open={askOpen}
        away={location === "office"}
        onClose={() => setAskOpen(false)}
        onAttention={setAttention}
        onReply={(text, ms) => say(text, ms + 1800)}
        onOpenPage={(slug) => {
          setAskOpen(false);
          onTarget({ kind: "page", slug });
        }}
      />
      <GuestbookPanel open={guestOpen} notes={notes} offline={boardOffline} onClose={() => setGuestOpen(false)} onPinned={onPinned} />

      {/* Lights flicker on as you arrive. */}
      {webgl && !reduced && <div className="studio__intro" aria-hidden="true" />}

      {/* The room index: every page is one click (or one number) away. */}
      <nav className="studio__dock" aria-label="Portfolio pages">
        <ol className="studio__rooms">
          {ROUTES.map((route) => (
            <li key={route.slug}>
              <Link
                href={route.href}
                className="studio__room"
                aria-current={leaving === route.slug ? "true" : undefined}
                onPointerEnter={() => setHint(route.blurb)}
                onPointerLeave={() => setHint(null)}
                onFocus={() => setHint(route.blurb)}
                onBlur={() => setHint(null)}
                onClick={(event) => {
                  event.preventDefault();
                  onTarget({ kind: "page", slug: route.slug });
                }}
              >
                <span className="studio__room-key" aria-hidden="true">
                  {route.key}
                </span>
                <span className="studio__room-label">{route.label}</span>
              </Link>
            </li>
          ))}
          <li>
            <Link
              href="/summary"
              className="studio__room studio__room--summary"
              onPointerEnter={() => setHint("everything, on one page")}
              onPointerLeave={() => setHint(null)}
              onFocus={() => setHint("everything, on one page")}
              onBlur={() => setHint(null)}
            >
              <span className="studio__room-key" aria-hidden="true">
                ⌘
              </span>
              <span className="studio__room-label">Summary</span>
            </Link>
          </li>
        </ol>
        <div className="studio__dock-foot">
          <p className="studio__dock-hint" aria-live="polite">
            {tempHint ?? hint ?? "Pick a room — or press 1–7"}
          </p>
        </div>
        <div className="studio__dock-foot studio__dock-tools">
          {visitors.length > 0 && (
            <span className="studio__presence" title="Other people looking around the studio right now">
              <i aria-hidden="true" /> {visitors.length} {visitors.length === 1 ? "other visitor" : "others"} here
            </span>
          )}
          <button
            type="button"
            className="studio__lights studio__lights--ask"
            aria-pressed={askOpen}
            onClick={() => setAskOpen((open) => !open)}
            onPointerEnter={() => setHint("he'll turn round and answer (or press /)")}
            onPointerLeave={() => setHint(null)}
          >
            💬 ask Bibash
          </button>
          <button
            type="button"
            className="studio__lights"
            aria-pressed={guestOpen}
            onClick={() => setGuestOpen((open) => !open)}
            onPointerEnter={() => setHint("pin a note on the corkboard")}
            onPointerLeave={() => setHint(null)}
          >
            📌 guestbook
          </button>
          {webgl && (
            <button
              type="button"
              className="studio__lights"
              aria-pressed={soundOn}
              onClick={toggleSound}
              onPointerEnter={() => setHint("rain, keys, the clock: the room's real sounds, in 3D")}
              onPointerLeave={() => setHint(null)}
            >
              {soundOn ? "🔊 sound on" : "🔇 sound off"}
            </button>
          )}
          {webgl && !reduced && (
            <button
              type="button"
              className="studio__lights"
              aria-pressed={head === "on"}
              disabled={head === "starting"}
              onClick={toggleHead}
              onPointerEnter={() => setHint("use your webcam: move your head, the room moves (on-device only)")}
              onPointerLeave={() => setHint(null)}
            >
              {head === "on" ? "🙂 head tracking on" : head === "starting" ? "🙂 starting…" : "🙂 head tracking"}
            </button>
          )}
          <Link
            href="/photobooth"
            className="studio__lights studio__lights--photo"
            onPointerEnter={() => setHint("turn your phone into the studio camera")}
            onPointerLeave={() => setHint(null)}
            onFocus={() => setHint("turn your phone into the studio camera")}
            onBlur={() => setHint(null)}
          >
            📸 photobooth
          </Link>
          <button
            type="button"
            className="studio__lights"
            data-override={lightsOverride ?? "live"}
            onClick={() => hatch("lights")}
            aria-label="Toggle the room lights"
            title="Toggle the room lights"
          >
            {blackout ? `☾ lights off · ${found.length}/${SECRETS.length}` : lights === "on" ? "☀ lights on" : "◐ lights live"}
          </button>
        </div>
      </nav>

      {hired && (
        <div className="studio__egg" role="dialog" aria-modal="false" aria-labelledby="egg-title">
          <p className="studio__egg-code">
            <span>$</span> sudo hire bibash
            <br />
            <span>[sudo]</span> permission granted ✓
          </p>
          <h2 id="egg-title">Bibash has been added to your team.</h2>
          <p>Pending one small thing: the actual offer.</p>
          <div className="studio__egg-actions">
            <Link href="/contact" className="btn">
              Send the offer
            </Link>
            <a
              href="#"
              className="btn btn--ghost"
              onClick={(event) => {
                event.preventDefault();
                setHired(false);
              }}
            >
              Close (esc)
            </a>
          </div>
        </div>
      )}
    </div>
  );
}
