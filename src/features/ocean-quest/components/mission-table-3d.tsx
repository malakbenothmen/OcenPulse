"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  AdditiveBlending,
  CanvasTexture,
  ExtrudeGeometry,
  type Group,
  type InstancedMesh,
  type MeshStandardMaterial,
  Object3D,
  type Points,
  Shape,
  SRGBColorSpace,
} from "three";
import { getGsap } from "@/lib/motion/gsap";

export const SEGMENT_COLORS = [
  "#2BB5A7",
  "#1B4D72",
  "#CE8A2E",
  "#087E95",
  "#B5543F",
];
const SEG = (Math.PI * 2) / 5;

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
  return new ExtrudeGeometry(shape, {
    depth: 0.22,
    bevelEnabled: true,
    bevelSize: 0.04,
    bevelThickness: 0.04,
    bevelSegments: 2,
    curveSegments: 24,
  });
}

function Bulbs({ count = 30 }: { count?: number }) {
  const mesh = useRef<InstancedMesh>(null);
  const dummy = useMemo(() => new Object3D(), []);
  useEffect(() => {
    const m = mesh.current;
    if (!m) return;
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2;
      dummy.position.set(Math.cos(a) * 3.12, 0.28, Math.sin(a) * 3.12);
      dummy.updateMatrix();
      m.setMatrixAt(i, dummy.matrix);
    }
    m.instanceMatrix.needsUpdate = true;
  }, [count, dummy]);
  useFrame(({ clock }) => {
    if (mesh.current)
      (mesh.current.material as MeshStandardMaterial).emissiveIntensity =
        1.6 + Math.sin(clock.elapsedTime * 4) * 0.8;
  });
  return (
    <instancedMesh ref={mesh} args={[undefined, undefined, count]}>
      <sphereGeometry args={[0.07, 12, 12]} />
      <meshStandardMaterial
        color="#f3c969"
        emissive="#f3c969"
        emissiveIntensity={2}
      />
    </instancedMesh>
  );
}

function Plankton({ count = 260 }: { count?: number }) {
  const ref = useRef<Points>(null);
  const positions = useMemo(() => {
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const h = (n: number) => {
        const x = Math.sin((i + n) * 12.9898) * 43758.5453;
        return x - Math.floor(x);
      };
      arr[i * 3] = (h(1) - 0.5) * 14;
      arr[i * 3 + 1] = h(2) * 6 - 1;
      arr[i * 3 + 2] = (h(3) - 0.5) * 10;
    }
    return arr;
  }, [count]);
  useFrame((_, delta) => {
    const p = ref.current;
    if (!p) return;
    const pos = p.geometry.attributes.position.array as Float32Array;
    for (let i = 0; i < count; i++) {
      pos[i * 3 + 1] += delta * (0.1 + (i % 5) * 0.04);
      if (pos[i * 3 + 1] > 5) pos[i * 3 + 1] = -1;
    }
    p.geometry.attributes.position.needsUpdate = true;
  });
  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial
        size={0.05}
        color="#8beee3"
        transparent
        opacity={0.7}
        depthWrite={false}
        blending={AdditiveBlending}
      />
    </points>
  );
}

function labelTexture(text: string) {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 128;
  const ctx = canvas.getContext("2d")!;
  // next/font exposes the generated family name through its CSS variable.
  const family =
    getComputedStyle(document.documentElement)
      .getPropertyValue("--font-archivo")
      .trim() || "'Arial Narrow', sans-serif";
  const label = text.toUpperCase();
  ctx.font = `800 80px ${family}`;
  const size = Math.min(80, (80 * 480) / ctx.measureText(label).width);
  ctx.font = `800 ${size}px ${family}`;
  ctx.fillStyle = "#fbf7ef";
  ctx.shadowColor = "rgba(2,10,18,0.55)";
  ctx.shadowBlur = 8;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(label, 256, 68);
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

type SpinState = { angle: number; zoom: number };

function Table({
  spin,
  labels,
}: {
  spin: React.RefObject<SpinState>;
  labels: string[];
}) {
  const wheel = useRef<Group>(null);
  const geometries = useMemo(
    () => SEGMENT_COLORS.map((_, i) => sectorGeometry(i)),
    [],
  );
  const textures = useMemo(() => labels.map(labelTexture), [labels]);
  useEffect(() => () => geometries.forEach((g) => g.dispose()), [geometries]);
  useEffect(() => () => textures.forEach((t) => t.dispose()), [textures]);
  useFrame(({ camera, clock }) => {
    if (wheel.current)
      wheel.current.rotation.z =
        spin.current.angle + Math.sin(clock.elapsedTime * 0.5) * 0.004;
    const z = spin.current.zoom;
    camera.position.set(0, 5.6 - z * 1.4, 6.4 - z * 1.8);
    camera.lookAt(0, 0, -z * 0.6);
  });
  return (
    <group>
      {/* Glass-like table */}
      <mesh position={[0, -0.25, 0]}>
        <cylinderGeometry args={[3.4, 3.6, 0.5, 96]} />
        <meshStandardMaterial
          color="#0b2a42"
          roughness={0.12}
          metalness={0.45}
        />
      </mesh>
      <mesh rotation-x={-Math.PI / 2} position={[0, 0.02, 0]}>
        <ringGeometry args={[3.0, 3.25, 96]} />
        <meshStandardMaterial
          color="#4de0d0"
          emissive="#4de0d0"
          emissiveIntensity={1.4}
        />
      </mesh>
      <Bulbs />
      {/* Wheel lies flat; inner group spins around its own axis */}
      <group rotation-x={-Math.PI / 2} position={[0, 0.05, 0]}>
        <group ref={wheel}>
          {geometries.map((g, i) => (
            <mesh key={i} geometry={g}>
              <meshStandardMaterial
                color={SEGMENT_COLORS[i]}
                roughness={0.35}
                metalness={0.2}
                emissive={SEGMENT_COLORS[i]}
                emissiveIntensity={0.25}
              />
            </mesh>
          ))}
          {textures.map((t, i) => {
            const a = (i + 0.5) * SEG;
            return (
              <mesh
                key={i}
                position={[Math.cos(a) * 1.85, Math.sin(a) * 1.85, 0.27]}
                rotation-z={a - Math.PI / 2}
              >
                <planeGeometry args={[2.0, 0.5]} />
                <meshBasicMaterial map={t} transparent depthWrite={false} />
              </mesh>
            );
          })}
        </group>
      </group>
      {/* Hub */}
      <mesh position={[0, 0.25, 0]}>
        <cylinderGeometry args={[0.8, 0.8, 0.3, 48]} />
        <meshStandardMaterial
          color="#071b2c"
          emissive="#4de0d0"
          emissiveIntensity={0.35}
        />
      </mesh>
      {/* Pointer (far side) */}
      <mesh position={[0, 0.55, -3.0]} rotation-x={Math.PI / 2}>
        <coneGeometry args={[0.22, 0.6, 24]} />
        <meshStandardMaterial
          color="#f3c969"
          emissive="#f3c969"
          emissiveIntensity={0.9}
        />
      </mesh>
    </group>
  );
}

/**
 * Underwater mission table: glass table, extruded wheel segments, blinking rim
 * bulbs, rising plankton. `spinId` changes trigger a GSAP spin that lands the
 * server-drawn `segment` under the pointer, with a camera dolly on arrival.
 */
export default function MissionTable3D({
  labels,
  segment,
  spinId,
  onSettled,
}: {
  labels: string[];
  segment: number | null;
  spinId: number;
  onSettled: () => void;
}) {
  const spin = useRef<SpinState>({ angle: Math.PI / 2 - SEG / 2, zoom: 0 });
  const settled = useRef(onSettled);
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
  }, [onSettled]);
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
      .to(
        s,
        {
          angle: target - turns * Math.PI * 2,
          duration: 3.6,
          ease: "power4.out",
        },
        0,
      )
      .to(s, { zoom: 1, duration: 0.9, ease: "power2.inOut" }, 2.6)
      .call(() => settled.current(), [], 3.6)
      .to(s, { zoom: 0.35, duration: 1.2, ease: "power2.inOut" }, 4.4);
    return () => {
      tl.kill();
    };
  }, [segment, spinId]);

  return (
    <div ref={box} className="size-full">
      <Canvas
        camera={{ position: [0, 5.6, 6.4], fov: 45 }}
        dpr={[1, 1.5]}
        frameloop={visible ? "always" : "never"}
        aria-hidden
      >
        <color attach="background" args={["#05303d"]} />
        <fog attach="fog" args={["#05303d", 9, 18]} />
        <ambientLight intensity={0.35} />
        <pointLight position={[0, 4, 0]} intensity={30} color="#8beee3" />
        <pointLight position={[-4, 2.5, 3]} intensity={18} color="#ff7a6b" />
        <pointLight position={[4, 2.5, 3]} intensity={18} color="#f3c969" />
        <Table spin={spin} labels={labels} />
        <Plankton />
      </Canvas>
    </div>
  );
}
