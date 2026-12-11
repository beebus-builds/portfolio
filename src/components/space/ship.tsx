"use client";

import { useRef, useEffect } from "react";
import { useFrame } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import {
  AdditiveBlending,
  Camera,
  PerspectiveCamera,
  Group,
  Mesh,
  MeshBasicMaterial,
  PointLight,
  Vector3,
} from "three";
import { flightPath, shipSideAt, stopAnchors } from "./flight";
import { scroll } from "./scroll";

const SHIP_URL = "/models/ship.glb";

// Scratch vectors — allocating inside useFrame would churn the GC every frame.
const shipPos = new Vector3();
const tangent = new Vector3();
const lookTarget = new Vector3();
const camPos = new Vector3();
const pathPos = new Vector3();
const camTarget = new Vector3();
const up = new Vector3(0, 1, 0);
const right = new Vector3();
const desired = new Vector3();

/**
 * Eased position along the curve, shared by the ship and the camera.
 * `v` is its velocity in curve-units per second, which is also what drives
 * the thruster and the banking — so the ship leans and burns according to
 * how fast it is actually moving, not how hard the wheel was spun.
 */
const flight = { u: stopAnchors[0]!, v: 0, bank: 0, burn: 0.35 };

/**
 * Frame-rate independent smoothing. `rate` is roughly "how many e-foldings
 * per second": the same visual easing at 30fps, 60fps or 144fps, which a
 * plain `lerp(x, y, 0.1)` never gives you.
 */
function smooth(rate: number, step: number) {
  return 1 - Math.exp(-rate * step);
}

function isPerspective(camera: Camera): camera is PerspectiveCamera {
  return (camera as PerspectiveCamera).isPerspectiveCamera === true;
}

// Audio engine using Web Audio API with procedural synthesis
class SpaceAudioEngine {
  private context: AudioContext | null = null;
  private masterNode: GainNode | null = null;
  private engineOsc: OscillatorNode | null = null;
  private thrusterOsc: OscillatorNode | null = null;
  private thrusterGain: GainNode | null = null;

  constructor() {
    this.init = this.init.bind(this);
    this.update = this.update.bind(this);
    this.dispose = this.dispose.bind(this);
  }

  async init() {
    try {
      const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
      this.context = new AudioContext();
      
      // Create master gain
      this.masterNode = this.context.createGain();
      this.masterNode.gain.value = 0.3;
      this.masterNode.connect(this.context.destination);

      // Create engine hum oscillator (continuous low-frequency tone)
      this.engineOsc = new OscillatorNode(this.context, {
        type: "sine",
        frequency: 60,
      });
      
      const engineFilter = this.context.createBiquadFilter();
      engineFilter.type = "lowpass";
      engineFilter.frequency.value = 200;
      
      const engineGainNode = this.context.createGain();
      engineGainNode.gain.value = 0.4;
      
      this.engineOsc.connect(engineFilter);
      engineFilter.connect(engineGainNode);
      engineGainNode.connect(this.masterNode);
      this.engineOsc.start();

      // Create thruster oscillator (transient sound during acceleration)
      this.thrusterOsc = new OscillatorNode(this.context, {
        type: "square",
        frequency: 100,
      });
      
      this.thrusterGain = this.context.createGain();
      this.thrusterGain.gain.value = 0;

      this.thrusterOsc.connect(this.thrusterGain);
      this.thrusterGain.connect(this.masterNode);
      this.thrusterOsc.start();

    } catch (e) {
      console.warn("Audio initialization failed:", e);
    }
  }

  update(burn: number) {
    if (!this.context || !this.thrusterOsc || !this.thrusterGain) return;

    // Modulate thruster frequency based on burn intensity
    const frequency = 80 + burn * 150;
    this.thrusterOsc.frequency.setTargetAtTime(frequency, this.context.currentTime, 0.05);

    // Smooth gain changes to avoid clicks
    const targetGain = Math.max(0, 0.1 + burn * 0.4);
    this.thrusterGain.gain.setTargetAtTime(targetGain, this.context.currentTime, 0.03);
  }

  dispose() {
    try {
      this.engineOsc?.stop();
      this.thrusterOsc?.stop();
      this.context?.close();
    } catch (e) {
      // Ignore disposal errors
    }
  }
}

export function Ship() {
  const { scene } = useGLTF(SHIP_URL);
  const group = useRef<Group>(null);
  const flame = useRef<Mesh>(null);
  const glow = useRef<PointLight>(null);
  const audioEngine = useRef<SpaceAudioEngine | null>(null);

  // Initialize audio on mount
  useEffect(() => {
    const engine = new SpaceAudioEngine();
    audioEngine.current = engine;
    engine.init();

    return () => {
      engine.dispose();
    };
  }, []);

  useFrame((state, delta) => {
    const group_ = group.current;
    if (!group_) return;

    // Clamp the step so a stalled tab or a slow frame cannot fling the ship.
    const step = Math.min(delta, 1 / 30);

    // Map stop-progress onto the stretch of curve that runs first stop to last.
    const first = stopAnchors[0]!;
    const last = stopAnchors[stopAnchors.length - 1]!;
    const target = first + scroll.progress * (last - first);

    // A critically damped spring, so the ship accelerates away from a world
    // and settles into the next one without ever overshooting or snapping.
    const omega = 3.1;
    const dx = target - flight.u;
    flight.v += (omega * omega * dx - 2 * omega * flight.v) * step;
    flight.u += flight.v * step;
    const u = Math.min(0.999, Math.max(0.001, flight.u));

    // Speed along the curve, normalised to something the effects can use.
    const speed = Math.min(1, Math.abs(flight.v) * 7);

    flightPath.getPointAt(u, pathPos);
    flightPath.getTangentAt(u, tangent).normalize();
    right.crossVectors(tangent, up).normalize();

    shipPos.copy(pathPos);

    // A phone has no empty half of the screen, so the ship pulls in toward
    // the centre and climbs above the text instead of flying beside it.
    const narrow = state.size.width < 820;

    // Drift toward whichever side the next world is on, so on a wide screen
    // the ship always flies through the half the text column leaves open.
    const side = shipSideAt(scroll.progress);
    shipPos.addScaledVector(right, narrow ? side * -1 : side * 9.2);

    // Idle drift so the ship never looks parked.
    const t = state.clock.elapsedTime;
    const idle = scroll.reduced ? 0 : 1;
    shipPos.x += Math.sin(t * 0.55) * 0.5 * idle;
    shipPos.y += Math.cos(t * 0.42) * 0.35 * idle + (narrow ? 10.5 : -2.4);

    group_.position.copy(shipPos);

    // The model's nose is -Z, which is exactly where lookAt points an Object3D.
    lookTarget.copy(shipPos).addScaledVector(tangent, 10);
    group_.lookAt(lookTarget);

    // Bank into the turn, plus a kick from how hard the visitor is scrolling.
    const targetBank = scroll.reduced
      ? 0
      : Math.max(-0.55, Math.min(0.55, -tangent.x * (0.55 + speed * 0.7)));
    flight.bank += (targetBank - flight.bank) * smooth(2.6, step);
    group_.rotateZ(flight.bank);
    group_.rotateX(scroll.reduced ? 0 : Math.sin(t * 0.7) * 0.03);

    // Thruster burns harder the faster you scroll.
    const targetBurn = 0.3 + speed * 2.3;
    flight.burn += (targetBurn - flight.burn) * smooth(4.5, step);
    if (flame.current) {
      const flicker = scroll.reduced ? 1 : 0.88 + Math.sin(t * 40) * 0.12;
      flame.current.scale.set(1, 1, flight.burn * flicker);
      const mat = flame.current.material as MeshBasicMaterial;
      mat.opacity = Math.min(0.95, 0.35 + flight.burn * 0.3);
    }
    if (glow.current) glow.current.intensity = 6 + flight.burn * 26;

    // Audio: update thruster sound based on burn
    if (audioEngine.current) {
      // Only play thruster effect when burn is significant (> 0.4)
      const effectiveBurn = Math.max(0, flight.burn - 0.35);
      audioEngine.current.update(effectiveBurn);
    }

    // Widen the lens on a narrow screen, or the world and the ship fall
    // outside the frame; updated live so rotating a phone re-frames it.
    const targetFov = narrow ? 68 : 52;
    const cam = state.camera;
    if (isPerspective(cam) && Math.abs(cam.fov - targetFov) > 0.1) {
      cam.fov = targetFov;
      cam.updateProjectionMatrix();
    }

    // Chase camera: sit behind and above the ship, look a little ahead of it.
    const back = Math.max(0.0005, u - 0.018);
    flightPath.getPointAt(back, camPos);

    desired
      .copy(camPos)
      .addScaledVector(up, narrow ? 5 : 4.6)
      .addScaledVector(
        right,
        side * (narrow ? 0.6 : 1.5) + (scroll.reduced ? 0 : Math.sin(t * 0.3) * 1.2),
      )
      // Sit further back on a phone: the lens is wider but the frame is
      // narrow, so the ship has to be further away to fit inside it.
      .addScaledVector(tangent, narrow ? -9 : -4);

    // Ease toward the chase position, but snap whenever we are a long way
    // off — first frame, a hash jump, or a tab that was backgrounded.
    if (state.camera.position.distanceTo(desired) > 40) {
      state.camera.position.copy(desired);
    } else {
      state.camera.position.lerp(desired, smooth(2.8, step));
    }
    // Aim down the flight path, not at the ship: if the camera chased the
    // ship it would re-centre it every frame and the offset would do nothing.
    camTarget
      .copy(pathPos)
      .addScaledVector(tangent, 16)
      .addScaledVector(right, side * (narrow ? 1.2 : 3.5))
      // Aiming lower lifts the ship and its world up the screen, clearing
      // room for the text to sit underneath on a phone.
      .addScaledVector(up, narrow ? -4 : 1.5);
    state.camera.lookAt(camTarget);
  });

  return (
    <group ref={group} dispose={null}>
      <group scale={1.45}>
        <primitive object={scene} />

        {/* exhaust plume, pointing back down +Z behind the engines */}
        <mesh position={[0, -0.15, 5.4]} rotation={[-Math.PI / 2, 0, 0]}>
          <coneGeometry args={[0.85, 5.5, 20, 1, true]} />
          <meshBasicMaterial
            color="#ff9a44"
            transparent
            opacity={0.6}
            blending={AdditiveBlending}
            depthWrite={false}
          />
        </mesh>
        <mesh position={[0, -0.15, 4.8]} rotation={[-Math.PI / 2, 0, 0]}>
          <coneGeometry args={[0.4, 2.4, 16, 1, true]} />
          <meshBasicMaterial
            color="#fff0cf"
            transparent
            opacity={0.85}
            blending={AdditiveBlending}
            depthWrite={false}
          />
        </mesh>

        <pointLight
          position={[0, 0, 6]}
          color="#ff8a3d"
          intensity={10}
          distance={34}
          decay={2}
        />
        {/* cockpit fill, so the hull reads even on the dark side */}
        <pointLight position={[0, 2.5, -1]} color="#e0a74e" intensity={5} distance={14} />
      </group>
    </group>
  );
}

useGLTF.preload(SHIP_URL);