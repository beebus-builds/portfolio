/**
 * One process-wide sound engine for the whole site — the generative ambient
 * score, the spaceship thruster and the terminal key clicks all funnel
 * through it.
 *
 * Browsers only allow audio to start after a user gesture, so nothing here
 * runs on import. The header's sound toggle is the one and only thing that
 * turns sound on; it is also the thing a visitor clicks first, which is what
 * lets the AudioContext start.
 *
 * The score is generative rather than sampled: a soft low drone that slowly
 * breathes, and a gentle pentatonic melody that drifts through a spaced delay
 * so the notes feel like they are in a big room. Everything passes through a
 * single master gain with a compressor, so one control governs all of it and
 * nothing clips.
 */

const NOTE_SCALE = [220, 261.63, 329.63, 392, 440, 523.25] as const;
const MASTER_LEVEL = 0.85;
const STORAGE_KEY = "portfolio-sound";

type Listener = () => void;

let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let musicBus: GainNode | null = null;
let sfxBus: GainNode | null = null;
let delaySend: GainNode | null = null;
let droneFilter: BiquadFilterNode | null = null;

/** The layers of the ship's engine, mixed into one gain the ship drives. */
interface ThrusterRig {
  gain: GainNode;
  filter: BiquadFilterNode;
  sub: OscillatorNode;
  saw: OscillatorNode;
  tri: OscillatorNode;
  hissFilter: BiquadFilterNode;
  hissGain: GainNode;
}

let thruster: ThrusterRig | null = null;

let melodyTimer: number | null = null;
let lastNote = -1;
let lastClick = 0;

/** Desired state (persisted preference). Audio only runs when started. */
let enabled = false;
/** Audio actually running right now. */
let playing = false;

const listeners = new Set<Listener>();

function notify() {
  for (const listener of listeners) listener();
}

function persist() {
  try {
    window.localStorage.setItem(STORAGE_KEY, enabled ? "on" : "off");
  } catch {
    // Private mode or a full disk — the toggle still works, it just does not
    // persist across loads.
  }
}

function ensureContext(): AudioContext | null {
  if (ctx) return ctx;
  try {
    const AC =
      window.AudioContext ??
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  } catch {
    return null;
  }

  // Master chain: everything -> master gain -> compressor -> speakers.
  master = ctx.createGain();
  master.gain.value = 0;
  const compressor = ctx.createDynamicsCompressor();
  compressor.threshold.value = -18;
  compressor.knee.value = 22;
  compressor.ratio.value = 6;
  master.connect(compressor);
  compressor.connect(ctx.destination);

  // Music bus.
  musicBus = ctx.createGain();
  musicBus.gain.value = 1;
  musicBus.connect(master);

  // A spaced delay on the melody, for the feeling of a big room.
  const delay = ctx.createDelay(1);
  delay.delayTime.value = 0.42;
  const delayFeedback = ctx.createGain();
  delayFeedback.gain.value = 0.34;
  const delayFilter = ctx.createBiquadFilter();
  delayFilter.type = "lowpass";
  delayFilter.frequency.value = 1500;
  delay.connect(delayFeedback);
  delayFeedback.connect(delayFilter);
  delayFilter.connect(delay);
  const delayOut = ctx.createGain();
  delayOut.gain.value = 0.38;
  delayFilter.connect(delayOut);
  delayOut.connect(musicBus);
  delaySend = ctx.createGain();
  delaySend.gain.value = 1;
  delaySend.connect(delay);

  // Drone: three detuned triangles through a slowly-breathing lowpass.
  droneFilter = ctx.createBiquadFilter();
  droneFilter.type = "lowpass";
  droneFilter.frequency.value = 420;
  const droneGain = ctx.createGain();
  droneGain.gain.value = 0.26;
  droneFilter.connect(droneGain);
  droneGain.connect(musicBus);
  for (const [freq, detune] of [
    [110, 0],
    [164.81, 6],
    [220, -7],
  ] as const) {
    const osc = ctx.createOscillator();
    osc.type = "triangle";
    osc.frequency.value = freq;
    osc.detune.value = detune;
    osc.connect(droneFilter);
    osc.start();
  }
  const drift = ctx.createOscillator();
  drift.frequency.value = 0.06;
  const driftGain = ctx.createGain();
  driftGain.gain.value = 150;
  drift.connect(driftGain);
  driftGain.connect(droneFilter.frequency);
  drift.start();

  // Thruster chain: a small rocket engine rather than a single buzz.
  //  - three detuned low oscillators (sub, saw, triangle) for the body,
  //    with a slow wobble so the idle engine never sits perfectly still
  //  - a looping noise layer for the exhaust, opened up by the throttle
  //  - one lowpass whose cutoff sweeps up as the burn gets harder
  // Everything lands on a single gain that the ship's useFrame drives.
  sfxBus = ctx.createGain();
  sfxBus.gain.value = 1;
  sfxBus.connect(master);

  const core = ctx.createGain();
  core.gain.value = 0.5;
  const filter = ctx.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.value = 260;
  filter.Q.value = 0.7;
  core.connect(filter);

  const sub = ctx.createOscillator();
  sub.type = "sine";
  sub.frequency.value = 36;
  const subGain = ctx.createGain();
  subGain.gain.value = 0.55;
  sub.connect(subGain);
  subGain.connect(core);

  const saw = ctx.createOscillator();
  saw.type = "sawtooth";
  saw.frequency.value = 58;
  const sawGain = ctx.createGain();
  sawGain.gain.value = 0.3;
  saw.connect(sawGain);
  sawGain.connect(core);

  const tri = ctx.createOscillator();
  tri.type = "triangle";
  tri.frequency.value = 87;
  tri.detune.value = 7;
  const triGain = ctx.createGain();
  triGain.gain.value = 0.26;
  tri.connect(triGain);
  triGain.connect(core);

  const wobble = ctx.createOscillator();
  wobble.frequency.value = 0.37;
  const wobbleGain = ctx.createGain();
  wobbleGain.gain.value = 0.06;
  wobble.connect(wobbleGain);
  wobbleGain.connect(core.gain);

  const hiss = ctx.createBufferSource();
  hiss.buffer = makeThrusterNoise(ctx);
  hiss.loop = true;
  const hissFilter = ctx.createBiquadFilter();
  hissFilter.type = "bandpass";
  hissFilter.frequency.value = 420;
  hissFilter.Q.value = 0.8;
  const hissGain = ctx.createGain();
  hissGain.gain.value = 0;
  hiss.connect(hissFilter);
  hissFilter.connect(hissGain);

  const gain = ctx.createGain();
  gain.gain.value = 0;
  filter.connect(gain);
  hissGain.connect(gain);
  gain.connect(sfxBus);

  sub.start();
  saw.start();
  tri.start();
  wobble.start();
  hiss.start();

  thruster = { gain, filter, sub, saw, tri, hissFilter, hissGain };

  return ctx;
}

/**
 * Two seconds of looping pink-ish noise. White noise alone hisses like a
 * broken speaker; rolled off with the usual three-pole filter it reads as
 * moving air, which is what the exhaust layer needs.
 */
function makeThrusterNoise(context: AudioContext): AudioBuffer {
  const length = Math.floor(context.sampleRate * 2);
  const buffer = context.createBuffer(1, length, context.sampleRate);
  const data = buffer.getChannelData(0);
  let b0 = 0;
  let b1 = 0;
  let b2 = 0;
  for (let i = 0; i < length; i++) {
    const white = Math.random() * 2 - 1;
    b0 = 0.99765 * b0 + white * 0.099046;
    b1 = 0.963 * b1 + white * 0.2965164;
    b2 = 0.57 * b2 + white * 1.0526913;
    data[i] = (b0 + b1 + b2 + white * 0.1848) * 0.25;
  }
  return buffer;
}

function pickNote(): number {
  let index = Math.floor(Math.random() * NOTE_SCALE.length);
  // Never repeat the same note twice — the melody should keep walking.
  if (index === lastNote) {
    index = (index + 1 + Math.floor(Math.random() * 2)) % NOTE_SCALE.length;
  }
  lastNote = index;
  return NOTE_SCALE[index]!;
}

function playNote() {
  if (!ctx || !musicBus || !delaySend) return;
  const now = ctx.currentTime + 0.02;
  const osc = ctx.createOscillator();
  osc.type = "triangle";
  osc.frequency.value = pickNote();
  osc.detune.value = (Math.random() - 0.5) * 8;

  // Fast attack, long decay: a soft bell, not a tick.
  const g = ctx.createGain();
  const peak = 0.045 + Math.random() * 0.05;
  g.gain.setValueAtTime(0.0001, now);
  g.gain.exponentialRampToValueAtTime(peak, now + 0.04);
  g.gain.exponentialRampToValueAtTime(0.0001, now + 2.2 + Math.random() * 0.8);

  osc.connect(g);
  g.connect(musicBus);
  g.connect(delaySend);
  osc.start(now);
  osc.stop(now + 3.4);
}

function scheduleMelody() {
  if (melodyTimer !== null || !playing) return;
  const tick = () => {
    melodyTimer = null;
    if (!playing) return;
    playNote();
    melodyTimer = window.setTimeout(tick, 700 + Math.random() * 900);
  };
  melodyTimer = window.setTimeout(tick, 350);
}

function enable() {
  ensureContext();
  if (!ctx || !master) return;
  playing = true;
  enabled = true;
  persist();
  if (ctx.state === "suspended") ctx.resume().catch(() => {});

  const now = ctx.currentTime;
  master.gain.cancelScheduledValues(now);
  master.gain.setTargetAtTime(MASTER_LEVEL, now, 0.3);
  scheduleMelody();
  notify();
}

function disable() {
  playing = false;
  enabled = false;
  persist();

  if (melodyTimer !== null) {
    window.clearTimeout(melodyTimer);
    melodyTimer = null;
  }
  if (ctx && master) {
    // Ramp the whole mix down; notes already in flight ring out quietly.
    const now = ctx.currentTime;
    master.gain.cancelScheduledValues(now);
    master.gain.setTargetAtTime(0, now, 0.12);
    // Suspend after the ramp so an idle tab does not burn CPU.
    window.setTimeout(() => {
      if (!playing && ctx && ctx.state === "running") {
        ctx.suspend().catch(() => {});
      }
    }, 700);
  }
  notify();
}

export const Sound = {
  /** Reads the persisted preference on load. Never starts audio. */
  restore() {
    let stored = "off";
    try {
      stored = window.localStorage.getItem(STORAGE_KEY) ?? "off";
    } catch {
      stored = "off";
    }
    enabled = stored === "on";
    notify();
  },

  getEnabled() {
    return enabled;
  },

  isPlaying() {
    return playing;
  },

  subscribe(listener: Listener) {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  },

  enable,

  disable,

  toggle() {
    if (enabled || playing) disable();
    else enable();
  },

  /** A short key click for the terminal. Rate-limited on purpose. */
  click() {
    if (!playing || !ctx || !sfxBus) return;
    const now = performance.now();
    if (now - lastClick < 40) return;
    lastClick = now;

    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    osc.type = "square";
    osc.frequency.value = 1200 + Math.random() * 900;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.035, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.045);
    osc.connect(g);
    g.connect(sfxBus);
    osc.start(t);
    osc.stop(t + 0.06);
  },

  /**
   * Drives the ship's engine from useFrame. `intensity` is roughly
   * 0 (idle) to 1.6 (hard throttle).
   */
  setThruster(intensity: number) {
    if (!ctx || !thruster) return;
    const t = ctx.currentTime;
    const level = Math.max(0, Math.min(1.6, intensity));
    const burn = Math.min(1, level / 1.2);

    // A soft hum at idle; the throttle opens the whole engine up.
    const target = playing ? 0.085 + level * 0.2 : 0;
    thruster.gain.gain.setTargetAtTime(target, t, 0.08);

    // Pitch climbs with throttle, but the sub stays low so it keeps its weight.
    thruster.sub.frequency.setTargetAtTime(36 + level * 14, t, 0.12);
    thruster.saw.frequency.setTargetAtTime(58 + level * 26, t, 0.1);
    thruster.tri.frequency.setTargetAtTime(87 + level * 38, t, 0.1);

    // Cutoff sweeps from a muffled idle to an open, brighter burn.
    thruster.filter.frequency.setTargetAtTime(260 + level * 1150, t, 0.1);

    // Exhaust air: barely there at idle, prominent on a hard burn.
    thruster.hissGain.gain.setTargetAtTime(0.01 + burn * 0.11, t, 0.09);
    thruster.hissFilter.frequency.setTargetAtTime(420 + level * 1200, t, 0.1);
  },

  /** Fades the engine out, e.g. when the ship unmounts off the home page. */
  stopThruster() {
    if (!ctx || !thruster) return;
    thruster.gain.gain.setTargetAtTime(0, ctx.currentTime, 0.12);
  },
};
