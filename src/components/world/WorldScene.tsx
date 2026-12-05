"use client";

import { RoundedBox } from "@react-three/drei";
import { Canvas, useFrame, useThree, type ThreeEvent } from "@react-three/fiber";
import { Suspense, useEffect, useMemo, useRef, useState, type ReactNode, type RefObject } from "react";
import * as THREE from "three";
import type { World, WorldItem } from "@/lib/pageWorlds";
import { StudioEnvironment } from "@/components/studio/realism";
import { brushedMetal, brushedMetalRoughness, usePbrMaterial } from "@/components/studio/textures";

export type WorldSceneProps = {
  world: World;
  /** 0–1 scroll progress through the page, updated outside React. */
  progress: RefObject<number>;
  /** The section currently being read. */
  active: string | null;
  dark: boolean;
  reduced: boolean;
  onSelect: (target: string) => void;
};

/* ---------- canvas-texture labels (no font downloads) ---------- */

function wrap(ctx: CanvasRenderingContext2D, text: string, width: number): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let line = "";
  for (const word of words) {
    const next = line ? `${line} ${word}` : word;
    if (ctx.measureText(next).width > width && line) {
      lines.push(line);
      line = word;
    } else line = next;
  }
  if (line) lines.push(line);
  return lines;
}

type LabelStyle = "tag" | "screen" | "sheet" | "card";

function makeTexture(width: number, height: number, draw: (ctx: CanvasRenderingContext2D) => void) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (ctx) draw(ctx);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

/** One texture per item and style; the drawing differs per surface. */
function useItemTexture(item: Pick<WorldItem, "label" | "sub" | "color">, style: LabelStyle) {
  return useMemo(() => {
    if (style === "tag") {
      return makeTexture(512, 150, (ctx) => {
        roundRect(ctx, 4, 4, 504, 142, 26);
        ctx.fillStyle = "rgba(6,10,22,0.86)";
        ctx.fill();
        ctx.lineWidth = 4;
        ctx.strokeStyle = item.color;
        ctx.stroke();
        ctx.fillStyle = "#f1f6fb";
        ctx.font = "600 44px system-ui, sans-serif";
        ctx.fillText(wrap(ctx, item.label, 460)[0] ?? "", 26, 66);
        if (item.sub) {
          ctx.fillStyle = item.color;
          ctx.font = "500 30px ui-monospace, monospace";
          ctx.fillText(item.sub.slice(0, 30), 26, 114);
        }
      });
    }
    if (style === "screen") {
      return makeTexture(640, 380, (ctx) => {
        ctx.fillStyle = "#0a0f1e";
        ctx.fillRect(0, 0, 640, 380);
        ctx.fillStyle = item.color;
        ctx.fillRect(0, 0, 640, 14);
        ctx.globalAlpha = 0.12;
        ctx.fillRect(0, 14, 640, 366);
        ctx.globalAlpha = 1;
        ctx.fillStyle = "#f1f6fb";
        ctx.font = "700 54px system-ui, sans-serif";
        wrap(ctx, item.label, 580)
          .slice(0, 3)
          .forEach((line, i) => ctx.fillText(line, 30, 100 + i * 62));
        ctx.fillStyle = item.color;
        ctx.font = "500 30px ui-monospace, monospace";
        if (item.sub) ctx.fillText(item.sub, 30, 330);
        ctx.fillStyle = "#9fb3cc";
        ctx.fillText("open →", 500, 330);
      });
    }
    if (style === "sheet") {
      return makeTexture(420, 560, (ctx) => {
        ctx.fillStyle = "#f6f3ec";
        ctx.fillRect(0, 0, 420, 560);
        ctx.fillStyle = item.color === "#e2e8f0" ? "#334155" : item.color;
        ctx.fillRect(0, 0, 420, 10);
        ctx.fillStyle = "#64748b";
        ctx.font = "500 22px ui-monospace, monospace";
        if (item.sub) ctx.fillText(item.sub.toUpperCase().slice(0, 28), 30, 60);
        ctx.fillStyle = "#0f172a";
        ctx.font = "700 40px system-ui, sans-serif";
        const lines = wrap(ctx, item.label, 360).slice(0, 3);
        lines.forEach((line, i) => ctx.fillText(line, 30, 116 + i * 48));
        ctx.fillStyle = "#cbd5e1";
        for (let i = 0; i < 9; i++) ctx.fillRect(30, 140 + lines.length * 48 + i * 34, 360 - ((i * 53) % 120), 10);
      });
    }
    // The same poster that hangs on the studio wall, grown large enough to
    // walk up to — same mark, same pink underline, so it reads as the one
    // object carried through from the room rather than a new graphic.
    return makeTexture(640, 400, (ctx) => {
      ctx.fillStyle = "#101829";
      roundRect(ctx, 0, 0, 640, 400, 10);
      ctx.fill();
      ctx.lineWidth = 4;
      ctx.strokeStyle = "#1a1f2b";
      ctx.stroke();
      ctx.fillStyle = "#7fe3ff";
      ctx.font = "700 150px sans-serif";
      ctx.fillText("BP", 44, 190);
      ctx.fillStyle = "#ff8fc7";
      ctx.fillRect(44, 212, 150, 10);
      ctx.fillStyle = "#d7e3f4";
      ctx.font = "500 30px monospace";
      ctx.fillText("about.me", 44, 274);
      ctx.fillStyle = "#6b7f99";
      ctx.font = "400 22px monospace";
      ctx.fillText("creative developer", 44, 310);
      ctx.fillText("sindhuli · nepal", 44, 340);
    });
  }, [item.label, item.sub, item.color, style]);
}

function Tag({ item, position, width = 2.1 }: { item: WorldItem; position: [number, number, number]; width?: number }) {
  const texture = useItemTexture(item, "tag");
  return (
    <sprite position={position} scale={[width, width * (150 / 512), 1]}>
      <spriteMaterial map={texture} transparent depthWrite={false} toneMapped={false} />
    </sprite>
  );
}

/* ---------- interaction ---------- */

function Pickable({
  target,
  onSelect,
  children,
  hovered,
}: {
  target: string;
  onSelect: (target: string) => void;
  children: ReactNode;
  hovered?: (on: boolean) => void;
}) {
  const [hover, setHover] = useState(false);
  useEffect(() => {
    if (!hover) return;
    document.body.style.cursor = "pointer";
    return () => {
      document.body.style.cursor = "";
    };
  }, [hover]);
  return (
    <group
      onPointerOver={(event: ThreeEvent<PointerEvent>) => {
        event.stopPropagation();
        setHover(true);
        hovered?.(true);
      }}
      onPointerOut={() => {
        setHover(false);
        hovered?.(false);
      }}
      onClick={(event: ThreeEvent<MouseEvent>) => {
        event.stopPropagation();
        onSelect(target);
      }}
    >
      {children}
    </group>
  );
}

/** Eases a group's scale toward 1, or larger while lit or hovered. */
function useLift(lit: boolean) {
  const ref = useRef<THREE.Group>(null);
  const [hover, setHover] = useState(false);
  useFrame((_, delta) => {
    if (!ref.current) return;
    const goal = hover ? 1.12 : lit ? 1.06 : 1;
    const k = 1 - Math.exp(-delta * 8);
    ref.current.scale.setScalar(THREE.MathUtils.lerp(ref.current.scale.x, goal, k));
  });
  return { ref, setHover, hover };
}

const isLit = (item: WorldItem, active: string | null) => !!active && item.sections.includes(active);

/* ---------- layouts ---------- */

type LayoutProps = { world: World; active: string | null; reduced: boolean; onSelect: (target: string) => void; progress: RefObject<number> };

function Monitor({ item, lit, onSelect }: { item: WorldItem; lit: boolean; onSelect: (t: string) => void }) {
  const texture = useItemTexture(item, "screen");
  const { ref, setHover, hover } = useLift(lit);
  const metal = brushedMetal();
  const metalRough = brushedMetalRoughness();
  return (
    <Pickable target={item.target} onSelect={onSelect} hovered={setHover}>
      <group ref={ref}>
        <mesh position={[0, 0, -0.06]} castShadow>
          <boxGeometry args={[2.1, 1.3, 0.1]} />
          <meshStandardMaterial map={metal} roughnessMap={metalRough} color="#8d939e" metalness={0.8} roughness={0.35} />
        </mesh>
        <mesh>
          <planeGeometry args={[2, 1.19]} />
          <meshBasicMaterial map={texture} toneMapped={false} />
        </mesh>
        <mesh position={[0, -0.95, -0.06]} castShadow>
          <boxGeometry args={[0.1, 0.6, 0.1]} />
          <meshStandardMaterial map={metal} roughnessMap={metalRough} color="#8d939e" metalness={0.8} roughness={0.35} />
        </mesh>
        <mesh position={[0, -1.26, -0.06]} castShadow receiveShadow>
          <boxGeometry args={[0.7, 0.04, 0.4]} />
          <meshStandardMaterial map={metal} roughnessMap={metalRough} color="#8d939e" metalness={0.8} roughness={0.35} />
        </mesh>
        <mesh position={[0, 0, -0.12]}>
          <planeGeometry args={[2.5, 1.7]} />
          <meshBasicMaterial color={item.color} transparent opacity={hover || lit ? 0.35 : 0.08} toneMapped={false} />
        </mesh>
      </group>
    </Pickable>
  );
}

function Gallery({ world, active, reduced, onSelect, progress }: LayoutProps) {
  const ring = useRef<THREE.Group>(null);
  const radius = Math.max(4.2, world.items.length * 0.62);
  const floor = usePbrMaterial("floor", [radius * 0.5, radius * 0.5]);
  useFrame(({ clock }) => {
    if (!ring.current) return;
    const spin = (reduced ? 0 : clock.elapsedTime * 0.05) + (progress.current ?? 0) * Math.PI * 1.6;
    ring.current.rotation.y = spin;
  });
  return (
    <group ref={ring} position={[0, 0.4, -radius + 2]}>
      {world.items.map((item, i) => {
        const angle = (i / world.items.length) * Math.PI * 2;
        return (
          <group key={item.target + i} position={[Math.sin(angle) * radius, 0, Math.cos(angle) * radius]} rotation={[0, angle, 0]}>
            <Monitor item={item} lit={isLit(item, active)} onSelect={onSelect} />
          </group>
        );
      })}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.3, 0]} receiveShadow>
        <circleGeometry args={[radius + 1, 64]} />
        <meshStandardMaterial map={floor.map} normalMap={floor.normalMap} roughnessMap={floor.roughnessMap} />
      </mesh>
    </group>
  );
}

/** A real book standing on the shelf — height is the skill's proficiency. */
function Book({ item, x, shelfY, lit, onSelect }: { item: WorldItem; x: number; shelfY: number; lit: boolean; onSelect: (t: string) => void }) {
  const body = useRef<THREE.Group>(null);
  const height = 0.55 + (item.value ?? 0.5) * 0.55;
  const born = useRef<number | null>(null);
  const { ref, setHover, hover } = useLift(lit);
  useFrame(({ clock }) => {
    if (!body.current) return;
    born.current ??= clock.elapsedTime;
    const grow = THREE.MathUtils.clamp((clock.elapsedTime - born.current - Math.abs(x) * 0.15) / 1.1, 0, 1);
    body.current.scale.y = 0.001 + (1 - Math.pow(1 - grow, 3));
  });
  return (
    <group position={[x, shelfY + height / 2, 0]}>
      <Pickable target={item.target} onSelect={onSelect} hovered={setHover}>
        <group ref={ref} rotation={[0, 0, hover || lit ? -0.06 : 0]}>
          <group ref={body}>
            <mesh castShadow receiveShadow>
              <boxGeometry args={[0.16, height, 0.42]} />
              <meshStandardMaterial color={item.color} roughness={0.78} emissive={item.color} emissiveIntensity={hover || lit ? 0.3 : 0.05} />
            </mesh>
            {/* cream page-block edge, like a real paperback spine */}
            <mesh position={[0.082, 0, 0]}>
              <boxGeometry args={[0.006, height * 0.9, 0.38]} />
              <meshStandardMaterial color="#f1ece0" roughness={0.6} />
            </mesh>
          </group>
          <Tag item={item} position={[0, height + 0.4, 0]} width={1.1} />
        </group>
      </Pickable>
    </group>
  );
}

/** A real bookshelf: walnut shelves and side panels, books standing on them. */
function Pillars({ world, active, onSelect }: LayoutProps) {
  const shelf = usePbrMaterial("desk", [2.2, 0.6]);
  const count = world.items.length;
  const perShelf = Math.ceil(count / 2);
  const shelfYs = [-1.4, 0.15];
  const width = (Math.max(perShelf, 1) + 1) * 0.42;
  return (
    <group>
      {/* side panels */}
      {[-1, 1].map((side) => (
        <mesh key={side} position={[side * (width / 2 + 0.12), 0.1, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.06, 3.3, 0.5]} />
          <meshStandardMaterial map={shelf.map} normalMap={shelf.normalMap} roughnessMap={shelf.roughnessMap} />
        </mesh>
      ))}
      {/* shelf boards: top, middle, bottom */}
      {[shelfYs[0]! - 0.03, shelfYs[1]! - 0.03, 1.7].map((y, i) => (
        <mesh key={i} position={[0, y, 0]} castShadow receiveShadow>
          <boxGeometry args={[width + 0.24, 0.05, 0.5]} />
          <meshStandardMaterial map={shelf.map} normalMap={shelf.normalMap} roughnessMap={shelf.roughnessMap} />
        </mesh>
      ))}
      {world.items.map((item, i) => {
        const shelfIndex = i < perShelf ? 0 : 1;
        const within = shelfIndex === 0 ? i : i - perShelf;
        const onThisShelf = shelfIndex === 0 ? Math.min(perShelf, count) : count - perShelf;
        const x = (within - (onThisShelf - 1) / 2) * 0.42;
        return <Book key={item.target} item={item} x={x} shelfY={shelfYs[shelfIndex]!} lit={isLit(item, active)} onSelect={onSelect} />;
      })}
    </group>
  );
}

const ROAD_STEP = 6.5;

function roadX(z: number) {
  return Math.sin(z * 0.18) * 1.6;
}

function Road({ world, active, onSelect }: LayoutProps) {
  const dashes = useMemo(() => {
    const length = (world.items.length + 1) * ROAD_STEP;
    return Array.from({ length: Math.ceil(length / 0.9) }, (_, i) => -i * 0.9 + 4);
  }, [world.items.length]);
  return (
    <group position={[0, -1.4, 0]}>
      {dashes.map((z) => (
        <group key={z} position={[roadX(z), 0, z]} rotation={[0, Math.cos(z * 0.18) * 0.28, 0]}>
          <mesh rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[2.4, 0.95]} />
            <meshStandardMaterial color="#141b2d" roughness={0.9} />
          </mesh>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.005, 0]}>
            <planeGeometry args={[0.08, 0.45]} />
            <meshBasicMaterial color={world.accent} toneMapped={false} />
          </mesh>
        </group>
      ))}
      {world.items.map((item, i) => {
        const z = -i * ROAD_STEP - 1;
        const side = i % 2 === 0 ? 1.9 : -1.9;
        return <Milestone key={item.target} item={item} position={[roadX(z) + side, 0, z]} lit={isLit(item, active)} onSelect={onSelect} />;
      })}
    </group>
  );
}

/** A real wooden trail signpost marking a milestone along the road. */
function Milestone({ item, position, lit, onSelect }: { item: WorldItem; position: [number, number, number]; lit: boolean; onSelect: (t: string) => void }) {
  const { ref, setHover, hover } = useLift(lit);
  const wood = usePbrMaterial("desk", [1, 1]);
  return (
    <group position={position}>
      <Pickable target={item.target} onSelect={onSelect} hovered={setHover}>
        <group ref={ref}>
          <mesh position={[0, 0.9, 0]} castShadow>
            <cylinderGeometry args={[0.05, 0.06, 1.8, 10]} />
            <meshStandardMaterial map={wood.map} normalMap={wood.normalMap} roughnessMap={wood.roughnessMap} />
          </mesh>
          <mesh position={[0, 1.55, 0.03]} rotation={[0, 0, hover || lit ? 0.04 : -0.03]} castShadow>
            <boxGeometry args={[1.15, 0.4, 0.04]} />
            <meshStandardMaterial map={wood.map} normalMap={wood.normalMap} roughnessMap={wood.roughnessMap} emissive={item.color} emissiveIntensity={hover || lit ? 0.22 : 0.04} />
          </mesh>
          <Tag item={item} position={[0, 2.05, 0.06]} width={2.2} />
        </group>
      </Pickable>
    </group>
  );
}

function Peaks({ world, active, reduced, onSelect }: LayoutProps) {
  const card = useRef<THREE.Group>(null);
  const orbit = useRef<THREE.Group>(null);
  const idTexture = useItemTexture({ label: world.title, sub: "Creative developer\nSindhuli, Nepal", color: world.accent }, "card");
  const mountains = useMemo(
    () =>
      Array.from({ length: 9 }, (_, i) => ({
        x: (i - 2) * 2.7 + Math.sin(i * 7.3) * 0.8,
        z: -9 - (i % 3) * 2,
        h: 3 + ((i * 37) % 5) * 0.9,
        r: 2.2 + ((i * 13) % 4) * 0.4,
      })),
    []
  );
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    if (card.current) {
      card.current.rotation.y = reduced ? 0 : Math.sin(t * 0.4) * 0.35;
      card.current.position.y = 1.1 + (reduced ? 0 : Math.sin(t * 0.8) * 0.08);
    }
    if (orbit.current && !reduced) orbit.current.rotation.y = t * 0.18;
  });
  return (
    <group>
      {mountains.map((m, i) => (
        <group key={i} position={[m.x, -1.5, m.z]}>
          <mesh position={[0, m.h / 2, 0]}>
            <coneGeometry args={[m.r, m.h, 5]} />
            <meshStandardMaterial color={i % 2 ? "#26304f" : "#1d2540"} flatShading roughness={0.9} />
          </mesh>
          <mesh position={[0, m.h * 0.84, 0]}>
            <coneGeometry args={[m.r * 0.33, m.h * 0.32, 5]} />
            <meshStandardMaterial color="#e8eef8" flatShading roughness={0.7} />
          </mesh>
        </group>
      ))}
      <mesh position={[4.5, 4.2, -12]}>
        <sphereGeometry args={[0.9, 24, 24]} />
        <meshBasicMaterial color="#fff1c9" toneMapped={false} />
      </mesh>
      <group ref={card} position={[0, 1.1, 0]}>
        <mesh>
          <planeGeometry args={[3.2, 2]} />
          <meshBasicMaterial map={idTexture} transparent side={THREE.DoubleSide} toneMapped={false} />
        </mesh>
      </group>
      <group ref={orbit} position={[0, 1.1, 0]}>
        {world.items.map((item, i) => {
          const angle = (i / world.items.length) * Math.PI * 2;
          return (
            <Gem key={item.label} item={item} position={[Math.sin(angle) * 3.5, Math.sin(angle * 2) * 0.5, Math.cos(angle) * 3.5]} lit={isLit(item, active)} onSelect={onSelect} />
          );
        })}
      </group>
    </group>
  );
}

function Gem({ item, position, lit, onSelect }: { item: WorldItem; position: [number, number, number]; lit: boolean; onSelect: (t: string) => void }) {
  const gem = useRef<THREE.Mesh>(null);
  const { ref, setHover, hover } = useLift(lit);
  useFrame((_, delta) => {
    if (gem.current) gem.current.rotation.y += delta * 0.9;
  });
  return (
    <group position={position}>
      <Pickable target={item.target} onSelect={onSelect} hovered={setHover}>
        <group ref={ref}>
          <mesh ref={gem}>
            <octahedronGeometry args={[0.38, 0]} />
            <meshStandardMaterial color={item.color} emissive={item.color} emissiveIntensity={hover || lit ? 0.9 : 0.35} flatShading />
          </mesh>
          <Tag item={item} position={[0, 0.75, 0]} width={1.4} />
        </group>
      </Pickable>
    </group>
  );
}

/** One of the things on offer, set down on the desk under the lamp's light. */
function DeskItem({ item, position, lit, onSelect }: { item: WorldItem; position: [number, number, number]; lit: boolean; onSelect: (t: string) => void }) {
  const { ref, setHover, hover } = useLift(lit);
  return (
    <group position={position}>
      <Pickable target={item.target} onSelect={onSelect} hovered={setHover}>
        <group ref={ref}>
          {/* a card standing in a small stand, like a place-card on a desk */}
          <mesh position={[0, 0.25, 0]} rotation={[-0.08, 0, 0]} castShadow>
            <boxGeometry args={[0.56, 0.38, 0.015]} />
            <meshStandardMaterial color="#f3ede4" roughness={0.85} emissive={item.color} emissiveIntensity={hover || lit ? 0.22 : 0.03} />
          </mesh>
          <mesh position={[0, 0.03, 0.03]}>
            <boxGeometry args={[0.56, 0.02, 0.09]} />
            <meshStandardMaterial color="#232833" metalness={0.5} roughness={0.4} />
          </mesh>
          <Tag item={item} position={[0, 0.65, 0]} width={1.3} />
        </group>
      </Pickable>
    </group>
  );
}

/** A real desk lamp, scaled up: weighted base, stem, elbow, shade and a warm bulb. */
function Orbit({ world, active, onSelect }: LayoutProps) {
  const bulb = useRef<THREE.PointLight>(null);
  useFrame(({ clock }) => {
    // Real bulbs flicker a hair, not spin like a prop.
    if (bulb.current) bulb.current.intensity = 2.2 + Math.sin(clock.elapsedTime * 2.1) * 0.18;
  });
  const count = world.items.length;
  const radius = Math.max(2.6, count * 0.55);
  return (
    <group position={[0, -1.3, 0]}>
      {/* the desk surface itself, under the lamp */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <circleGeometry args={[radius + 1.3, 48]} />
        <meshStandardMaterial color="#6b4a33" roughness={0.65} />
      </mesh>
      <group scale={2.6}>
        <mesh position={[0, 0.011, 0]} castShadow>
          <cylinderGeometry args={[0.075, 0.086, 0.022, 24]} />
          <meshStandardMaterial color="#232833" metalness={0.65} roughness={0.32} />
        </mesh>
        <mesh position={[0, 0.2, 0]} castShadow>
          <cylinderGeometry args={[0.009, 0.011, 0.38, 12]} />
          <meshStandardMaterial color="#a7b0bf" metalness={0.9} roughness={0.28} />
        </mesh>
        <mesh position={[0, 0.39, 0]}>
          <sphereGeometry args={[0.017, 14, 10]} />
          <meshStandardMaterial color="#232833" metalness={0.7} roughness={0.3} />
        </mesh>
        <mesh position={[0, 0.39, 0.11]} rotation={[Math.PI / 2, 0, 0]} castShadow>
          <cylinderGeometry args={[0.008, 0.008, 0.22, 10]} />
          <meshStandardMaterial color="#a7b0bf" metalness={0.9} roughness={0.28} />
        </mesh>
        <group position={[0, 0.355, 0.22]}>
          <mesh castShadow>
            <coneGeometry args={[0.062, 0.1, 26, 1, true]} />
            <meshStandardMaterial color="#b8481f" side={THREE.DoubleSide} metalness={0.45} roughness={0.42} />
          </mesh>
          <mesh position={[0, -0.028, 0]}>
            <sphereGeometry args={[0.019, 14, 12]} />
            <meshStandardMaterial color="#fff3d6" emissive="#ffdca8" emissiveIntensity={1.8} toneMapped={false} />
          </mesh>
          <pointLight ref={bulb} position={[0, -0.06, 0.02]} distance={radius * 1.4} color="#ffcf8a" castShadow={false} />
        </group>
      </group>
      {world.items.map((item, i) => {
        const angle = (i / count) * Math.PI * 2;
        return <DeskItem key={item.target} item={item} position={[Math.sin(angle) * radius, 0.02, Math.cos(angle) * radius]} lit={isLit(item, active)} onSelect={onSelect} />;
      })}
    </group>
  );
}

function Sheet({ item, index, count, lit, onSelect }: { item: WorldItem; index: number; count: number; lit: boolean; onSelect: (t: string) => void }) {
  const texture = useItemTexture(item, "sheet");
  const ref = useRef<THREE.Group>(null);
  const [hover, setHover] = useState(false);
  const mid = (count - 1) / 2;
  const base = useMemo(() => new THREE.Vector3((index - mid) * 0.62, 0.3 - Math.abs(index - mid) * 0.05, -Math.abs(index - mid) * 0.12), [index, mid]);
  const goal = useMemo(() => new THREE.Vector3(), []);
  useFrame((_, delta) => {
    if (!ref.current) return;
    const k = 1 - Math.exp(-delta * 7);
    const up = hover ? 0.9 : lit ? 0.6 : 0;
    ref.current.position.lerp(goal.set(base.x, base.y + up, base.z + up * 0.6), k);
  });
  return (
    <group ref={ref} rotation={[0, 0, -(index - mid) * 0.05]}>
      <Pickable target={item.target} onSelect={onSelect} hovered={setHover}>
        <mesh>
          <planeGeometry args={[1.5, 2]} />
          <meshStandardMaterial map={texture} side={THREE.DoubleSide} roughness={0.9} />
        </mesh>
      </Pickable>
    </group>
  );
}

function Papers({ world, active, onSelect }: LayoutProps) {
  return (
    <group position={[0, 0, 0]}>
      {world.items.map((item, i) => (
        <Sheet key={item.target} item={item} index={i} count={world.items.length} lit={isLit(item, active)} onSelect={onSelect} />
      ))}
    </group>
  );
}

/** One contact method, shown as a real app tile on the phone's screen. */
function PhoneApp({ item, position, lit, onSelect }: { item: WorldItem; position: [number, number, number]; lit: boolean; onSelect: (t: string) => void }) {
  const { ref, setHover, hover } = useLift(lit);
  return (
    <group position={position}>
      <Pickable target={item.target} onSelect={onSelect} hovered={setHover}>
        <group ref={ref}>
          <RoundedBox args={[0.62, 0.62, 0.03]} radius={0.1} smoothness={3}>
            <meshStandardMaterial color="#141a28" roughness={0.4} metalness={0.25} emissive={item.color} emissiveIntensity={hover || lit ? 0.55 : 0.18} />
          </RoundedBox>
          <Tag item={item} position={[0, 0.55, 0]} width={1.3} />
        </group>
      </Pickable>
    </group>
  );
}

/** A real phone, screen lit, contact methods laid out as app icons on it. */
function Mail({ world, active, onSelect }: LayoutProps) {
  const glow = useRef<THREE.MeshBasicMaterial>(null);
  useFrame(({ clock }) => {
    if (glow.current) glow.current.opacity = 0.35 + Math.sin(clock.elapsedTime * 1.4) * 0.08;
  });
  const count = world.items.length;
  const cols = count > 4 ? 3 : 2;
  const rows = Math.ceil(count / cols);
  return (
    <group position={[0, 0.2, 0]}>
      <RoundedBox args={[2.2, 4.3, 0.22]} radius={0.22} smoothness={4} castShadow>
        <meshStandardMaterial color="#111319" roughness={0.3} metalness={0.4} />
      </RoundedBox>
      <mesh position={[0, 0, 0.12]}>
        <planeGeometry args={[1.95, 3.9]} />
        <meshStandardMaterial color="#071a14" roughness={0.3} />
      </mesh>
      <mesh position={[0, 0, 0.125]}>
        <planeGeometry args={[1.95, 3.9]} />
        <meshBasicMaterial ref={glow} color={world.accent} transparent opacity={0.35} toneMapped={false} />
      </mesh>
      {/* camera notch */}
      <mesh position={[0, 1.85, 0.13]}>
        <boxGeometry args={[0.5, 0.08, 0.01]} />
        <meshStandardMaterial color="#05070c" />
      </mesh>
      <group position={[0, 0.25, 0.2]}>
        {world.items.map((item, i) => {
          const row = Math.floor(i / cols);
          const col = i % cols;
          const x = (col - (cols - 1) / 2) * 0.85;
          const y = ((rows - 1) / 2 - row) * 1.0;
          return <PhoneApp key={item.target} item={item} position={[x, y, 0]} lit={isLit(item, active)} onSelect={onSelect} />;
        })}
      </group>
    </group>
  );
}

const LAYOUTS = { gallery: Gallery, pillars: Pillars, road: Road, peaks: Peaks, orbit: Orbit, papers: Papers, mail: Mail };

/* ---------- ambience ---------- */

function Dust({ color, reduced }: { color: string; reduced: boolean }) {
  const points = useRef<THREE.Points>(null);
  const geometry = useMemo(() => {
    const g = new THREE.BufferGeometry();
    const p = new Float32Array(600 * 3);
    for (let i = 0; i < 600; i++) {
      p[i * 3] = (Math.random() - 0.5) * 34;
      p[i * 3 + 1] = Math.random() * 12 - 3;
      p[i * 3 + 2] = (Math.random() - 0.5) * 34 - 6;
    }
    g.setAttribute("position", new THREE.BufferAttribute(p, 3));
    return g;
  }, []);
  useFrame((_, delta) => {
    if (points.current && !reduced) points.current.rotation.y += delta * 0.01;
  });
  return (
    <points ref={points} geometry={geometry}>
      <pointsMaterial color={color} size={0.05} transparent opacity={0.7} sizeAttenuation depthWrite={false} />
    </points>
  );
}

/* ---------- camera ---------- */

function CameraRig({ world, progress, reduced }: { world: World; progress: RefObject<number>; reduced: boolean }) {
  const { camera, size, pointer } = useThree();
  const look = useRef(new THREE.Vector3(0, 0.5, 0));
  const goal = useMemo(() => new THREE.Vector3(), []);
  const lookGoal = useMemo(() => new THREE.Vector3(), []);

  useFrame((_, delta) => {
    const p = THREE.MathUtils.clamp(progress.current ?? 0, 0, 1);
    // The window is usually taller than wide; step back so the room still fits.
    const aspect = size.width / Math.max(size.height, 1);
    const narrow = aspect < 0.8 ? 1.55 : aspect < 1.2 ? 1.3 : 1;

    if (world.layout === "road") {
      const travel = (world.items.length - 1) * ROAD_STEP + 2;
      const z = 7 - p * travel;
      goal.set(roadX(z) * 0.6, 1.4, z);
      lookGoal.set(roadX(z - 6), 0, z - 7);
    } else if (world.layout === "papers") {
      const span = (world.items.length - 1) * 0.62;
      goal.set(THREE.MathUtils.lerp(-span / 2, span / 2, p) * 0.8, 0.8, 7.5 * narrow);
      lookGoal.set(THREE.MathUtils.lerp(-span / 2, span / 2, p) * 0.8, 0.3, 0);
    } else if (world.layout === "pillars") {
      const angle = THREE.MathUtils.lerp(-0.45, 0.45, p);
      goal.set(Math.sin(angle) * 11 * narrow, 2.6 - p * 1.2, Math.cos(angle) * 11 * narrow);
      lookGoal.set(0, 0.6, -1);
    } else {
      // Orbit gently around the centrepiece as the page scrolls.
      const angle = THREE.MathUtils.lerp(-0.35, 0.6, p);
      const distance = (world.layout === "gallery" ? 10.5 : world.layout === "peaks" ? 9.5 : 11) * narrow;
      goal.set(Math.sin(angle) * distance, 1.8 + Math.sin(p * Math.PI) * 1.4, Math.cos(angle) * distance);
      lookGoal.set(0, world.layout === "peaks" ? 1 : 0.4, 0);
    }
    if (!reduced) goal.add(new THREE.Vector3(pointer.x * 0.5, pointer.y * 0.25, 0));

    const k = reduced ? 1 : 1 - Math.exp(-delta * 3);
    camera.position.lerp(goal, k);
    look.current.lerp(lookGoal, k);
    camera.lookAt(look.current);
  });
  return null;
}

/** A real floor underfoot — replaces the placeholder wireframe grid every world used to stand on. */
function WorldFloor() {
  const floor = usePbrMaterial("floor", [14, 14]);
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.52, 0]} receiveShadow>
      <planeGeometry args={[70, 70]} />
      <meshStandardMaterial map={floor.map} normalMap={floor.normalMap} roughnessMap={floor.roughnessMap} />
    </mesh>
  );
}

export default function WorldScene({ world, progress, active, dark, reduced, onSelect }: WorldSceneProps) {
  const Layout = LAYOUTS[world.layout];
  const fog = dark ? "#04050c" : "#f2f6fa";
  return (
    <Canvas
      camera={{ position: [0, 2, 10], fov: 45, near: 0.1, far: 80 }}
      dpr={[1, 1.6]}
      shadows
      gl={{ antialias: true, alpha: true }}
      onPointerMissed={() => {
        document.body.style.cursor = "";
      }}
    >
      <fog attach="fog" args={[fog, 12, 34]} />
      <ambientLight intensity={dark ? 0.55 : 0.9} />
      <hemisphereLight args={["#bcd7ff", "#1a1024", 0.5]} />
      <directionalLight
        position={[4, 8, 6]}
        intensity={1.1}
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-bias={-0.0003}
      />
      <pointLight position={[0, 3, 3]} intensity={30} distance={14} color={world.accent} />
      <Dust color={dark ? world.accent : "#475569"} reduced={reduced} />
      {/* The HDRI, the world's real PBR floor, and every layout's real
          materials all load asynchronously — Suspense stops that from
          leaving the page stuck on nothing instead of popping in. */}
      <Suspense fallback={null}>
        <StudioEnvironment warm={dark} />
        <WorldFloor />
        <Layout world={world} active={active} reduced={reduced} onSelect={onSelect} progress={progress} />
      </Suspense>
      <CameraRig world={world} progress={progress} reduced={reduced} />
    </Canvas>
  );
}
