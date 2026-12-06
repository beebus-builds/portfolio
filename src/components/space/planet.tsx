"use client";

import { useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { useTexture } from "@react-three/drei";
import {
  AdditiveBlending,
  BackSide,
  Color,
  DoubleSide,
  Group,
  Mesh,
  RingGeometry,
  SRGBColorSpace,
  Vector3,
} from "three";
import type { Stop } from "./flight";
import { scroll } from "./scroll";

/**
 * A rim-light shell that sits just outside the planet. The fresnel term
 * is what sells a sphere as a world with an atmosphere rather than a ball.
 */
const atmosphereVertex = /* glsl */ `
  varying vec3 vNormal;
  varying vec3 vView;
  void main() {
    vNormal = normalize(normalMatrix * normal);
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vView = normalize(-mv.xyz);
    gl_Position = projectionMatrix * mv;
  }
`;

const atmosphereFragment = /* glsl */ `
  uniform vec3 uColor;
  uniform float uPower;
  uniform float uStrength;
  varying vec3 vNormal;
  varying vec3 vView;
  void main() {
    float fresnel = pow(1.0 - abs(dot(vNormal, vView)), uPower);
    gl_FragColor = vec4(uColor, fresnel * uStrength);
  }
`;

function Ring({ url, radius }: { url: string; radius: number }) {
  const texture = useTexture(url);
  texture.colorSpace = SRGBColorSpace;

  // A RingGeometry's default UVs are useless for a radial strip texture,
  // so remap u to the radial distance across the band.
  const geometry = useMemo(() => {
    const inner = radius * 1.4;
    const outer = radius * 2.55;
    const geo = new RingGeometry(inner, outer, 180, 1);
    const pos = geo.attributes.position!;
    const uv = geo.attributes.uv!;
    const v = new Vector3();
    for (let i = 0; i < pos.count; i++) {
      v.fromBufferAttribute(pos, i);
      uv.setXY(i, (v.length() - inner) / (outer - inner), 0.5);
    }
    uv.needsUpdate = true;
    return geo;
  }, [radius]);

  return (
    <mesh geometry={geometry} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <meshStandardMaterial
        map={texture}
        alphaMap={texture}
        transparent
        side={DoubleSide}
        roughness={0.75}
        metalness={0}
        opacity={1}
        emissive="#6b5433"
        emissiveIntensity={0.35}
        depthWrite={false}
      />
    </mesh>
  );
}

function Clouds({ url, radius, spin }: { url: string; radius: number; spin: number }) {
  const texture = useTexture(url);
  texture.colorSpace = SRGBColorSpace;
  const ref = useRef<Mesh>(null);

  // Clouds drift slightly faster than the surface beneath them.
  useFrame((_, delta) => {
    if (ref.current && !scroll.reduced) {
      ref.current.rotation.y += (delta / spin) * Math.PI * 2 * 1.3;
    }
  });

  return (
    <mesh ref={ref}>
      <sphereGeometry args={[radius * 1.015, 64, 64]} />
      <meshStandardMaterial
        map={texture}
        alphaMap={texture}
        transparent
        opacity={0.85}
        depthWrite={false}
        roughness={1}
        metalness={0}
      />
    </mesh>
  );
}

export function Planet({ stop }: { stop: Stop }) {
  const {
    texture,
    bump,
    clouds,
    ring,
    position: widePosition,
    narrowPosition,
    radius,
    tilt,
    spin,
    atmosphere,
  } = stop.planet;

  // Re-renders on resize, so rotating a phone re-frames the world.
  const narrow = useThree((state) => state.size.width < 820);
  const position = narrow ? narrowPosition : widePosition;

  const maps = useTexture(bump ? [texture, bump] : [texture]);
  const surface = maps[0]!;
  const bumpMap = bump ? maps[1] : undefined;
  surface.colorSpace = SRGBColorSpace;

  const body = useRef<Mesh>(null);
  const group = useRef<Group>(null);

  const uniforms = useMemo(
    () => ({
      uColor: { value: new Color(atmosphere) },
      uPower: { value: 3.8 },
      uStrength: { value: 0.55 },
    }),
    [atmosphere],
  );

  useFrame((_, delta) => {
    if (body.current && !scroll.reduced) {
      body.current.rotation.y += (delta / spin) * Math.PI * 2;
    }
    // A very slow bob keeps the worlds from feeling pinned to a grid.
    if (group.current && !scroll.reduced) {
      group.current.position.y =
        position[1] + Math.sin(performance.now() * 0.00012 + position[2]) * 0.9;
    }
  });

  return (
    <group ref={group} position={position} rotation={[0, 0, (tilt * Math.PI) / 180]}>
      <mesh ref={body} castShadow receiveShadow>
        <sphereGeometry args={[radius, 64, 64]} />
        <meshStandardMaterial
          map={surface}
          bumpMap={bumpMap}
          bumpScale={bumpMap ? 12 : 0}
          roughness={0.92}
          metalness={0.03}
        />
      </mesh>

      {clouds ? <Clouds url={clouds} radius={radius} spin={spin} /> : null}

      {/* inner haze, right against the surface */}
      <mesh scale={1.035}>
        <sphereGeometry args={[radius, 48, 48]} />
        <shaderMaterial
          vertexShader={atmosphereVertex}
          fragmentShader={atmosphereFragment}
          uniforms={uniforms}
          transparent
          blending={AdditiveBlending}
          side={BackSide}
          depthWrite={false}
        />
      </mesh>

      {ring ? <Ring url={ring} radius={radius} /> : null}
    </group>
  );
}
