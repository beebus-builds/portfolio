import type { WeatherKind } from "./live";
import type { DayPhase } from "./studio";

/**
 * The room's soundscape, synthesised with Web Audio: room tone, the PC's hum,
 * the wall clock, the keyboard while Bibash types, and outside the window
 * Sindhuli's real weather (rain, thunder) plus crickets at night and birds in
 * the morning. Every source sits where its object is in the room and is
 * heard through the camera, so turning the view moves the sound.
 *
 * Browsers only allow audio after a gesture: call `start()` from a click.
 */

type Vec3 = [number, number, number];

/** Where things are in the studio, in metres (matches the 3D scene). */
const SPOTS = {
  keys: [0, 0.8, 0.12],
  clock: [0.05, 2.12, -0.735],
  pc: [0.68, 0.94, -0.38],
  window: [-1.25, 1.55, -0.74],
  mug: [0.42, 0.82, 0.22],
  lights: [2.1, 1.3, 1.6],
} satisfies Record<string, Vec3>;

type Spot = keyof typeof SPOTS;

export type AmbienceState = {
  weather: WeatherKind | null;
  phase: DayPhase;
  /** Bibash is at the keyboard. */
  typing: boolean;
  /** Bibash is in the room at all. */
  present: boolean;
};

export type Cue = "clink" | "switch" | "curtain" | "chime" | "pin";

export type Ambience = {
  start: () => void;
  stop: () => void;
  readonly running: boolean;
  update: (state: AmbienceState) => void;
  setListener: (position: Vec3, forward: Vec3, up: Vec3) => void;
  cue: (name: Cue) => void;
  dispose: () => void;
};

const TICK_MS = 90;
const AHEAD = 0.3;

export function createAmbience(): Ambience {
  const AudioCtor: typeof AudioContext | undefined =
    typeof window === "undefined"
      ? undefined
      : (window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext);

  let ctx: AudioContext | null = null;
  let master: GainNode | null = null;
  let noise: AudioBuffer | null = null;
  let brown: AudioBuffer | null = null;
  const panners = new Map<Spot, PannerNode>();
  const beds: { rain?: GainNode; hum?: GainNode; tone?: GainNode } = {};
  let timer: number | null = null;
  let running = false;
  let state: AmbienceState = { weather: null, phase: "night", typing: false, present: true };

  // When each recurring sound is next due, in AudioContext time.
  const due = { clock: 0, key: 0, thunder: 0, cricket: 0, bird: 0, drip: 0 };

  function graph() {
    if (ctx || !AudioCtor) return;
    ctx = new AudioCtor();
    master = ctx.createGain();
    master.gain.value = 0;
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -20;
    comp.ratio.value = 4;
    master.connect(comp).connect(ctx.destination);

    noise = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const white = noise.getChannelData(0);
    for (let i = 0; i < white.length; i++) white[i] = Math.random() * 2 - 1;
    // Brown noise: the low, soft rumble of a quiet room.
    brown = ctx.createBuffer(1, ctx.sampleRate * 4, ctx.sampleRate);
    const low = brown.getChannelData(0);
    let last = 0;
    for (let i = 0; i < low.length; i++) {
      last = (last + 0.02 * (Math.random() * 2 - 1)) / 1.02;
      low[i] = last * 3.5;
    }

    for (const spot of Object.keys(SPOTS) as Spot[]) {
      const panner = ctx.createPanner();
      panner.panningModel = "HRTF";
      panner.distanceModel = "inverse";
      panner.refDistance = 2.4;
      panner.rolloffFactor = 1;
      const [x, y, z] = SPOTS[spot];
      if (panner.positionX) {
        panner.positionX.value = x;
        panner.positionY.value = y;
        panner.positionZ.value = z;
      } else {
        panner.setPosition(x, y, z);
      }
      panner.connect(master);
      panners.set(spot, panner);
    }

    beds.tone = loop(brown, "lowpass", 220, 0.05, null);
    beds.hum = loop(noise, "bandpass", 118, 0, "pc", 6);
    beds.rain = loop(noise, "bandpass", 1400, 0, "window", 0.5);
  }

  /** A looping filtered-noise bed, faded in and out with its gain. */
  function loop(buffer: AudioBuffer, type: BiquadFilterType, freq: number, level: number, spot: Spot | null, q = 0.7) {
    const src = ctx!.createBufferSource();
    src.buffer = buffer;
    src.loop = true;
    const filter = ctx!.createBiquadFilter();
    filter.type = type;
    filter.frequency.value = freq;
    filter.Q.value = q;
    const gain = ctx!.createGain();
    gain.gain.value = level;
    src.connect(filter).connect(gain).connect(spot ? panners.get(spot)! : master!);
    src.start(0, Math.random() * buffer.duration);
    return gain;
  }

  function out(spot: Spot | null) {
    return spot ? panners.get(spot)! : master!;
  }

  function burst(time: number, spot: Spot | null, freq: number, length: number, level: number, type: BiquadFilterType = "bandpass", q = 1) {
    if (!ctx || !noise) return;
    const src = ctx.createBufferSource();
    src.buffer = noise;
    const filter = ctx.createBiquadFilter();
    filter.type = type;
    filter.frequency.value = freq;
    filter.Q.value = q;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(level, time);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + length);
    src.connect(filter).connect(gain).connect(out(spot));
    src.start(time, Math.random() * 1.5);
    src.stop(time + length + 0.05);
  }

  function tone(time: number, spot: Spot | null, freq: number, length: number, level: number, sweepTo?: number, type: OscillatorType = "sine") {
    if (!ctx) return;
    const osc = ctx.createOscillator();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, time);
    if (sweepTo) osc.frequency.exponentialRampToValueAtTime(sweepTo, time + length);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, time);
    gain.gain.exponentialRampToValueAtTime(level, time + Math.min(0.01, length / 4));
    gain.gain.exponentialRampToValueAtTime(0.0001, time + length);
    osc.connect(gain).connect(out(spot));
    osc.start(time);
    osc.stop(time + length + 0.05);
  }

  function fade(gain: GainNode | undefined, level: number, seconds = 1.2) {
    if (!ctx || !gain) return;
    gain.gain.cancelScheduledValues(ctx.currentTime);
    gain.gain.setTargetAtTime(level, ctx.currentTime, seconds / 3);
  }

  const rand = (lo: number, hi: number) => lo + Math.random() * (hi - lo);

  function schedule() {
    if (!ctx) return;
    const horizon = ctx.currentTime + AHEAD;
    const wet = state.weather === "rain" || state.weather === "storm";
    const night = state.phase === "night" || state.phase === "evening";

    // The wall clock: a soft tick every second, a hair louder on the tock.
    while (due.clock < horizon) {
      due.clock = Math.max(due.clock, ctx.currentTime);
      burst(due.clock, "clock", 3600, 0.025, Math.floor(due.clock) % 2 ? 0.05 : 0.07, "highpass");
      due.clock = Math.floor(due.clock) + 1;
    }

    // Keyboard: bursts of keystrokes with little thinking pauses in between.
    if (state.typing && state.present) {
      while (due.key < horizon) {
        due.key = Math.max(due.key, ctx.currentTime);
        const pitch = rand(2200, 3800);
        burst(due.key, "keys", pitch, 0.03, rand(0.12, 0.2), "bandpass", 1.6);
        tone(due.key, "keys", rand(150, 210), 0.025, 0.05);
        due.key += Math.random() < 0.06 ? rand(0.6, 1.6) : Math.random() < 0.12 ? 0.32 : rand(0.07, 0.17);
      }
    } else {
      due.key = horizon;
    }

    if (wet) {
      // Drips on the sill between the steady hiss of the rain bed.
      while (due.drip < horizon) {
        due.drip = Math.max(due.drip, ctx.currentTime);
        tone(due.drip, "window", rand(1800, 3200), 0.04, 0.02, rand(900, 1400));
        due.drip += rand(0.05, 0.4);
      }
    }

    if (state.weather === "storm" && due.thunder < horizon) {
      if (due.thunder > 0) {
        const t = Math.max(due.thunder, ctx.currentTime);
        burst(t, "window", 90, 3.2, 0.9, "lowpass", 0.5);
        burst(t + 0.05, "window", 400, 0.6, 0.25, "lowpass", 0.5);
      }
      due.thunder = ctx.currentTime + rand(12, 30);
    }

    if (night && !wet && due.cricket < horizon) {
      const t = Math.max(due.cricket, ctx.currentTime);
      for (let i = 0; i < 3; i++) tone(t + i * 0.045, "window", 4300 + rand(-80, 80), 0.025, 0.018);
      due.cricket = t + rand(0.7, 1.5);
    }

    if (state.phase === "morning" && !wet && due.bird < horizon) {
      const t = Math.max(due.bird, ctx.currentTime);
      const notes = 2 + Math.floor(Math.random() * 3);
      const base = rand(2400, 3200);
      for (let i = 0; i < notes; i++) tone(t + i * 0.12, "window", base, 0.08, 0.03, base * rand(1.25, 1.6));
      due.bird = t + rand(3, 8);
    }
  }

  function applyBeds() {
    fade(beds.rain, state.weather === "storm" ? 0.34 : state.weather === "rain" ? 0.24 : 0, 2.5);
    fade(beds.hum, state.present ? 0.06 : 0.035, 1.5);
  }

  const api: Ambience = {
    start() {
      graph();
      if (!ctx || !master) return;
      void ctx.resume();
      fade(master, 0.9, 1.5);
      applyBeds();
      if (timer === null) timer = window.setInterval(schedule, TICK_MS);
      running = true;
    },
    stop() {
      running = false;
      if (timer !== null) {
        window.clearInterval(timer);
        timer = null;
      }
      fade(master ?? undefined, 0, 0.4);
    },
    get running() {
      return running;
    },
    update(next) {
      state = next;
      if (ctx) applyBeds();
    },
    setListener([px, py, pz], [fx, fy, fz], [ux, uy, uz]) {
      const listener = ctx?.listener;
      if (!listener) return;
      if (listener.positionX) {
        listener.positionX.value = px;
        listener.positionY.value = py;
        listener.positionZ.value = pz;
        listener.forwardX.value = fx;
        listener.forwardY.value = fy;
        listener.forwardZ.value = fz;
        listener.upX.value = ux;
        listener.upY.value = uy;
        listener.upZ.value = uz;
      } else {
        listener.setPosition(px, py, pz);
        listener.setOrientation(fx, fy, fz, ux, uy, uz);
      }
    },
    cue(name) {
      if (!ctx || !running) return;
      const t = ctx.currentTime + 0.01;
      if (name === "clink") {
        tone(t, "mug", 2100, 0.6, 0.06);
        tone(t, "mug", 3320, 0.45, 0.035);
      } else if (name === "switch") {
        burst(t, "lights", 5000, 0.012, 0.5, "highpass");
        tone(t, "lights", 120, 0.05, 0.12);
      } else if (name === "curtain") {
        const src = ctx.createBufferSource();
        src.buffer = noise;
        const filter = ctx.createBiquadFilter();
        filter.type = "bandpass";
        filter.frequency.setValueAtTime(700, t);
        filter.frequency.exponentialRampToValueAtTime(2400, t + 0.8);
        const gain = ctx.createGain();
        gain.gain.setValueAtTime(0.0001, t);
        gain.gain.exponentialRampToValueAtTime(0.18, t + 0.25);
        gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.95);
        src.connect(filter).connect(gain).connect(out("window"));
        src.start(t);
        src.stop(t + 1);
      } else if (name === "chime") {
        tone(t, null, 880, 0.9, 0.05, undefined, "triangle");
        tone(t + 0.12, null, 1318.5, 1.1, 0.045, undefined, "triangle");
      } else if (name === "pin") {
        burst(t, null, 1800, 0.04, 0.2, "bandpass", 2);
        tone(t, null, 640, 0.08, 0.06);
      }
    },
    dispose() {
      api.stop();
      void ctx?.close();
      ctx = null;
      master = null;
      panners.clear();
    },
  };
  return api;
}
