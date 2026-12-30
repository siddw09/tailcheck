"use client";

import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useThree } from "@react-three/fiber";
import { OrbitControls, ContactShadows, useGLTF } from "@react-three/drei";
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
  const targetRef = useRef(new THREE.Vector3(0, 0.35, 0));

  useEffect(() => {
    const [x, y, z] = CAMERA_POSITIONS[preset];
    camera.position.set(x, y, z);
    camera.lookAt(targetRef.current);
    camera.updateProjectionMatrix();
  }, [preset, camera]);

  return null;
}

function createLiveryMaterial(
  livery: ILiveryOption,
  wireframe: boolean,
  role: "unified" | "primary" | "tail" | "engine" | "accent" | "glass" | "dark" | "chrome"
): THREE.MeshStandardMaterial {
  if (role === "glass") {
    return new THREE.MeshStandardMaterial({
      color: "#0F172A",
      metalness: 0.85,
      roughness: 0.12,
      wireframe,
    });
  }
  if (role === "dark") {
    return new THREE.MeshStandardMaterial({
      color: "#1E293B",
      metalness: 0.35,
      roughness: 0.65,
      wireframe,
    });
  }
  if (role === "chrome") {
    return new THREE.MeshStandardMaterial({
      color: "#E2E8F0",
      metalness: 0.85,
      roughness: 0.2,
      wireframe,
    });
  }
  if (role === "tail") {
    return new THREE.MeshStandardMaterial({
      color: livery.tailColor,
      metalness: 0.25,
      roughness: 0.32,
      wireframe,
    });
  }
  if (role === "engine") {
    return new THREE.MeshStandardMaterial({
      color: livery.engineColor,
      metalness: 0.35,
      roughness: 0.3,
      wireframe,
    });
  }
  if (role === "accent") {
    return new THREE.MeshStandardMaterial({
      color: livery.accentColor,
      metalness: 0.35,
      roughness: 0.3,
      wireframe,
    });
  }

  return new THREE.MeshStandardMaterial({
    color: livery.primaryColor,
    metalness: 0.25,
    roughness: 0.3,
    wireframe,
  });
}

function classifyNodeRole(
  nodeName: string,
  matName: string
): "primary" | "tail" | "engine" | "accent" | "glass" | "dark" | "chrome" {
  const n = nodeName.toLowerCase();
  const m = matName.toLowerCase();

  if (m.includes("glass") || m.includes("transparent") || n.includes("canopy")) {
    return "glass";
  }
  if (m.includes("chrome")) {
    return "chrome";
  }
  if (
    m.includes("rubber") ||
    m.includes("flatblack") ||
    m.includes("dark") ||
    n.includes("hub") ||
    n.includes("cockpittub")
  ) {
    return "dark";
  }
  if (
    n.includes("tail") ||
    n.includes("rudder") ||
    n.includes("elevator") ||
    m.includes("paint_001")
  ) {
    return "tail";
  }
  if (n.includes("engine") || n.includes("inlet")) {
    return "engine";
  }
  if (m.includes("paint_002") || m.includes("lettering") || n.includes("slat")) {
    return "accent";
  }
  return "primary";
}

function RealGlbAircraft({
  meshUrl,
  livery,
  wireframe,
}: {
  meshUrl: string;
  shape: AirframeShape;
  livery: ILiveryOption;
  wireframe: boolean;
}) {
  const { scene } = useGLTF(meshUrl);

  const normalizedModel = useMemo(() => {
    const cloned = scene.clone(true);

    // Count meshes to determine if unified single-mesh or multi-part airframe
    let meshCount = 0;
    cloned.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) meshCount += 1;
    });

    // Compute bounding box to normalize scale (~8 units span) and center at studio origin
    const box = new THREE.Box3().setFromObject(cloned);
    const size = new THREE.Vector3();
    const center = new THREE.Vector3();
    box.getSize(size);
    box.getCenter(center);

    const maxDim = Math.max(size.x, size.y, size.z, 0.001);
    const scale = 8.2 / maxDim;

    cloned.traverse((obj) => {
      const mesh = obj as THREE.Mesh;
      if (!mesh.isMesh) return;
      mesh.castShadow = true;
      mesh.receiveShadow = true;

      const origMat = Array.isArray(mesh.material)
        ? mesh.material[0]
        : mesh.material;
      const matName = origMat?.name ?? "";

      if (meshCount <= 2) {
        // Unified airframe mesh (e.g. A320neo / A350 / A380): apply fuselage, belly, tail & accent band
        const mat = createLiveryMaterial(livery, wireframe, "primary");
        mat.customProgramCacheKey = () =>
          `tailcheck-livery-${size.y.toFixed(2)}-${size.z.toFixed(2)}-${center.y.toFixed(2)}`;
        mat.onBeforeCompile = (shader) => {
          shader.uniforms.uTailColor = {
            value: new THREE.Color(livery.tailColor),
          };
          shader.uniforms.uAccentColor = {
            value: new THREE.Color(livery.accentColor),
          };
          shader.uniforms.uBellyColor = {
            value: new THREE.Color(livery.bellyColor ?? livery.primaryColor),
          };
          shader.uniforms.uEngineColor = {
            value: new THREE.Color(livery.engineColor),
          };
          shader.vertexShader = shader.vertexShader
            .replace(
              "#include <common>",
              `#include <common>\nvarying vec3 vLocalPos;`
            )
            .replace(
              "#include <begin_vertex>",
              `#include <begin_vertex>\nvLocalPos = position;`
            );
          shader.fragmentShader = shader.fragmentShader
            .replace(
              "#include <common>",
              `#include <common>
              varying vec3 vLocalPos;
              uniform vec3 uTailColor;
              uniform vec3 uAccentColor;
              uniform vec3 uBellyColor;
              uniform vec3 uEngineColor;`
            )
            .replace(
              "#include <color_fragment>",
              `#include <color_fragment>
              float bellyFactor = smoothstep(${(center.y - size.y * 0.04).toFixed(3)}, ${(center.y - size.y * 0.14).toFixed(3)}, vLocalPos.y);
              diffuseColor.rgb = mix(diffuseColor.rgb, uBellyColor, bellyFactor * 0.9);
              float tailFactor = smoothstep(${(size.z * 0.18).toFixed(3)}, ${(size.z * 0.34).toFixed(3)}, abs(vLocalPos.z)) * step(${(size.y * 0.08).toFixed(3)}, vLocalPos.y);
              diffuseColor.rgb = mix(diffuseColor.rgb, uTailColor, tailFactor);
              float band = smoothstep(0.03, 0.0, abs(vLocalPos.y - ${(center.y).toFixed(3)})) * 0.65;
              diffuseColor.rgb = mix(diffuseColor.rgb, uAccentColor, band);`
            );
        };
        mat.needsUpdate = true;
        mesh.material = mat;
      } else {
        const role = classifyNodeRole(mesh.name, matName);
        mesh.material = createLiveryMaterial(livery, wireframe, role);
      }
    });

    cloned.scale.setScalar(scale);
    cloned.position.set(
      -center.x * scale,
      -box.min.y * scale + 0.15,
      -center.z * scale
    );

    return cloned;
  }, [scene, livery, wireframe]);

  return <primitive object={normalizedModel} />;
}

interface Aircraft3DCanvasProps {
  meshUrl: string;
  shape: AirframeShape;
  livery: ILiveryOption;
  preset: CameraPreset;
  wireframe?: boolean;
  studioBoost?: boolean;
  preloadUrls?: string[];
}

export function Aircraft3DCanvas({
  meshUrl,
  shape,
  livery,
  preset,
  wireframe = false,
  studioBoost = false,
  preloadUrls = [],
}: Aircraft3DCanvasProps) {
  useEffect(() => {
    for (const url of preloadUrls) {
      if (url) useGLTF.preload(url);
    }
  }, [preloadUrls]);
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
        <ambientLight intensity={studioBoost ? 1.35 : 0.9} />
        <hemisphereLight
          intensity={studioBoost ? 0.95 : 0.65}
          groundColor="#CBD5E1"
        />
        <directionalLight
          position={[8, 12, 6]}
          intensity={studioBoost ? 2.1 : 1.5}
          castShadow
          shadow-mapSize-width={1024}
          shadow-mapSize-height={1024}
        />
        <directionalLight position={[-6, 4, -6]} intensity={0.55} />

        <Suspense fallback={null}>
          <RealGlbAircraft
            meshUrl={meshUrl}
            shape={shape}
            livery={livery}
            wireframe={wireframe}
          />
        </Suspense>

        <ContactShadows
          position={[0, 0, 0]}
          opacity={0.35}
          scale={16}
          blur={2.4}
          far={4}
        />
        <OrbitControls
          enablePan={false}
          minDistance={4.5}
          maxDistance={18}
          maxPolarAngle={Math.PI / 2 - 0.04}
        />
      </Canvas>
    </div>
  );
}
