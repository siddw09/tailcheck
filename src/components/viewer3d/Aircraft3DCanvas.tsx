"use client";

import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useThree } from "@react-three/fiber";
import {
  ContactShadows,
  Environment,
  Lightformer,
  OrbitControls,
  useGLTF,
} from "@react-three/drei";
import * as THREE from "three";
import type { AirframeShape } from "@/lib/db/models/LiveryAsset";
import type { LiveryOptionDto } from "@/lib/aviation/livery-service";
import {
  buildLiveryTextureMaps,
  detectCommercialAtlasKind,
  getAirlineBrandSpec,
} from "./liveryTexture";

export type CameraPreset = "hero" | "side" | "top" | "nose";

const CAMERA_POSITIONS: Record<CameraPreset, [number, number, number]> = {
  hero: [7.0, 2.7, 7.6],
  side: [0, 1.4, 10.6],
  top: [0, 12.0, 0.05],
  nose: [10.0, 1.8, 0.2],
};

function CameraRig({ preset }: { preset: CameraPreset }) {
  const { camera } = useThree();
  const targetRef = useRef(new THREE.Vector3(0, 0.5, 0));

  useEffect(() => {
    const [x, y, z] = CAMERA_POSITIONS[preset];
    camera.position.set(x, y, z);
    camera.lookAt(targetRef.current);
    camera.updateProjectionMatrix();
  }, [preset, camera]);

  return null;
}

function makeFighterMaterial(
  livery: LiveryOptionDto,
  wireframe: boolean,
  role: "body" | "tail" | "engine" | "glass" | "dark" | "accent"
): THREE.MeshStandardMaterial {
  if (role === "glass") {
    return new THREE.MeshStandardMaterial({
      color: "#0F172A",
      metalness: 0.9,
      roughness: 0.1,
      wireframe,
    });
  }
  if (role === "dark") {
    return new THREE.MeshStandardMaterial({
      color: "#1E293B",
      metalness: 0.25,
      roughness: 0.8,
      wireframe,
    });
  }
  if (role === "engine") {
    return new THREE.MeshStandardMaterial({
      color: "#334155",
      metalness: 0.65,
      roughness: 0.42,
      wireframe,
    });
  }
  if (role === "accent") {
    return new THREE.MeshStandardMaterial({
      color: livery.accentColor,
      metalness: 0.2,
      roughness: 0.6,
      wireframe,
    });
  }
  if (role === "tail") {
    return new THREE.MeshStandardMaterial({
      color: livery.tailColor || "#64748B",
      metalness: 0.2,
      roughness: 0.72,
      wireframe,
    });
  }
  return new THREE.MeshStandardMaterial({
    color: livery.primaryColor || "#64748B",
    metalness: 0.2,
    roughness: 0.75,
    wireframe,
  });
}

function classifyFighterNode(
  nodeName: string,
  matName: string
): "body" | "tail" | "engine" | "glass" | "dark" | "accent" {
  const n = nodeName.toLowerCase();
  const m = matName.toLowerCase();
  if (m.includes("glass") || n.includes("glass")) return "glass";
  if (
    n.includes("wheel") ||
    n.includes("hub") ||
    n.includes("cockpittub") ||
    n.includes("seat") ||
    n.includes("tire")
  ) {
    return "dark";
  }
  if (n.includes("engine") || n.includes("intake")) return "engine";
  if (n.includes("rudder") || n.includes("tail")) return "tail";
  if (n.includes("kanard") || n.includes("pylontip")) return "accent";
  return "body";
}

function RealGlbAircraft({
  meshUrl,
  shape,
  livery,
  wireframe,
  hasCustomModel,
}: {
  meshUrl: string;
  shape: AirframeShape;
  livery: LiveryOptionDto;
  wireframe: boolean;
  hasCustomModel: boolean;
}) {
  const { scene } = useGLTF(meshUrl);
  const [customTexEntry, setCustomTexEntry] = useState<{
    url: string;
    texture: THREE.Texture;
  } | null>(null);

  const customTexture =
    livery.customTextureUrl && customTexEntry?.url === livery.customTextureUrl
      ? customTexEntry.texture
      : null;

  // Automatically load drop-in PNG override (`public/textures/<modelSlug>-<liveryId>.png`) if present
  useEffect(() => {
    const texUrl = livery.customTextureUrl;
    if (!texUrl) return;

    let cancelled = false;
    const loader = new THREE.TextureLoader();
    loader.load(
      texUrl,
      (tex) => {
        if (cancelled) {
          tex.dispose();
          return;
        }
        tex.flipY = false;
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.anisotropy = 8;
        tex.needsUpdate = true;
        setCustomTexEntry({ url: texUrl, texture: tex });
      },
      undefined,
      () => {
        if (!cancelled) setCustomTexEntry(null);
      }
    );

    return () => {
      cancelled = true;
    };
  }, [livery.customTextureUrl]);

  const normalizedModel = useMemo(() => {
    const cloned = scene.clone(true);
    const atlasKind = detectCommercialAtlasKind(meshUrl);
    const brand = getAirlineBrandSpec(livery);

    const box = new THREE.Box3().setFromObject(cloned);
    const size = new THREE.Vector3();
    const center = new THREE.Vector3();
    box.getSize(size);
    box.getCenter(center);

    const maxDim = Math.max(size.x, size.y, size.z, 0.001);
    const scale = 8.4 / maxDim;

    // Cache one procedural atlas map per model render so all UV sub-meshes share it
    let sharedAtlasMaps: ReturnType<typeof buildLiveryTextureMaps> | null = null;
    if (!hasCustomModel && shape !== "fighter" && atlasKind && !customTexture) {
      let baseTex: THREE.Texture | null = null;
      cloned.traverse((obj) => {
        if (baseTex) return;
        const mesh = obj as THREE.Mesh;
        if (!mesh.isMesh) return;
        const mat = (
          Array.isArray(mesh.material) ? mesh.material[0] : mesh.material
        ) as THREE.MeshStandardMaterial | undefined;
        if (mat?.map?.image) {
          baseTex = mat.map;
        }
      });
      sharedAtlasMaps = buildLiveryTextureMaps(atlasKind, baseTex, livery);
    }

    cloned.traverse((obj) => {
      const mesh = obj as THREE.Mesh;
      if (!mesh.isMesh) return;
      mesh.castShadow = true;
      mesh.receiveShadow = true;

      // Drop-in custom airline GLB: preserve its baked PBR materials directly
      if (hasCustomModel) {
        if (wireframe && mesh.material instanceof THREE.MeshStandardMaterial) {
          const mat = mesh.material.clone();
          mat.wireframe = true;
          mesh.material = mat;
        }
        return;
      }

      const origMat = Array.isArray(mesh.material)
        ? mesh.material[0]
        : mesh.material;
      const matName = (origMat?.name ?? "").toLowerCase();
      const nodeName = mesh.name.toLowerCase();
      const hasUV = Boolean(mesh.geometry.getAttribute("uv"));

      // Fighter jet: matte tactical grey (never glossy plastic or maroon)
      if (shape === "fighter") {
        const role = classifyFighterNode(nodeName, matName);
        mesh.material = makeFighterMaterial(livery, wireframe, role);
        return;
      }

      // Commercial airliner non-painted hardware parts
      if (
        matName.includes("transparent") ||
        matName.includes("glass") ||
        nodeName.includes("canopy")
      ) {
        mesh.material = new THREE.MeshPhysicalMaterial({
          color: "#0F172A",
          metalness: 0.85,
          roughness: 0.1,
          clearcoat: 1.0,
          wireframe,
        });
        return;
      }
      if (matName.includes("chrome")) {
        mesh.material = new THREE.MeshStandardMaterial({
          color: "#E2E8F0",
          metalness: 0.88,
          roughness: 0.16,
          wireframe,
        });
        return;
      }
      if (
        matName.includes("rubber") ||
        matName.includes("flatblack") ||
        matName.includes("dark") ||
        matName.includes("nospec") ||
        nodeName.includes("wheel") ||
        nodeName.includes("fan") ||
        nodeName.includes("wiper")
      ) {
        mesh.material = new THREE.MeshStandardMaterial({
          color: nodeName.includes("fan") ? "#334155" : "#1E293B",
          metalness: nodeName.includes("fan") ? 0.65 : 0.18,
          roughness: nodeName.includes("fan") ? 0.38 : 0.72,
          wireframe,
        });
        return;
      }
      if (matName.includes("wire") || matName.includes("emit") || matName.includes("lettering")) {
        return;
      }

      // UV-mapped commercial airliner meshes (A320neo, A350, A380, B777 Paint / Paint_002)
      const activeTexture = customTexture ?? sharedAtlasMaps?.map ?? null;
      if (hasUV && activeTexture) {
        mesh.material = new THREE.MeshPhysicalMaterial({
          color: "#FFFFFF",
          map: activeTexture,
          roughnessMap: customTexture ? null : sharedAtlasMaps?.roughnessMap ?? null,
          roughness: customTexture ? 0.24 : 1.0,
          metalness: 0.08,
          clearcoat: 0.6,
          clearcoatRoughness: 0.14,
          wireframe,
        });
        return;
      }

      // Non-UV multi-mesh trim pieces on B777
      if (nodeName.includes("engine") || nodeName.includes("reverser")) {
        mesh.material = new THREE.MeshPhysicalMaterial({
          color: brand.engineColor,
          roughness: 0.24,
          metalness: 0.12,
          clearcoat: 0.55,
          clearcoatRoughness: 0.16,
          wireframe,
        });
        return;
      }
      if (
        nodeName.includes("wing") ||
        nodeName.includes("stab") ||
        nodeName.includes("flap") ||
        nodeName.includes("elevator") ||
        nodeName.includes("wheater") ||
        matName.includes("paint_001")
      ) {
        mesh.material = new THREE.MeshStandardMaterial({
          color: "#CBD5E1",
          roughness: 0.35,
          metalness: 0.15,
          wireframe,
        });
        return;
      }

      // Default base fuselage / doors / antenna fairings: glossy aircraft white
      mesh.material = new THREE.MeshPhysicalMaterial({
        color: "#F8FAFC",
        roughness: 0.22,
        metalness: 0.08,
        clearcoat: 0.6,
        clearcoatRoughness: 0.14,
        wireframe,
      });
    });

    cloned.scale.setScalar(scale);
    cloned.position.set(
      -center.x * scale,
      -box.min.y * scale + 0.25,
      -center.z * scale
    );

    return cloned;
  }, [scene, meshUrl, shape, livery, wireframe, hasCustomModel, customTexture]);

  return <primitive object={normalizedModel} />;
}

interface Aircraft3DCanvasProps {
  meshUrl: string;
  shape: AirframeShape;
  livery: LiveryOptionDto;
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
  const effectiveMeshUrl = livery.customModelUrl ?? meshUrl;
  const hasCustomModel = Boolean(livery.customModelUrl);

  useEffect(() => {
    for (const url of preloadUrls) {
      if (url) useGLTF.preload(url);
    }
  }, [preloadUrls]);

  const [webglSupported] = useState(() => {
    if (typeof document === "undefined") return true;
    try {
      const canvas = document.createElement("canvas");
      return !!(canvas.getContext("webgl2") || canvas.getContext("webgl"));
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
        gl={{
          antialias: true,
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: studioBoost ? 1.18 : 1.06,
        }}
        camera={{ position: CAMERA_POSITIONS.hero, fov: 38.5 }}
      >
        <CameraRig preset={preset} />

        {/* Studio IBL Environment — crisp white reflections & vibrant paint without external HDR CDN */}
        <Environment resolution={256} frames={1}>
          <Lightformer
            form="rect"
            intensity={studioBoost ? 3.2 : 2.4}
            position={[0, 10, 0]}
            rotation={[Math.PI / 2, 0, 0]}
            scale={[20, 20, 1]}
            color="#FFFFFF"
          />
          <Lightformer
            form="rect"
            intensity={2.2}
            position={[10, 4, 8]}
            rotation={[0, Math.PI / 4, 0]}
            scale={[14, 6, 1]}
            color="#FFFDF7"
          />
          <Lightformer
            form="rect"
            intensity={1.6}
            position={[-10, 3, -6]}
            rotation={[0, -Math.PI / 3, 0]}
            scale={[14, 6, 1]}
            color="#E0F2FE"
          />
          <Lightformer
            form="rect"
            intensity={1.4}
            position={[0, 4, -12]}
            scale={[18, 5, 1]}
            color="#F8FAFC"
          />
          <Lightformer
            form="ring"
            intensity={1.1}
            position={[0, -6, 0]}
            rotation={[-Math.PI / 2, 0, 0]}
            scale={[24, 24, 1]}
            color="#E2E8F0"
          />
        </Environment>

        {/* Bright key / fill / rim studio lights */}
        <ambientLight intensity={studioBoost ? 1.05 : 0.78} color="#FFFFFF" />
        <hemisphereLight
          intensity={studioBoost ? 1.1 : 0.85}
          color="#FFFFFF"
          groundColor="#E2E8F0"
        />
        <directionalLight
          position={[8, 12, 9]}
          intensity={studioBoost ? 2.4 : 1.9}
          color="#FFFFFF"
          castShadow
          shadow-mapSize-width={1024}
          shadow-mapSize-height={1024}
        />
        <directionalLight
          position={[-9, 6, 7]}
          intensity={studioBoost ? 1.25 : 0.95}
          color="#F0F9FF"
        />
        <directionalLight
          position={[-4, 5, -10]}
          intensity={studioBoost ? 1.15 : 0.85}
          color="#FFFFFF"
        />

        <Suspense fallback={null}>
          <RealGlbAircraft
            meshUrl={effectiveMeshUrl}
            shape={shape}
            livery={livery}
            wireframe={wireframe}
            hasCustomModel={hasCustomModel}
          />
        </Suspense>

        <ContactShadows
          position={[0, 0, 0]}
          opacity={0.28}
          scale={16}
          blur={2.6}
          far={4}
        />
        <OrbitControls
          enablePan={false}
          minDistance={4.2}
          maxDistance={18}
          maxPolarAngle={Math.PI / 2 - 0.04}
        />
      </Canvas>
    </div>
  );
}
