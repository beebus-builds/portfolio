"use client";

import { Html } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState, type RefObject } from "react";
import * as THREE from "three";
import type { Ambience } from "@/lib/ambience";
import type { Visitor } from "@/lib/presence";
import { SECRETS } from "@/lib/secrets";
import { softDisc } from "./textures";

/* ---------- lights off: a flashlight, and notes in UV ink ---------- */

/** Candela: about a bright LED torch, a few metres from the wall. */
const TORCH_INTENSITY = 48;
const REVEAL_OUTER = Math.cos(0.26);
const REVEAL_INNER = Math.cos(0.1);
/** How long the beam must rest on a note before it counts as found. */
const FIND_SECONDS = 0.7;

function smoothstep(x: number, a: number, b: number) {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
}

function noteTexture(lines: string[]) {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext("2d")!;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = "italic 600 40px 'Segoe Print', 'Bradley Hand', 'Comic Sans MS', cursive";
  // Fluorescent ink: a soft halo under a bright core.
  ctx.shadowColor = "rgba(190, 255, 120, 0.9)";
  ctx.shadowBlur = 18;
  ctx.fillStyle = "#d8ff8f";
  lines.forEach((line, i) => ctx.fillText(line, 256, 128 + (i - (lines.length - 1) / 2) * 62, 480));
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

/**
 * With the room lights off, the visitor's cursor becomes a hand-held torch.
 * The light is always mounted (switching lights on and off would recompile
 * every material); only its intensity changes.
 */
export function Torch({ active, found, onFound }: { active: boolean; found: string[]; onFound: (id: string) => void }) {
  const { camera, scene } = useThree();
  const light = useRef<THREE.SpotLight>(null);
  const target = useMemo(() => new THREE.Object3D(), []);
  const materials = useRef<(THREE.MeshBasicMaterial | null)[]>([]);
  const textures = useMemo(() => SECRETS.map((secret) => noteTexture(secret.lines)), []);
  const lit = useRef(SECRETS.map(() => 0));
  const reported = useRef(new Set(found));
  const report = useRef(onFound);
  const scratch = useMemo(() => ({ dir: new THREE.Vector3(0, 0, -1), aim: new THREE.Vector3(), offset: new THREE.Vector3(), toNote: new THREE.Vector3() }), []);

  useEffect(() => {
    report.current = onFound;
    found.forEach((id) => reported.current.add(id));
  }, [found, onFound]);

  useEffect(() => {
    scene.add(target);
    if (light.current) light.current.target = target;
    return () => {
      scene.remove(target);
    };
  }, [scene, target]);

  useEffect(() => () => textures.forEach((texture) => texture.dispose()), [textures]);

  useFrame(({ clock, pointer }, delta) => {
    const torch = light.current;
    if (!torch) return;
    const { dir, aim, offset, toNote } = scratch;
    aim.set(pointer.x, pointer.y, 0.5).unproject(camera).sub(camera.position).normalize();
    // A torch has a little weight to it: it follows the hand, not instantly.
    dir.lerp(aim, 1 - Math.exp(-delta * 10)).normalize();
    offset.set(0.18, -0.16, 0).applyQuaternion(camera.quaternion);
    torch.position.copy(camera.position).add(offset);
    target.position.copy(camera.position).addScaledVector(dir, 4);
    target.updateMatrixWorld();
    const goal = active ? TORCH_INTENSITY * (0.97 + Math.sin(clock.elapsedTime * 23) * 0.015) : 0;
    torch.intensity += (goal - torch.intensity) * (1 - Math.exp(-delta * 12));

    SECRETS.forEach((secret, i) => {
      const material = materials.current[i];
      if (!material) return;
      toNote.set(...secret.position).sub(camera.position).normalize();
      const reveal = active ? smoothstep(dir.dot(toNote), REVEAL_OUTER, REVEAL_INNER) : 0;
      material.opacity += (reveal * 0.95 - material.opacity) * (1 - Math.exp(-delta * 8));
      if (reveal > 0.6) {
        lit.current[i] = (lit.current[i] ?? 0) + delta;
        if (lit.current[i]! > FIND_SECONDS && !reported.current.has(secret.id)) {
          reported.current.add(secret.id);
          report.current(secret.id);
        }
      } else {
        lit.current[i] = 0;
      }
    });
  });

  return (
    <>
      <spotLight ref={light} intensity={0} angle={0.34} penumbra={0.6} distance={10} decay={2} color="#fff1d6" />
      {SECRETS.map((secret, i) => (
        <mesh key={secret.id} position={secret.position} rotation={secret.rotation} renderOrder={4} raycast={() => null}>
          <planeGeometry args={[0.28, 0.14]} />
          <meshBasicMaterial
            ref={(material) => {
              materials.current[i] = material;
            }}
            map={textures[i]}
            transparent
            opacity={0}
            depthWrite={false}
            toneMapped={false}
          />
        </mesh>
      ))}
    </>
  );
}

/* ---------- the guestbook corkboard ---------- */

export type BoardNote = { id: number; name: string; message: string; color: string };

const BOARD = { width: 0.95, height: 0.62 };
const BOARD_PX = { width: 1024, height: 668 };

function wrap(ctx: CanvasRenderingContext2D, text: string, maxWidth: number, maxLines: number) {
  const words = text.split(" ");
  const lines: string[] = [];
  let line = "";
  for (const word of words) {
    const next = line ? `${line} ${word}` : word;
    if (ctx.measureText(next).width > maxWidth && line) {
      lines.push(line);
      line = word;
      if (lines.length === maxLines) break;
    } else {
      line = next;
    }
  }
  if (lines.length < maxLines && line) lines.push(line);
  if (lines.length === maxLines && words.join(" ").length > lines.join(" ").length) {
    lines[maxLines - 1] = `${lines[maxLines - 1]!.replace(/\s+\S*$/, "")}…`;
  }
  return lines;
}

const PLACEHOLDERS: BoardNote[] = [
  { id: -1, name: "Bibash", message: "Pin a note! Say hi, leave a tip, or tell me what to build next.", color: "#ffe27a" },
  { id: -2, name: "the board", message: "Click me to read every note and add yours.", color: "#9ed3ff" },
];

function drawBoard(notes: BoardNote[]) {
  const canvas = document.createElement("canvas");
  canvas.width = BOARD_PX.width;
  canvas.height = BOARD_PX.height;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#b5874f";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  // Cork grain: a deterministic scatter of darker and lighter flecks.
  let seed = 7;
  const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < 9000; i++) {
    ctx.fillStyle = rand() < 0.55 ? `rgba(90,58,28,${0.15 + rand() * 0.3})` : `rgba(235,200,150,${0.1 + rand() * 0.25})`;
    ctx.fillRect(rand() * canvas.width, rand() * canvas.height, 1 + rand() * 3, 1 + rand() * 2.5);
  }

  const shown = (notes.length ? notes : PLACEHOLDERS).slice(0, 12);
  const cols = 4;
  const cellW = canvas.width / cols;
  const cellH = (canvas.height - 40) / 3;
  shown.forEach((note, i) => {
    const col = i % cols;
    const row = Math.floor(i / cols);
    const w = 200;
    const h = 176;
    const jitter = Math.sin(i * 12.9898 + note.id) * 43758.5453;
    const tilt = ((jitter - Math.floor(jitter)) - 0.5) * 0.14;
    ctx.save();
    ctx.translate(col * cellW + cellW / 2, 30 + row * cellH + cellH / 2);
    ctx.rotate(tilt);
    ctx.shadowColor = "rgba(0,0,0,0.35)";
    ctx.shadowBlur = 10;
    ctx.shadowOffsetY = 5;
    ctx.fillStyle = note.color;
    ctx.fillRect(-w / 2, -h / 2, w, h);
    ctx.shadowColor = "transparent";
    ctx.fillStyle = "#2b2418";
    ctx.textAlign = "left";
    ctx.textBaseline = "top";
    ctx.font = "500 21px 'Segoe Print', 'Bradley Hand', 'Comic Sans MS', cursive";
    wrap(ctx, note.message, w - 28, 4).forEach((line, l) => ctx.fillText(line, -w / 2 + 14, -h / 2 + 22 + l * 30));
    ctx.font = "700 17px system-ui, sans-serif";
    ctx.fillStyle = "rgba(43,36,24,0.75)";
    ctx.fillText(`— ${note.name}`.slice(0, 26), -w / 2 + 14, h / 2 - 30);
    // The pin.
    ctx.fillStyle = "#d8403a";
    ctx.beginPath();
    ctx.arc(0, -h / 2 + 8, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,0.55)";
    ctx.beginPath();
    ctx.arc(-3, -h / 2 + 5, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  });
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}

/** Hangs on the side wall, facing into the room. */
export const CORKBOARD_POSITION: [number, number, number] = [-2.17, 1.55, 0.35];

export function Corkboard({ notes }: { notes: BoardNote[] }) {
  const texture = useMemo(() => drawBoard(notes), [notes]);
  useEffect(() => () => texture.dispose(), [texture]);
  const frame = "#5a3d26";
  return (
    <group position={CORKBOARD_POSITION} rotation={[0, Math.PI / 2, 0]}>
      <mesh position={[0, 0, 0.012]} receiveShadow>
        <planeGeometry args={[BOARD.width, BOARD.height]} />
        <meshStandardMaterial map={texture} roughness={0.92} metalness={0} />
      </mesh>
      {[
        [0, BOARD.height / 2 + 0.018, BOARD.width + 0.072, 0.036],
        [0, -BOARD.height / 2 - 0.018, BOARD.width + 0.072, 0.036],
        [-BOARD.width / 2 - 0.018, 0, 0.036, BOARD.height],
        [BOARD.width / 2 + 0.018, 0, 0.036, BOARD.height],
      ].map(([x, y, w, h], i) => (
        <mesh key={i} position={[x!, y!, 0.016]} castShadow>
          <boxGeometry args={[w!, h!, 0.032]} />
          <meshStandardMaterial color={frame} roughness={0.7} />
        </mesh>
      ))}
    </group>
  );
}

/* ---------- other visitors, as fireflies ---------- */

function Firefly({ visitor }: { visitor: Visitor }) {
  const group = useRef<THREE.Group>(null);
  const goal = useMemo(() => new THREE.Vector3(), []);
  const color = useMemo(() => new THREE.Color().setHSL(visitor.hue / 360, 0.85, 0.66), [visitor.hue]);
  const glow = softDisc();
  const phase = visitor.hue / 57;

  useFrame(({ clock }, delta) => {
    const g = group.current;
    if (!g) return;
    const t = clock.elapsedTime + phase;
    goal.set(visitor.p[0] + Math.sin(t * 0.9) * 0.05, visitor.p[1] + Math.sin(t * 1.7) * 0.04, visitor.p[2] + Math.cos(t * 0.8) * 0.05);
    // First frame: appear in place rather than flying in from the origin.
    if (g.userData.placed) g.position.lerp(goal, 1 - Math.exp(-delta * 1.8));
    else {
      g.position.copy(goal);
      g.userData.placed = true;
    }
  });

  return (
    <group ref={group}>
      <mesh raycast={() => null}>
        <sphereGeometry args={[0.014, 10, 8]} />
        <meshBasicMaterial color={color} toneMapped={false} />
      </mesh>
      <sprite scale={[0.2, 0.2, 0.2]} raycast={() => null}>
        <spriteMaterial map={glow} color={color} transparent depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
      </sprite>
      <Html center position={[0, -0.07, 0]} style={{ pointerEvents: "none" }} zIndexRange={[4, 0]}>
        <span className="studio__firefly">{visitor.name}</span>
      </Html>
    </group>
  );
}

export function Fireflies({ visitors }: { visitors: Visitor[] }) {
  return (
    <>
      {visitors.map((visitor) => (
        <Firefly key={visitor.key} visitor={visitor} />
      ))}
    </>
  );
}

/** Keeps a point in the room under the visitor's cursor, for the presence heartbeat. */
export function PointerProbe({ out }: { out: RefObject<[number, number, number] | null> }) {
  const { camera } = useThree();
  const ray = useMemo(() => new THREE.Vector3(), []);
  useFrame(({ pointer }) => {
    ray.set(pointer.x, pointer.y, 0.5).unproject(camera).sub(camera.position).normalize();
    out.current = [camera.position.x + ray.x * 2.6, camera.position.y + ray.y * 2.6, camera.position.z + ray.z * 2.6];
  });
  return null;
}

/** The soundscape hears the room from wherever the camera is. */
export function ListenerSync({ audio }: { audio: RefObject<Ambience | null> }) {
  const { camera } = useThree();
  const scratch = useMemo(() => ({ forward: new THREE.Vector3(), up: new THREE.Vector3() }), []);
  useFrame(() => {
    const sound = audio.current;
    if (!sound?.running) return;
    camera.getWorldDirection(scratch.forward);
    scratch.up.set(0, 1, 0).applyQuaternion(camera.quaternion);
    sound.setListener(
      [camera.position.x, camera.position.y, camera.position.z],
      [scratch.forward.x, scratch.forward.y, scratch.forward.z],
      [scratch.up.x, scratch.up.y, scratch.up.z]
    );
  });
  return null;
}

/* ---------- speech bubbles that type themselves out ---------- */

/** Remount with `key={text}` to start over for a new line. */
export function TypedText({ text }: { text: string }) {
  const [shown, setShown] = useState(() =>
    typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ? text.length : 0
  );
  useEffect(() => {
    if (shown >= text.length) return;
    const id = window.setTimeout(() => setShown((n) => Math.min(text.length, n + 2)), 24);
    return () => window.clearTimeout(id);
  }, [shown, text]);
  return (
    <>
      {text.slice(0, shown)}
      <span aria-hidden="true" style={{ visibility: "hidden" }}>
        {text.slice(shown)}
      </span>
    </>
  );
}
