"use client";

import { useEffect, useRef, useState } from "react";
import { Canvas, useThree } from "@react-three/fiber";
import { OrbitControls, ContactShadows } from "@react-three/drei";
import * as THREE from "three";
import type { AirframeShape, ILiveryOption } from "@/lib/db/models/LiveryAsset";

export type CameraPreset = "hero" | "side" | "top" | "nose";

const CAMERA_POSITIONS: Record<CameraPreset, [number, number, number]> = {
  hero: [7.2, 3.0, 8.2],
  side: [0, 1.3, 11.2],
  top: [0, 12.0, 0.05],
  nose: [10.0, 1.8, 0.2],
};

function CameraRig({ preset }: { preset: CameraPreset }) {
  const { camera } = useThree();
  const targetRef = useRef(new THREE.Vector3(0, 0.2, 0));

  useEffect(() => {
    const [x, y, z] = CAMERA_POSITIONS[preset];
    camera.position.set(x, y, z);
    camera.lookAt(targetRef.current);
    camera.updateProjectionMatrix();
  }, [preset, camera]);

  return null;
}

function ProceduralAircraftMesh({
  shape,
  livery,
}: {
  shape: AirframeShape;
  livery: ILiveryOption;
}) {
  const isFighter = shape === "fighter";
  const isNarrow = shape === "narrow_body";

  const fuselageRadius = isFighter ? 0.34 : isNarrow ? 0.48 : 0.62;
  const fuselageLen = isFighter ? 5.2 : isNarrow ? 6.4 : 7.8;
  const wingSpan = isFighter ? 3.8 : isNarrow ? 5.6 : 7.4;

  return (
    <group position={[0, 0.65, 0]}>
      {/* Main Fuselage */}
      <mesh rotation={[0, 0, Math.PI / 2]} castShadow receiveShadow>
        <cylinderGeometry
          args={[fuselageRadius, fuselageRadius, fuselageLen, 32]}
        />
        <meshStandardMaterial
          color={livery.primaryColor}
          metalness={0.25}
          roughness={0.3}
        />
      </mesh>

      {/* Nose Cone */}
      <mesh
        position={[fuselageLen / 2 + 0.65, -0.04, 0]}
        rotation={[0, 0, -Math.PI / 2]}
        castShadow
      >
        <coneGeometry args={[fuselageRadius, 1.3, 32]} />
        <meshStandardMaterial
          color={livery.primaryColor}
          metalness={0.25}
          roughness={0.3}
        />
      </mesh>

      {/* Cockpit Window Mask */}
      <mesh
        position={[fuselageLen / 2 + 0.25, fuselageRadius * 0.42, 0]}
        rotation={[0, 0, -0.35]}
      >
        <boxGeometry args={[0.55, 0.22, fuselageRadius * 1.15]} />
        <meshStandardMaterial
          color="#0F172A"
          metalness={0.8}
          roughness={0.15}
        />
      </mesh>

      {/* Fuselage Accent Stripe / Belly */}
      <mesh
        position={[0, -fuselageRadius * 0.35, 0]}
        rotation={[0, 0, Math.PI / 2]}
      >
        <cylinderGeometry
          args={[
            fuselageRadius * 0.99,
            fuselageRadius * 0.99,
            fuselageLen * 0.96,
            24,
          ]}
        />
        <meshStandardMaterial
          color={livery.accentColor}
          metalness={0.35}
          roughness={0.35}
        />
      </mesh>

      {/* Tail Cone */}
      <mesh
        position={[-fuselageLen / 2 - 0.6, 0.06, 0]}
        rotation={[0, 0, Math.PI / 2]}
        castShadow
      >
        <coneGeometry args={[fuselageRadius, 1.2, 32]} />
        <meshStandardMaterial
          color={livery.tailColor}
          metalness={0.2}
          roughness={0.35}
        />
      </mesh>

      {/* Vertical Tail Fin */}
      <mesh
        position={[-fuselageLen / 2 - 0.1, fuselageRadius + 0.85, 0]}
        rotation={[0, 0, 0.35]}
        castShadow
      >
        <boxGeometry args={[1.35, 1.75, 0.1]} />
        <meshStandardMaterial
          color={livery.tailColor}
          metalness={0.2}
          roughness={0.35}
        />
      </mesh>

      {/* Tail Accent Fin Strip */}
      <mesh
        position={[-fuselageLen / 2 + 0.15, fuselageRadius + 0.95, 0]}
        rotation={[0, 0, 0.35]}
      >
        <boxGeometry args={[0.35, 1.65, 0.11]} />
        <meshStandardMaterial
          color={livery.accentColor}
          metalness={0.3}
          roughness={0.3}
        />
      </mesh>

      {/* Horizontal Stabilizers */}
      <mesh
        position={[-fuselageLen / 2 - 0.25, 0.08, 0]}
        rotation={[0, 0.25, 0]}
        castShadow
      >
        <boxGeometry args={[0.9, 0.08, isFighter ? 2.1 : 2.9]} />
        <meshStandardMaterial
          color={livery.tailColor}
          metalness={0.25}
          roughness={0.35}
        />
      </mesh>

      {/* Main Swept Wings */}
      <mesh
        position={[0.25, -0.1, wingSpan * 0.26]}
        rotation={[0, -0.38, 0]}
        castShadow
        receiveShadow
      >
        <boxGeometry args={[isFighter ? 1.8 : 1.4, 0.1, wingSpan * 0.52]} />
        <meshStandardMaterial
          color="#E2E8F0"
          metalness={0.35}
          roughness={0.35}
        />
      </mesh>
      <mesh
        position={[0.25, -0.1, -wingSpan * 0.26]}
        rotation={[0, 0.38, 0]}
        castShadow
        receiveShadow
      >
        <boxGeometry args={[isFighter ? 1.8 : 1.4, 0.1, wingSpan * 0.52]} />
        <meshStandardMaterial
          color="#E2E8F0"
          metalness={0.35}
          roughness={0.35}
        />
      </mesh>

      {/* Winglets (Commercial Airliners) */}
      {!isFighter && (
        <>
          <mesh
            position={[-0.7, 0.2, wingSpan * 0.52]}
            rotation={[0.2, 0, 0.25]}
          >
            <boxGeometry args={[0.45, 0.65, 0.08]} />
            <meshStandardMaterial
              color={livery.tailColor}
              metalness={0.25}
              roughness={0.35}
            />
          </mesh>
          <mesh
            position={[-0.7, 0.2, -wingSpan * 0.52]}
            rotation={[-0.2, 0, 0.25]}
          >
            <boxGeometry args={[0.45, 0.65, 0.08]} />
            <meshStandardMaterial
              color={livery.tailColor}
              metalness={0.25}
              roughness={0.35}
            />
          </mesh>
        </>
      )}

      {/* Engines */}
      {isFighter ? (
        <>
          <mesh
            position={[-fuselageLen / 2 - 0.1, -0.05, 0.22]}
            rotation={[0, 0, Math.PI / 2]}
          >
            <cylinderGeometry args={[0.18, 0.2, 0.7, 20]} />
            <meshStandardMaterial
              color={livery.engineColor}
              metalness={0.7}
              roughness={0.25}
            />
          </mesh>
          <mesh
            position={[-fuselageLen / 2 - 0.1, -0.05, -0.22]}
            rotation={[0, 0, Math.PI / 2]}
          >
            <cylinderGeometry args={[0.18, 0.2, 0.7, 20]} />
            <meshStandardMaterial
              color={livery.engineColor}
              metalness={0.7}
              roughness={0.25}
            />
          </mesh>
        </>
      ) : (
        <>
          <mesh
            position={[0.65, -0.45, wingSpan * 0.22]}
            rotation={[0, 0, Math.PI / 2]}
            castShadow
          >
            <cylinderGeometry args={[0.3, 0.28, 1.2, 24]} />
            <meshStandardMaterial
              color={livery.engineColor}
              metalness={0.35}
              roughness={0.3}
            />
          </mesh>
          <mesh
            position={[0.65, -0.45, -wingSpan * 0.22]}
            rotation={[0, 0, Math.PI / 2]}
            castShadow
          >
            <cylinderGeometry args={[0.3, 0.28, 1.2, 24]} />
            <meshStandardMaterial
              color={livery.engineColor}
              metalness={0.35}
              roughness={0.3}
            />
          </mesh>
        </>
      )}
    </group>
  );
}

interface Aircraft3DCanvasProps {
  shape: AirframeShape;
  livery: ILiveryOption;
  preset: CameraPreset;
}

export function Aircraft3DCanvas({
  shape,
  livery,
  preset,
}: Aircraft3DCanvasProps) {
  const [webglSupported] = useState(() => {
    if (typeof document === "undefined") return true;
    try {
      const canvas = document.createElement("canvas");
      return !!(
        canvas.getContext("webgl2") || canvas.getContext("webgl")
      );
    } catch {
      return false;
    }
  });

  if (!webglSupported) {
    return (
      <div
        data-testid="aircraft-3d-fallback"
        className="w-full h-full flex flex-col items-center justify-center p-6 text-center gap-2"
      >
        <p className="font-mono text-sm font-semibold text-on-surface">
          {livery.airlineName} · {livery.liveryName}
        </p>
        <p className="text-xs text-on-surface-variant max-w-sm">
          WebGL hardware acceleration is unavailable in this browser context.
        </p>
      </div>
    );
  }

  return (
    <div data-testid="aircraft-3d-canvas" className="w-full h-full">
      <Canvas
        shadows
        dpr={[1, 2]}
        camera={{ position: CAMERA_POSITIONS.hero, fov: 38.5 }}
      >
        <CameraRig preset={preset} />
        <ambientLight intensity={0.85} />
        <hemisphereLight intensity={0.6} groundColor="#CBD5E1" />
        <directionalLight
          position={[8, 12, 6]}
          intensity={1.5}
          castShadow
          shadow-mapSize-width={1024}
          shadow-mapSize-height={1024}
        />
        <directionalLight position={[-6, 4, -6]} intensity={0.45} />

        <ProceduralAircraftMesh shape={shape} livery={livery} />

        <ContactShadows
          position={[0, -0.05, 0]}
          opacity={0.35}
          scale={16}
          blur={2.4}
          far={4}
        />
        <OrbitControls
          enablePan={false}
          minDistance={5}
          maxDistance={18}
          maxPolarAngle={Math.PI / 2 - 0.04}
        />
      </Canvas>
    </div>
  );
}
