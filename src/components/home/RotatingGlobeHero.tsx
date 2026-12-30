"use client";

import { useMemo, useRef, useState, useSyncExternalStore } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Line } from "@react-three/drei";
import * as THREE from "three";

const GLOBE_RADIUS = 1.9;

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
  { id: "o1", radius: 2.18, tiltX: 0.42, tiltZ: 0.25, speed: 0.34, phase: 0.2, bankRad: 0.14, direction: 1 },
  { id: "o2", radius: 2.24, tiltX: -0.62, tiltZ: 0.55, speed: 0.28, phase: 1.7, bankRad: -0.12, direction: 1 },
  { id: "o3", radius: 2.16, tiltX: 0.98, tiltZ: -0.35, speed: 0.39, phase: 3.1, bankRad: 0.1, direction: -1 },
  { id: "o4", radius: 2.28, tiltX: -0.28, tiltZ: -0.82, speed: 0.25, phase: 4.4, bankRad: -0.14, direction: 1 },
  { id: "o5", radius: 2.21, tiltX: 0.18, tiltZ: 1.05, speed: 0.32, phase: 5.2, bankRad: 0.12, direction: -1 },
  { id: "o6", radius: 2.31, tiltX: -0.88, tiltZ: -0.22, speed: 0.29, phase: 2.4, bankRad: 0.08, direction: 1 },
  { id: "o7", radius: 2.19, tiltX: 0.68, tiltZ: 0.72, speed: 0.36, phase: 0.9, bankRad: -0.1, direction: -1 },
];

// Simplified world continent polygons in [lon, lat] degrees
const CONTINENTS: Array<Array<[number, number]>> = [
  // North America
  [[-168,66],[-158,70],[-140,70],[-124,71],[-108,72],[-95,70],[-82,68],[-78,62],[-65,58],[-55,50],[-66,44],[-75,38],[-81,31],[-81,25],[-84,29],[-91,29],[-97,26],[-96,19],[-88,18],[-84,11],[-79,9],[-85,11],[-94,16],[-105,21],[-111,29],[-117,33],[-124,40],[-125,49],[-135,57],[-148,61],[-162,56]],
  // Greenland
  [[-52,61],[-44,60],[-24,69],[-19,77],[-28,82],[-52,82],[-66,76],[-58,68]],
  // South America
  [[-79,9],[-73,11],[-62,10],[-50,2],[-35,-6],[-38,-14],[-42,-23],[-50,-30],[-57,-38],[-65,-46],[-69,-55],[-74,-49],[-73,-36],[-71,-20],[-81,-5],[-79,2]],
  // Europe
  [[-9,37],[-9,43],[-3,47],[2,51],[7,54],[10,59],[5,62],[15,69],[28,70],[38,67],[48,64],[56,60],[54,50],[43,46],[34,46],[27,42],[24,38],[16,40],[12,44],[5,43],[-5,36]],
  // UK & Ireland
  [[-6,50],[-1,51],[1,53],[-2,58],[-6,58],[-5,53]],
  // Africa
  [[-17,15],[-13,28],[-6,35],[4,37],[11,37],[12,33],[22,32],[32,31],[37,22],[43,12],[51,11],[45,2],[40,-10],[35,-24],[28,-33],[18,-34],[14,-24],[12,-12],[9,3],[2,5],[-8,5],[-14,9]],
  // Madagascar
  [[44,-25],[47,-25],[50,-14],[47,-13],[44,-20]],
  // Asia + India + Middle East + SE Asia
  [[27,41],[36,37],[36,32],[42,20],[52,16],[59,22],[52,29],[60,26],[67,25],[72,21],[77,8],[80,14],[88,22],[92,22],[98,16],[102,4],[104,1],[106,10],[109,15],[110,21],[120,24],[122,31],[124,38],[129,36],[131,42],[136,45],[141,53],[155,58],[162,65],[175,66],[168,70],[140,72],[112,75],[85,73],[64,71],[54,66],[48,60],[44,48],[35,44]],
  // Japan
  [[130,32],[134,34],[140,36],[142,40],[145,44],[141,44],[137,37],[132,33]],
  // Indonesia / Philippines stylized
  [[96,5],[105,-5],[114,-7],[118,-3],[110,1],[102,2]],
  // Australia
  [[114,-22],[122,-17],[132,-12],[139,-14],[142,-11],[149,-20],[153,-28],[149,-37],[140,-38],[132,-32],[123,-34],[115,-34],[113,-27]],
  // New Zealand
  [[167,-46],[174,-41],[178,-37],[175,-36],[170,-42]],
  // Antarctica subtle polar rim
  [[-180,-73],[-140,-75],[-95,-72],[-50,-67],[-10,-72],[40,-69],[95,-67],[145,-68],[180,-73],[180,-90],[-180,-90]],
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

function createEarthTexture(isDark: boolean): THREE.CanvasTexture {
  const W = 2048;
  const H = 1024;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");

  if (ctx) {
    // Ocean gradient
    const grad = ctx.createLinearGradient(0, 0, 0, H);
    if (isDark) {
      grad.addColorStop(0, "#132E52");
      grad.addColorStop(0.5, "#0E2340");
      grad.addColorStop(1, "#132E52");
    } else {
      grad.addColorStop(0, "#BFDBFE");
      grad.addColorStop(0.5, "#DBEAFE");
      grad.addColorStop(1, "#BFDBFE");
    }
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    // Subtle lat/lon aviation graticule
    ctx.strokeStyle = isDark ? "rgba(56, 189, 248, 0.22)" : "rgba(29, 78, 216, 0.14)";
    ctx.lineWidth = 1.6;
    for (let lon = -180; lon <= 180; lon += 15) {
      const x = ((lon + 180) / 360) * W;
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, H);
      ctx.stroke();
    }
    for (let lat = -75; lat <= 75; lat += 15) {
      const y = ((90 - lat) / 180) * H;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(W, y);
      ctx.stroke();
    }

    // Stylized continents
    ctx.fillStyle = isDark ? "#2563EB" : "#1D4ED8";
    ctx.strokeStyle = isDark ? "rgba(125, 211, 252, 0.7)" : "rgba(147, 197, 253, 0.6)";
    ctx.lineWidth = 2;

    for (const poly of CONTINENTS) {
      ctx.beginPath();
      poly.forEach(([lon, lat], idx) => {
        const x = ((lon + 180) / 360) * W;
        const y = ((90 - lat) / 180) * H;
        if (idx === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    // Subtle aviation hub beacon dots (LHR, JFK, DXB, DEL, SIN, HND, SYD, GRU)
    const hubs: Array<[number, number]> = [
      [-0.45, 51.47],
      [-73.78, 40.64],
      [55.36, 25.25],
      [77.1, 28.56],
      [103.99, 1.36],
      [139.78, 35.55],
      [151.18, -33.95],
      [-46.47, -23.43],
    ];
    for (const [lon, lat] of hubs) {
      const x = ((lon + 180) / 360) * W;
      const y = ((90 - lat) / 180) * H;
      ctx.fillStyle = isDark ? "rgba(52, 211, 153, 0.35)" : "rgba(16, 185, 129, 0.35)";
      ctx.beginPath();
      ctx.arc(x, y, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = isDark ? "#6EE7B7" : "#10B981";
      ctx.beginPath();
      ctx.arc(x, y, 4.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  texture.needsUpdate = true;
  return texture;
}

function AtmosphereHalo({ isDark }: { isDark: boolean }) {
  const outerGlowMat = useMemo(() => {
    return new THREE.ShaderMaterial({
      uniforms: {
        uColor: { value: new THREE.Color(isDark ? "#38BDF8" : "#3B82F6") },
        uIntensity: { value: isDark ? 0.55 : 0.35 },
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
        uniform float uIntensity;
        varying vec3 vNormal;
        varying vec3 vViewDir;
        void main() {
          float facing = max(dot(-vNormal, vViewDir), 0.0);
          float glow = pow(facing, 4.2) * uIntensity;
          gl_FragColor = vec4(uColor, clamp(glow, 0.0, 0.65));
        }
      `,
      side: THREE.BackSide,
      blending: isDark ? THREE.AdditiveBlending : THREE.NormalBlending,
      transparent: true,
      depthWrite: false,
    });
  }, [isDark]);

  const innerRimMat = useMemo(() => {
    return new THREE.ShaderMaterial({
      uniforms: {
        uColor: { value: new THREE.Color(isDark ? "#7DD3FC" : "#60A5FA") },
        uIntensity: { value: isDark ? 0.48 : 0.3 },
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
        uniform float uIntensity;
        varying vec3 vNormal;
        varying vec3 vViewDir;
        void main() {
          float fresnel = pow(1.0 - max(dot(vNormal, vViewDir), 0.0), 3.2);
          gl_FragColor = vec4(uColor, clamp(fresnel * uIntensity, 0.0, 0.65));
        }
      `,
      transparent: true,
      depthWrite: false,
    });
  }, [isDark]);

  return (
    <>
      <mesh>
        <sphereGeometry args={[GLOBE_RADIUS * 1.18, 48, 48]} />
        <primitive object={outerGlowMat} attach="material" />
      </mesh>
      <mesh>
        <sphereGeometry args={[GLOBE_RADIUS * 1.006, 48, 48]} />
        <primitive object={innerRimMat} attach="material" />
      </mesh>
    </>
  );
}

function MiniJet({ color, beaconColor }: { color: string; beaconColor: string }) {
  return (
    <group scale={0.105}>
      {/* Fuselage along +Z (nose at +Z) */}
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <capsuleGeometry args={[0.24, 1.5, 6, 12]} />
        <meshStandardMaterial color={color} roughness={0.3} metalness={0.2} />
      </mesh>
      {/* Swept main wings */}
      <mesh position={[0, -0.02, 0.02]}>
        <boxGeometry args={[2.5, 0.06, 0.55]} />
        <meshStandardMaterial color={color} roughness={0.35} metalness={0.25} />
      </mesh>
      {/* Horizontal stabilizers */}
      <mesh position={[0, 0.05, -0.82]}>
        <boxGeometry args={[1.05, 0.05, 0.28]} />
        <meshStandardMaterial color={color} roughness={0.35} metalness={0.25} />
      </mesh>
      {/* Vertical tail fin */}
      <mesh position={[0, 0.34, -0.78]} rotation={[-0.35, 0, 0]}>
        <boxGeometry args={[0.07, 0.62, 0.42]} />
        <meshStandardMaterial color={beaconColor} roughness={0.35} metalness={0.2} />
      </mesh>
      {/* Tiny navigation beacon glow */}
      <mesh position={[0, 0.62, -0.9]}>
        <sphereGeometry args={[0.09, 8, 8]} />
        <meshBasicMaterial color={beaconColor} />
      </mesh>
    </group>
  );
}

function OrbitingAircraft({
  config,
  isDark,
}: {
  config: OrbitConfig;
  isDark: boolean;
}) {
  const planeRef = useRef<THREE.Group>(null);
  const basisMat = useMemo(() => new THREE.Matrix4(), []);
  const posVec = useMemo(() => new THREE.Vector3(), []);
  const fwdVec = useMemo(() => new THREE.Vector3(), []);
  const upVec = useMemo(() => new THREE.Vector3(), []);
  const rightVec = useMemo(() => new THREE.Vector3(), []);
  const bankQuat = useMemo(() => new THREE.Quaternion(), []);
  const zAxis = useMemo(() => new THREE.Vector3(0, 0, 1), []);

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
    const t = clock.getElapsedTime() * config.speed * config.direction + config.phase;
    const r = config.radius;

    // Position in local orbital plane (XZ circle)
    posVec.set(Math.cos(t) * r, 0, Math.sin(t) * r);
    // Exact forward tangent along motion (+Z of jet points along fwdVec)
    fwdVec
      .set(-Math.sin(t) * config.direction, 0, Math.cos(t) * config.direction)
      .normalize();
    upVec.copy(posVec).normalize();
    rightVec.crossVectors(upVec, fwdVec).normalize();

    basisMat.makeBasis(rightVec, upVec, fwdVec);
    planeRef.current.position.copy(posVec);
    planeRef.current.quaternion.setFromRotationMatrix(basisMat);

    // Subtle realistic bank into flight arc
    bankQuat.setFromAxisAngle(zAxis, config.bankRad);
    planeRef.current.quaternion.multiply(bankQuat);
  });

  return (
    <group rotation={[config.tiltX, 0, config.tiltZ]}>
      <Line
        points={arcPoints}
        color={isDark ? "#38BDF8" : "#1D4ED8"}
        lineWidth={1}
        transparent
        opacity={isDark ? 0.34 : 0.24}
        dashed
        dashSize={0.14}
        gapSize={0.12}
      />
      <group ref={planeRef}>
        <MiniJet
          color={isDark ? "#F1F5F9" : "#FFFFFF"}
          beaconColor={isDark ? "#34D399" : "#1D4ED8"}
        />
      </group>
    </group>
  );
}

function GlobeScene({ isDark }: { isDark: boolean }) {
  const globeRef = useRef<THREE.Group>(null);
  const earthTex = useMemo(() => createEarthTexture(isDark), [isDark]);

  useFrame((_, delta) => {
    if (globeRef.current) {
      globeRef.current.rotation.y += delta * 0.14;
    }
  });

  return (
    <>
      <ambientLight intensity={isDark ? 1.25 : 1.35} />
      <directionalLight
        position={[6, 5, 6]}
        intensity={isDark ? 1.7 : 1.45}
        color="#FFFFFF"
      />
      <directionalLight
        position={[-6, -2, 3]}
        intensity={isDark ? 0.85 : 0.65}
        color={isDark ? "#7DD3FC" : "#DBEAFE"}
      />

      <group ref={globeRef}>
        <mesh>
          <sphereGeometry args={[GLOBE_RADIUS, 64, 64]} />
          <meshStandardMaterial
            map={earthTex}
            emissive={isDark ? "#0C213E" : "#EFF6FF"}
            emissiveIntensity={isDark ? 0.55 : 0.32}
            roughness={isDark ? 0.52 : 0.6}
            metalness={isDark ? 0.14 : 0.05}
          />
        </mesh>

        {/* Orbiting aircraft along great-circle arcs */}
        {ORBITS.map((cfg) => (
          <OrbitingAircraft key={cfg.id} config={cfg} isDark={isDark} />
        ))}
      </group>

      <AtmosphereHalo isDark={isDark} />
    </>
  );
}

function GlobeFallback({ isDark }: { isDark: boolean }) {
  return (
    <div
      data-testid="globe-hero-fallback"
      className="w-full h-full flex items-center justify-center"
    >
      <svg
        viewBox="0 0 320 320"
        className="w-64 h-64 sm:w-80 sm:h-80"
        aria-hidden="true"
      >
        <defs>
          <radialGradient id="globeGrad" cx="35%" cy="35%" r="65%">
            <stop offset="0%" stopColor={isDark ? "#1E3A8A" : "#DBEAFE"} />
            <stop offset="100%" stopColor={isDark ? "#0B1120" : "#1E3A8A"} />
          </radialGradient>
        </defs>
        <circle cx="160" cy="160" r="112" fill="url(#globeGrad)" opacity="0.9" />
        <ellipse
          cx="160"
          cy="160"
          rx="145"
          ry="52"
          fill="none"
          stroke={isDark ? "#38BDF8" : "#1D4ED8"}
          strokeDasharray="6 6"
          strokeOpacity="0.45"
          transform="rotate(-22 160 160)"
        />
        <ellipse
          cx="160"
          cy="160"
          rx="142"
          ry="46"
          fill="none"
          stroke={isDark ? "#34D399" : "#2563EB"}
          strokeDasharray="5 6"
          strokeOpacity="0.4"
          transform="rotate(30 160 160)"
        />
      </svg>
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
      className="w-full h-full relative"
      style={{ pointerEvents: "none", touchAction: "pan-y" }}
    >
      <Canvas
        dpr={[1, 2]}
        camera={{ position: [0, 1.35, 6.1], fov: 40 }}
        gl={{ antialias: true, alpha: true }}
        style={{
          width: "100%",
          height: "100%",
          pointerEvents: "none",
          touchAction: "pan-y",
        }}
      >
        <GlobeScene isDark={isDark} />
      </Canvas>
    </div>
  );
}
