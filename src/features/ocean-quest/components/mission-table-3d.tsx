"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState, type RefObject } from "react";
import {
  AdditiveBlending,
  CanvasTexture,
  DoubleSide,
  ExtrudeGeometry,
  type Group,
  type InstancedMesh,
  type Mesh,
  type MeshStandardMaterial,
  Object3D,
  type Points,
  Shape,
  SRGBColorSpace,
  Vector3,
} from "three";
import { getGsap } from "@/lib/motion/gsap";

export const SEGMENT_COLORS = ["#2BB5A7", "#1B4D72", "#CE8A2E", "#087E95", "#B5543F"];
const SEG = (Math.PI * 2) / 5;
const HUB = new Vector3(0, 0.42, 0);

type SpinState = { angle: number; zoom: number; energy: number };

function sectorGeometry(index: number) {
  const inner = 0.95;
  const outer = 2.75;
  const a0 = index * SEG + 0.025;
  const a1 = (index + 1) * SEG - 0.025;
  const shape = new Shape();
  shape.absarc(0, 0, outer, a0, a1, false);
  shape.lineTo(inner * Math.cos(a1), inner * Math.sin(a1));
  shape.absarc(0, 0, inner, a1, a0, true);
  shape.closePath();
  return new ExtrudeGeometry(shape, { depth: 0.22, bevelEnabled: true, bevelSize: 0.04, bevelThickness: 0.04, bevelSegments: 2, curveSegments: 24 });
}

function labelTexture(text: string) {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 128;
  const ctx = canvas.getContext("2d")!;
  // next/font exposes the generated family name through its CSS variable.
  const family = getComputedStyle(document.documentElement).getPropertyValue("--font-archivo").trim() || "'Arial', sans-serif";
  const label = text.toUpperCase();
  ctx.font = `800 80px ${family}`;
  const size = Math.min(80, (80 * 470) / ctx.measureText(label).width);
  ctx.font = `800 ${size}px ${family}`;
  ctx.fillStyle = "#ffffff";
  ctx.shadowColor = "rgba(5,48,61,0.6)";
  ctx.shadowBlur = 10;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(label, 256, 68);
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

/** Vertical fade for the light beam (bright at the orb, gone at the surface). */
function beamTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 4;
  canvas.height = 256;
  const ctx = canvas.getContext("2d")!;
  const g = ctx.createLinearGradient(0, 0, 0, 256);
  g.addColorStop(0, "rgba(223,234,241,0)");
  g.addColorStop(0.6, "rgba(191,233,241,0.14)");
  g.addColorStop(1, "rgba(191,233,241,0.55)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 4, 256);
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  return texture;
}

function Bulbs({ count = 36 }: { count?: number }) {
  const mesh = useRef<InstancedMesh>(null);
  const dummy = useMemo(() => new Object3D(), []);
  useEffect(() => {
    const m = mesh.current;
    if (!m) return;
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2;
      dummy.position.set(Math.cos(a) * 3.18, 0.3, Math.sin(a) * 3.18);
      dummy.updateMatrix();
      m.setMatrixAt(i, dummy.matrix);
    }
    m.instanceMatrix.needsUpdate = true;
  }, [count, dummy]);
  useFrame(({ clock }) => {
    if (mesh.current) (mesh.current.material as MeshStandardMaterial).emissiveIntensity = 1.4 + Math.sin(clock.elapsedTime * 4) * 0.7;
  });
  return (
    <instancedMesh ref={mesh} args={[undefined, undefined, count]}>
      <sphereGeometry args={[0.065, 12, 12]} />
      <meshStandardMaterial color="#f3c969" emissive="#f3c969" emissiveIntensity={2} />
    </instancedMesh>
  );
}

function Plankton({ count = 320 }: { count?: number }) {
  const ref = useRef<Points>(null);
  const positions = useMemo(() => {
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const h = (n: number) => {
        const x = Math.sin((i + n) * 12.9898) * 43758.5453;
        return x - Math.floor(x);
      };
      arr[i * 3] = (h(1) - 0.5) * 16;
      arr[i * 3 + 1] = h(2) * 8 - 1;
      arr[i * 3 + 2] = (h(3) - 0.5) * 10;
    }
    return arr;
  }, [count]);
  useFrame((_, delta) => {
    const p = ref.current;
    if (!p) return;
    const pos = p.geometry.attributes.position.array as Float32Array;
    for (let i = 0; i < count; i++) {
      pos[i * 3 + 1] += delta * (0.12 + (i % 5) * 0.05);
      if (pos[i * 3 + 1] > 7) pos[i * 3 + 1] = -1;
    }
    p.geometry.attributes.position.needsUpdate = true;
  });
  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial size={0.06} color="#bfe9f1" transparent opacity={0.75} depthWrite={false} blending={AdditiveBlending} />
    </points>
  );
}

/** Glass orb on a stem above the hub, two orbiting rings and a beam of light from the surface. */
function Orb({ spin }: { spin: RefObject<SpinState> }) {
  const core = useRef<Mesh>(null);
  const beam = useMemo(() => beamTexture(), []);
  useEffect(() => () => beam.dispose(), [beam]);
  const ringA = useRef<Mesh>(null);
  const ringB = useRef<Mesh>(null);
  useFrame(({ clock }, delta) => {
    const e = spin.current.energy;
    const t = clock.elapsedTime;
    if (core.current) {
      (core.current.material as MeshStandardMaterial).emissiveIntensity = 1.6 + Math.sin(t * 2.2) * 0.35 + e * 3;
      core.current.scale.setScalar(1 + Math.sin(t * 2.2) * 0.04 + e * 0.12);
    }
    if (ringA.current) ringA.current.rotation.z += delta * (0.5 + e * 6);
    if (ringB.current) ringB.current.rotation.z -= delta * (0.35 + e * 5);
  });
  return (
    <group position={[0, 1.85, 0]}>
      {/* stem */}
      <mesh position={[0, -1.05, 0]}>
        <cylinderGeometry args={[0.05, 0.12, 1.1, 16]} />
        <meshStandardMaterial color="#c8a05a" metalness={0.8} roughness={0.25} emissive="#4de0d0" emissiveIntensity={0.25} />
      </mesh>
      <mesh ref={core}>
        <sphereGeometry args={[0.36, 32, 32]} />
        <meshStandardMaterial color="#4de0d0" emissive="#4de0d0" emissiveIntensity={1.8} />
      </mesh>
      <mesh>
        <sphereGeometry args={[0.78, 48, 48]} />
        <meshPhysicalMaterial color="#bfe9f1" transparent opacity={0.22} roughness={0.04} metalness={0.1} clearcoat={1} clearcoatRoughness={0.05} depthWrite={false} />
      </mesh>
      <group rotation={[1.15, 0.2, 0]}>
        <mesh ref={ringA}>
          <torusGeometry args={[1.12, 0.014, 12, 128]} />
          <meshStandardMaterial color="#f3c969" emissive="#f3c969" emissiveIntensity={1.4} />
        </mesh>
      </group>
      <group rotation={[1.45, -0.5, 0.3]}>
        <mesh ref={ringB}>
          <torusGeometry args={[1.28, 0.01, 12, 128]} />
          <meshStandardMaterial color="#7fd3dc" emissive="#7fd3dc" emissiveIntensity={1.6} />
        </mesh>
      </group>
      {/* light from the surface */}
      <mesh position={[0, 3.6, 0]}>
        <cylinderGeometry args={[0.7, 0.16, 6.4, 32, 1, true]} />
        <meshBasicMaterial map={beam} transparent opacity={0.7} blending={AdditiveBlending} depthWrite={false} side={DoubleSide} />
      </mesh>
      <pointLight intensity={14} distance={7} color="#4de0d0" />
    </group>
  );
}

type HubMove = (x: number, y: number) => void;

function Table({ spin, labels, hubMove }: { spin: RefObject<SpinState>; labels: string[]; hubMove: RefObject<HubMove | undefined> }) {
  const wheel = useRef<Group>(null);
  const geometries = useMemo(() => SEGMENT_COLORS.map((_, i) => sectorGeometry(i)), []);
  const textures = useMemo(() => labels.map(labelTexture), [labels]);
  const projected = useRef(new Vector3());
  useEffect(() => () => geometries.forEach((g) => g.dispose()), [geometries]);
  useEffect(() => () => textures.forEach((t) => t.dispose()), [textures]);
  useFrame(({ camera, clock, size }) => {
    if (wheel.current) wheel.current.rotation.z = spin.current.angle + Math.sin(clock.elapsedTime * 0.5) * 0.004;
    const z = spin.current.zoom;
    // Narrow (phone) canvases pull the camera back so the whole table fits.
    const fit = Math.max(1, 1.7 / (size.width / size.height));
    camera.position.set(0, (3.5 + z * 0.9) * fit, (7.6 - z * 1.9) * fit);
    camera.lookAt(0, 0.45 - z * 0.15, -z * 0.8);
    // Report where the hub is on screen so the HTML "Spin" button can sit on it.
    if (hubMove.current) {
      const p = projected.current.copy(HUB).project(camera);
      hubMove.current(((p.x + 1) / 2) * size.width, ((1 - p.y) / 2) * size.height);
    }
  });
  return (
    <group>
      {/* Pedestal */}
      <mesh position={[0, -0.55, 0]}>
        <cylinderGeometry args={[3.5, 4.1, 1, 96]} />
        <meshStandardMaterial color="#12576a" roughness={0.25} metalness={0.45} emissive="#0c6e80" emissiveIntensity={0.18} />
      </mesh>
      <mesh rotation-x={Math.PI / 2} position={[0, -0.04, 0]}>
        <torusGeometry args={[3.5, 0.07, 16, 128]} />
        <meshStandardMaterial color="#c8a05a" roughness={0.3} metalness={0.9} />
      </mesh>
      <mesh rotation-x={-Math.PI / 2} position={[0, 0.02, 0]}>
        <ringGeometry args={[2.95, 3.32, 96]} />
        <meshStandardMaterial color="#05303d" emissive="#4de0d0" emissiveIntensity={0.55} />
      </mesh>
      <Bulbs />
      {/* Wheel lies flat; inner group spins around its own axis */}
      <group rotation-x={-Math.PI / 2} position={[0, 0.05, 0]}>
        <group ref={wheel}>
          {geometries.map((g, i) => (
            <mesh key={i} geometry={g}>
              <meshStandardMaterial color={SEGMENT_COLORS[i]} roughness={0.32} metalness={0.25} emissive={SEGMENT_COLORS[i]} emissiveIntensity={0.3} />
            </mesh>
          ))}
          {textures.map((t, i) => {
            const a = (i + 0.5) * SEG;
            return (
              <mesh key={i} position={[Math.cos(a) * 1.85, Math.sin(a) * 1.85, 0.27]} rotation-z={a - Math.PI / 2}>
                <planeGeometry args={[2.0, 0.5]} />
                <meshBasicMaterial map={t} transparent depthWrite={false} />
              </mesh>
            );
          })}
        </group>
      </group>
      {/* Hub (the HTML button sits on it) */}
      <mesh position={[0, 0.25, 0]}>
        <cylinderGeometry args={[0.85, 0.9, 0.34, 48]} />
        <meshStandardMaterial color="#05303d" metalness={0.6} roughness={0.3} emissive="#4de0d0" emissiveIntensity={0.2} />
      </mesh>
      {/* Pointer on the far rim */}
      <mesh position={[0, 0.6, -3.05]} rotation-x={Math.PI / 2}>
        <coneGeometry args={[0.24, 0.62, 24]} />
        <meshStandardMaterial color="#f3c969" emissive="#f3c969" emissiveIntensity={1} />
      </mesh>
    </group>
  );
}

/**
 * Underwater mission table: pedestal, extruded wheel, glass orb and light beam
 * over a transparent canvas (the page's photo shows through). `spinId` changes
 * trigger a GSAP spin that lands the server-drawn `segment` under the pointer.
 */
export default function MissionTable3D({
  labels,
  segment,
  spinId,
  onSettled,
  onHubMove,
}: {
  labels: string[];
  segment: number | null;
  spinId: number;
  onSettled: () => void;
  onHubMove?: HubMove;
}) {
  const spin = useRef<SpinState>({ angle: Math.PI / 2 - SEG / 2, zoom: 0, energy: 0 });
  const settled = useRef(onSettled);
  const hubMove = useRef<HubMove | undefined>(onHubMove);
  const box = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(true);
  // Render only while the table is on screen.
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting));
    io.observe(el);
    return () => io.disconnect();
  }, []);
  useEffect(() => {
    settled.current = onSettled;
    hubMove.current = onHubMove;
  }, [onSettled, onHubMove]);
  useEffect(() => {
    if (segment === null || spinId === 0) return;
    const { gsap } = getGsap();
    const s = spin.current;
    // Segment i's centre sits at angle (i + 0.5)·SEG; the pointer is at +π/2.
    const target = Math.PI / 2 - (segment + 0.5) * SEG;
    // Always spin the same way, at least four full turns past the current angle.
    const turns = Math.ceil((target - s.angle) / (Math.PI * 2)) + 4;
    const tl = gsap.timeline();
    tl.to(s, { zoom: 0, duration: 0.3 })
      .to(s, { energy: 1, duration: 0.4, ease: "power2.out" }, 0)
      .to(s, { angle: target - turns * Math.PI * 2, duration: 3.6, ease: "power4.out" }, 0)
      .to(s, { energy: 0.25, duration: 2.6, ease: "power2.in" }, 0.6)
      .to(s, { zoom: 1, duration: 0.9, ease: "power2.inOut" }, 2.6)
      .call(() => settled.current(), [], 3.6)
      .to(s, { energy: 0, duration: 1 }, 3.6)
      .to(s, { zoom: 0.3, duration: 1.2, ease: "power2.inOut" }, 4.4);
    return () => {
      tl.kill();
    };
  }, [segment, spinId]);

  return (
    <div ref={box} className="size-full">
      <Canvas camera={{ position: [0, 3.5, 7.6], fov: 40 }} dpr={[1, 1.5]} gl={{ alpha: true, antialias: true }} frameloop={visible ? "always" : "never"} aria-hidden>
        <ambientLight intensity={0.5} />
        <pointLight position={[0, 5, 2]} intensity={28} color="#bfe9f1" />
        <pointLight position={[-5, 2.5, 3]} intensity={20} color="#7fd3dc" />
        <pointLight position={[5, 2.5, 3]} intensity={18} color="#f3c969" />
        <Table spin={spin} labels={labels} hubMove={hubMove} />
        <Orb spin={spin} />
        <Plankton />
      </Canvas>
    </div>
  );
}
