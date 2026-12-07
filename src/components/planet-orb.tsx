"use client";

import { Suspense, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { useTexture } from "@react-three/drei";
import { AdditiveBlending, BackSide, Mesh, SRGBColorSpace } from "three";

/**
 * A single slowly-turning planet, used as the visual anchor at the top of each
 * inner page.
 *
 * This is deliberately NOT the home page's planet. That one is wired into the
 * flight path, the scroll position and the postprocessing stack, and none of
 * that belongs on a page whose job is to be read. This renders one sphere, one
 * light and a rim shell, so an inner page stays fast while still being part of
 * the same world.
 */

const rimVertex = /* glsl */ `
  varying vec3 vNormal;
  varying vec3 vView;
  void main() {
    vNormal = normalize(normalMatrix * normal);
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vView = normalize(-mv.xyz);
    gl_Position = projectionMatrix * mv;
  }
`;

const rimFragment = /* glsl */ `
  uniform vec3 uColor;
  varying vec3 vNormal;
  varying vec3 vView;
  void main() {
    float fresnel = pow(1.0 - abs(dot(vNormal, vView)), 3.0);
    gl_FragColor = vec4(uColor, fresnel * 0.85);
  }
`;

function Globe({ texture, tint }: { texture: string; tint: string }) {
  const map = useTexture(texture);
  map.colorSpace = SRGBColorSpace;
  const mesh = useRef<Mesh>(null);

  useFrame((_, delta) => {
    // Slow enough to read as "alive" rather than "spinning".
    if (mesh.current) mesh.current.rotation.y += delta * 0.045;
  });

  return (
    <group rotation={[0, 0, 0.32]}>
      <mesh ref={mesh}>
        <sphereGeometry args={[1, 64, 64]} />
        <meshStandardMaterial map={map} roughness={0.95} metalness={0} />
      </mesh>
      <mesh scale={1.14}>
        <sphereGeometry args={[1, 48, 48]} />
        <shaderMaterial
          vertexShader={rimVertex}
          fragmentShader={rimFragment}
          uniforms={{ uColor: { value: hexToRgb(tint) } }}
          transparent
          side={BackSide}
          blending={AdditiveBlending}
          depthWrite={false}
        />
      </mesh>
    </group>
  );
}

/** Three wants a plain [r,g,b] array here, and the page gives us a hex string. */
function hexToRgb(hex: string): [number, number, number] {
  const value = Number.parseInt(hex.replace("#", ""), 16);
  return [
    ((value >> 16) & 255) / 255,
    ((value >> 8) & 255) / 255,
    (value & 255) / 255,
  ];
}

export default function PlanetOrb({
  texture,
  tint,
}: {
  texture: string;
  tint: string;
}) {
  return (
    <Canvas
      // Capped: this is decoration beside a heading, not the main event.
      dpr={[1, 1.6]}
      camera={{ position: [0, 0, 3.1], fov: 42 }}
      gl={{ antialias: true, alpha: true }}
      // Nothing here needs keyboard or pointer input.
      style={{ pointerEvents: "none" }}
    >
      <ambientLight intensity={0.35} />
      <directionalLight position={[3, 1.6, 2.4]} intensity={2.4} />
      <Suspense fallback={null}>
        <Globe texture={texture} tint={tint} />
      </Suspense>
    </Canvas>
  );
}
