"use client";

import { Suspense, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Line, OrbitControls, useGLTF, useTexture } from "@react-three/drei";
import * as THREE from "three";

const GLOBE_RADIUS = 1.88;
const AIRLINER_GLB_URL = "/models/a320neo.glb";

interface OrbitConfig {
  id: string;
  radius: number;
  tiltX: number;
  tiltZ: number;
  speed: number;
  phase: number;
  bankRad: number;
  direction: 1 | -1;
}

const ORBITS: OrbitConfig[] = [
  { id: "o1", radius: 2.15, tiltX: 0.44, tiltZ: 0.22, speed: 0.24, phase: 0.3, bankRad: 0.14, direction: 1 },
  { id: "o2", radius: 2.21, tiltX: -0.58, tiltZ: 0.52, speed: 0.21, phase: 2.1, bankRad: -0.12, direction: 1 },
  { id: "o3", radius: 2.17, tiltX: 0.96, tiltZ: -0.34, speed: 0.27, phase: 3.6, bankRad: 0.11, direction: -1 },
  { id: "o4", radius: 2.24, tiltX: -0.25, tiltZ: -0.78, speed: 0.19, phase: 4.9, bankRad: -0.13, direction: 1 },
  { id: "o5", radius: 2.19, tiltX: 0.28, tiltZ: 1.02, speed: 0.23, phase: 1.2, bankRad: 0.12, direction: -1 },
];

function subscribeTheme(callback: () => void) {
  window.addEventListener("tailcheck-theme-change", callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener("tailcheck-theme-change", callback);
    window.removeEventListener("storage", callback);
  };
}

function getThemeSnapshot(): boolean {
  return document.documentElement.classList.contains("dark");
}

function getServerThemeSnapshot(): boolean {
  return false;
}

/**
 * Converts a specular map (white oceans, dark land) into a PBR roughness map
 * so oceans catch subtle sunlight while landmasses stay matte and crisp.
 */
function buildRoughnessMapFromSpecular(
  specularTex: THREE.Texture
): THREE.CanvasTexture | null {
  const img = specularTex.image as HTMLImageElement | ImageBitmap | undefined;
  if (!img || typeof document === "undefined") return null;

  const w = 512;
  const h = 256;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  ctx.drawImage(img as CanvasImageSource, 0, 0, w, h);
  const imageData = ctx.getImageData(0, 0, w, h);
  const data = imageData.data;
  for (let i = 0; i < data.length; i += 4) {
    // High specular (ocean ~255) -> low roughness (~0.32 -> 82)
    // Low specular (land ~0)    -> high roughness (~0.90 -> 230)
    const spec = data[i] / 255;
    const rough = Math.round((0.9 - spec * 0.56) * 255);
    data[i] = rough;
    data[i + 1] = rough;
    data[i + 2] = rough;
    data[i + 3] = 255;
  }
  ctx.putImageData(imageData, 0, 0);

  const roughTex = new THREE.CanvasTexture(canvas);
  roughTex.needsUpdate = true;
  return roughTex;
}

function ThinAtmosphere({ isDark }: { isDark: boolean }) {
  const rimMat = useMemo(() => {
    return new THREE.ShaderMaterial({
      uniforms: {
        uColor: { value: new THREE.Color(isDark ? "#60A5FA" : "#93C5FD") },
        uOpacity: { value: isDark ? 0.34 : 0.24 },
      },
      vertexShader: `
        varying vec3 vNormal;
        varying vec3 vViewDir;
        void main() {
          vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
          vNormal = normalize(normalMatrix * normal);
          vViewDir = normalize(-mvPos.xyz);
          gl_Position = projectionMatrix * mvPos;
        }
      `,
      fragmentShader: `
        uniform vec3 uColor;
        uniform float uOpacity;
        varying vec3 vNormal;
        varying vec3 vViewDir;
        void main() {
          float rim = pow(1.0 - max(dot(vNormal, vViewDir), 0.0), 4.0);
          gl_FragColor = vec4(uColor, clamp(rim * uOpacity, 0.0, 0.4));
        }
      `,
      transparent: true,
      depthWrite: false,
      blending: isDark ? THREE.AdditiveBlending : THREE.NormalBlending,
    });
  }, [isDark]);

  return (
    <mesh>
      <sphereGeometry args={[GLOBE_RADIUS * 1.018, 64, 64]} />
      <primitive object={rimMat} attach="material" />
    </mesh>
  );
}

function MiniatureAirliner({ scene }: { scene: THREE.Group }) {
  const cloned = useMemo(() => {
    const copy = scene.clone(true);
    const box = new THREE.Box3().setFromObject(copy);
    const size = new THREE.Vector3();
    const center = new THREE.Vector3();
    box.getSize(size);
    box.getCenter(center);

    const maxDim = Math.max(size.x, size.y, size.z, 0.001);
    const scale = 0.26 / maxDim;

    copy.traverse((obj) => {
      const mesh = obj as THREE.Mesh;
      if (!mesh.isMesh) return;
      mesh.castShadow = false;
      mesh.receiveShadow = false;

      // Crisp glossy white airliner body with subtle slate/navy tail highlight
      const mat = new THREE.MeshStandardMaterial({
        color: "#F8FAFC",
        roughness: 0.28,
        metalness: 0.12,
      });
      mat.onBeforeCompile = (shader) => {
        shader.uniforms.uTailColor = { value: new THREE.Color("#1D4ED8") };
        shader.vertexShader = shader.vertexShader
          .replace("#include <common>", "#include <common>\nvarying vec3 vObjPos;")
          .replace(
            "#include <begin_vertex>",
            "#include <begin_vertex>\nvObjPos = position;"
          );
        shader.fragmentShader = shader.fragmentShader
          .replace(
            "#include <common>",
            "#include <common>\nvarying vec3 vObjPos;\nuniform vec3 uTailColor;"
          )
          .replace(
            "#include <color_fragment>",
            `#include <color_fragment>
            float tailBand = step(${(size.y * -0.45).toFixed(2)}, -vObjPos.y) * step(${(size.z * 0.05).toFixed(2)}, -vObjPos.z);
            diffuseColor.rgb = mix(diffuseColor.rgb, uTailColor, tailBand * 0.72);`
          );
      };
      mesh.material = mat;
    });

    copy.scale.setScalar(scale);
    copy.position.set(-center.x * scale, -center.y * scale, -center.z * scale);
    return copy;
  }, [scene]);

  return <primitive object={cloned} />;
}

function OrbitingAirliner({
  config,
  airlinerScene,
  isDark,
}: {
  config: OrbitConfig;
  airlinerScene: THREE.Group;
  isDark: boolean;
}) {
  const planeRef = useRef<THREE.Group>(null);
  const basisMat = useMemo(() => new THREE.Matrix4(), []);
  const posVec = useMemo(() => new THREE.Vector3(), []);
  const fwdVec = useMemo(() => new THREE.Vector3(), []);
  const upVec = useMemo(() => new THREE.Vector3(), []);
  const leftVec = useMemo(() => new THREE.Vector3(), []);
  const bankQuat = useMemo(() => new THREE.Quaternion(), []);
  const noseAxis = useMemo(() => new THREE.Vector3(1, 0, 0), []);

  const arcPoints = useMemo(() => {
    const pts: Array<[number, number, number]> = [];
    const segs = 96;
    for (let i = 0; i <= segs; i++) {
      const theta = (i / segs) * Math.PI * 2;
      pts.push([
        Math.cos(theta) * config.radius,
        0,
        Math.sin(theta) * config.radius,
      ]);
    }
    return pts;
  }, [config.radius]);

  useFrame(({ clock }) => {
    if (!planeRef.current) return;
    const t =
      clock.getElapsedTime() * config.speed * config.direction + config.phase;
    const r = config.radius;

    // Position on local XZ great circle
    posVec.set(Math.cos(t) * r, 0, Math.sin(t) * r);
    // Tangent velocity vector (nose of a320neo.glb points along +X)
    fwdVec
      .set(-Math.sin(t) * config.direction, 0, Math.cos(t) * config.direction)
      .normalize();
    // Surface normal points radially outward (+Y of a320neo.glb)
    upVec.copy(posVec).normalize();
    // Right-handed left wing axis (+Z of a320neo.glb)
    leftVec.crossVectors(fwdVec, upVec).normalize();

    basisMat.makeBasis(fwdVec, upVec, leftVec);
    planeRef.current.position.copy(posVec);
    planeRef.current.quaternion.setFromRotationMatrix(basisMat);

    // Subtle realistic wing-up banking angle around the nose axis (+X)
    bankQuat.setFromAxisAngle(noseAxis, config.bankRad);
    planeRef.current.quaternion.multiply(bankQuat);
  });

  return (
    <group rotation={[config.tiltX, 0, config.tiltZ]}>
      <Line
        points={arcPoints}
        color={isDark ? "#94A3B8" : "#64748B"}
        lineWidth={0.85}
        transparent
        opacity={isDark ? 0.25 : 0.2}
      />
      <group ref={planeRef}>
        <MiniatureAirliner scene={airlinerScene} />
      </group>
    </group>
  );
}

function EarthScene({ isDark }: { isDark: boolean }) {
  const earthRef = useRef<THREE.Mesh>(null);
  const cloudsRef = useRef<THREE.Mesh>(null);
  const orbitsRef = useRef<THREE.Group>(null);

  const [colorMap, normalMap, specularMap, cloudsMap] = useTexture([
    "/textures/earth/earth_atmos_2048.jpg",
    "/textures/earth/earth_normal_2048.jpg",
    "/textures/earth/earth_specular_2048.jpg",
    "/textures/earth/earth_clouds_1024.png",
  ]);

  const { scene: airlinerScene } = useGLTF(AIRLINER_GLB_URL);

  const colorTexture = useMemo(() => {
    const tex = colorMap.clone();
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    tex.needsUpdate = true;
    return tex;
  }, [colorMap]);

  const roughnessMap = useMemo(
    () => buildRoughnessMapFromSpecular(specularMap),
    [specularMap]
  );

  useFrame((_, delta) => {
    if (earthRef.current) {
      earthRef.current.rotation.y += delta * 0.08;
    }
    if (cloudsRef.current) {
      cloudsRef.current.rotation.y += delta * 0.11;
    }
    if (orbitsRef.current) {
      orbitsRef.current.rotation.y += delta * 0.04;
    }
  });

  return (
    <>
      {/* Realistic directional sunlight + soft ambient fill */}
      <ambientLight intensity={isDark ? 0.65 : 0.95} color="#FFFFFF" />
      <directionalLight
        position={[6, 3.5, 6]}
        intensity={isDark ? 2.4 : 2.1}
        color="#FFFDF8"
      />
      <directionalLight
        position={[-6, -2, -4]}
        intensity={isDark ? 0.45 : 0.55}
        color="#CBD5E1"
      />

      {/* High-segment satellite Earth */}
      <mesh ref={earthRef} rotation={[0.18, -1.2, 0]}>
        <sphereGeometry args={[GLOBE_RADIUS, 64, 64]} />
        <meshStandardMaterial
          map={colorTexture}
          normalMap={normalMap}
          normalScale={new THREE.Vector2(0.85, 0.85)}
          roughnessMap={roughnessMap ?? undefined}
          roughness={roughnessMap ? 1.0 : 0.7}
          metalness={0.04}
        />
      </mesh>

      {/* Subtle translucent cloud layer rotating slightly faster than Earth */}
      <mesh ref={cloudsRef} rotation={[0.18, -1.2, 0]}>
        <sphereGeometry args={[GLOBE_RADIUS * 1.011, 64, 64]} />
        <meshStandardMaterial
          map={cloudsMap}
          transparent
          opacity={isDark ? 0.34 : 0.42}
          depthWrite={false}
          roughness={0.9}
        />
      </mesh>

      <ThinAtmosphere isDark={isDark} />

      {/* Real miniature glTF airliners along faint great-circle arcs */}
      <group ref={orbitsRef}>
        {ORBITS.map((cfg) => (
          <OrbitingAirliner
            key={cfg.id}
            config={cfg}
            airlinerScene={airlinerScene as THREE.Group}
            isDark={isDark}
          />
        ))}
      </group>

      {/* Gentle drag-to-rotate; enableZoom=false lets vertical wheel scroll past hero effortlessly */}
      <OrbitControls
        enableZoom={false}
        enablePan={false}
        enableDamping
        dampingFactor={0.06}
        rotateSpeed={0.5}
      />
    </>
  );
}

useGLTF.preload(AIRLINER_GLB_URL);

function GlobeFallback({ isDark }: { isDark: boolean }) {
  return (
    <div
      data-testid="globe-hero-fallback"
      className="w-full h-full flex items-center justify-center"
    >
      <div
        className={`w-64 h-64 sm:w-80 sm:h-80 rounded-full border ${
          isDark
            ? "border-white/10 bg-[#131820]"
            : "border-[#E2E8F0] bg-[#E2E8F0]/50"
        }`}
      />
    </div>
  );
}

export function RotatingGlobeHero() {
  const isDark = useSyncExternalStore(
    subscribeTheme,
    getThemeSnapshot,
    getServerThemeSnapshot
  );

  const [webglSupported] = useState(() => {
    if (typeof document === "undefined") return true;
    try {
      const c = document.createElement("canvas");
      return !!(c.getContext("webgl2") || c.getContext("webgl"));
    } catch {
      return false;
    }
  });

  if (!webglSupported) {
    return <GlobeFallback isDark={isDark} />;
  }

  return (
    <div
      data-testid="rotating-globe-hero"
      className="w-full h-full relative cursor-grab active:cursor-grabbing"
      style={{ touchAction: "pan-y" }}
    >
      <Canvas
        dpr={[1, 2]}
        camera={{ position: [0, 1.15, 5.75], fov: 40 }}
        gl={{
          antialias: true,
          alpha: true,
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.05,
        }}
        style={{
          width: "100%",
          height: "100%",
          touchAction: "pan-y",
        }}
      >
        <Suspense fallback={null}>
          <EarthScene isDark={isDark} />
        </Suspense>
      </Canvas>
    </div>
  );
}
