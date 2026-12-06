"use client";

import { Suspense, useEffect, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { Stars, useTexture } from "@react-three/drei";
import { Bloom, EffectComposer, Vignette } from "@react-three/postprocessing";
import {
  AdditiveBlending,
  Euler,
  EquirectangularReflectionMapping,
  Group,
  SRGBColorSpace,
} from "three";
import { Planet } from "./planet";
import { Ship } from "./ship";
import { stops } from "./flight";

/**
 * The real sky. This is ESO's 360° photographic panorama of the Milky Way
 * (ESO/S. Brunier, CC BY 4.0) wrapped around the scene, so the background is
 * an actual photograph of our galaxy rather than a painted gradient. The same
 * map doubles as the environment light, which is what gives the ship's hull
 * its coloured ambient bounce.
 */
function Backdrop() {
  const texture = useTexture("/textures/space/milkyway.webp");
  const scene = useThree((state) => state.scene);

  useEffect(() => {
    texture.mapping = EquirectangularReflectionMapping;
    texture.colorSpace = SRGBColorSpace;

    scene.background = texture;
    scene.environment = texture;
    scene.backgroundIntensity = 0.34;
    scene.environmentIntensity = 0.5;
    // Tilt the galactic band so it cuts across the view diagonally.
    scene.backgroundRotation = new Euler(0.12, 2.1, 0.32);
    scene.environmentRotation = new Euler(0.12, 2.1, 0.32);

    return () => {
      scene.background = null;
      scene.environment = null;
    };
  }, [texture, scene]);

  return null;
}

/**
 * Anything inside this group is effectively infinitely far away: it rides
 * along with the camera, so the stars and the sun never fall behind the ship.
 */
function Distant({ children }: { children: React.ReactNode }) {
  const ref = useRef<Group>(null);
  useFrame((state) => {
    ref.current?.position.copy(state.camera.position);
  });
  return <group ref={ref}>{children}</group>;
}

function Sun() {
  return (
    <group position={[520, 180, 240]}>
      <mesh>
        <sphereGeometry args={[18, 32, 32]} />
        <meshBasicMaterial color="#fffaf0" toneMapped={false} />
      </mesh>
      <mesh>
        <sphereGeometry args={[46, 32, 32]} />
        <meshBasicMaterial
          color="#ffd59a"
          transparent
          opacity={0.25}
          blending={AdditiveBlending}
          depthWrite={false}
        />
      </mesh>
      <mesh>
        <sphereGeometry args={[110, 32, 32]} />
        <meshBasicMaterial
          color="#ff9f52"
          transparent
          opacity={0.07}
          blending={AdditiveBlending}
          depthWrite={false}
        />
      </mesh>
    </group>
  );
}

export function Scene({ lite = false }: { lite?: boolean }) {
  return (
    <>
      {/* Sunlight comes from the same direction as the visible sun. */}
      <directionalLight position={[520, 180, 240]} intensity={3.4} color="#fff4e4" />
      {/* Cold bounce from the other side so night faces are not pure black. */}
      <directionalLight position={[-300, -120, -200]} intensity={0.45} color="#4a63b8" />
      <ambientLight intensity={0.1} color="#2b3566" />

      <Suspense fallback={null}>
        <Backdrop />
      </Suspense>

      <Distant>
        <Sun />
        <Stars
          radius={500}
          depth={220}
          count={lite ? 2200 : 5200}
          factor={11}
          saturation={0}
          fade
          speed={0.3}
        />
      </Distant>

      <Suspense fallback={null}>
        {stops.map((stop) => (
          <Planet key={stop.id} stop={stop} />
        ))}
      </Suspense>

      <Suspense fallback={null}>
        <Ship />
      </Suspense>

      {/* Bloom is the single most expensive pass here, so phones skip it. */}
      {lite ? null : (
        <EffectComposer enableNormalPass={false}>
          <Bloom
            intensity={0.85}
            luminanceThreshold={0.42}
            luminanceSmoothing={0.3}
            mipmapBlur
          />
          <Vignette offset={0.2} darkness={0.55} />
        </EffectComposer>
      )}
    </>
  );
}
