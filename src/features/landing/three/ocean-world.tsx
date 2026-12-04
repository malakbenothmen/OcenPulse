"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { useMemo, useRef, type RefObject } from "react";
import { AdditiveBlending, Color, type Group, type Mesh, type Points, type ShaderMaterial, Vector2 } from "three";
import { swellHeight, type OceanController } from "./controller";

type Ctrl = RefObject<OceanController>;
/** Deterministic pseudo-random in [0, 1) (keeps render pure and layouts stable). */
const hash = (n: number) => {
  const x = Math.sin(n * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
};
import { Surfer } from "./surfer";

const vertex = /* glsl */ `
  uniform float uTime, uSwell, uCrestX, uMouseStrength;
  uniform vec2 uMouse;
  varying float vElev;
  varying vec2 vUv;
  void main() {
    vUv = uv;
    vec3 p = position;
    float base = sin(p.x * 0.42 + uTime * 0.8) * 0.18 + sin(p.y * 0.65 + uTime * 0.55) * 0.14 + sin((p.x + p.y) * 1.4 + uTime * 1.6) * 0.05;
    float d = p.x - uCrestX;
    float swell = uSwell * 1.6 * exp(-(d * d) / 6.5) * smoothstep(-9.0, 2.0, p.y);
    float md = distance(p.xy, uMouse);
    float ripple = sin(md * 3.2 - uTime * 4.0) * exp(-md * 0.55) * 0.22 * uMouseStrength;
    p.z += base + swell + ripple;
    vElev = base + swell * 0.8 + ripple;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
  }
`;

const fragment = /* glsl */ `
  uniform vec3 uDeep, uMid, uFoam, uSun;
  uniform float uDepth, uTime;
  varying float vElev;
  varying vec2 vUv;
  void main() {
    float t = smoothstep(-0.4, 1.1, vElev);
    vec3 col = mix(uDeep, uMid, t);
    // Foam only on the very tip of the swell, broken up by a moving pattern.
    float lace = 0.5 + 0.5 * sin(vUv.x * 140.0 + uTime * 3.0) * sin(vUv.y * 90.0 - uTime * 2.0);
    col = mix(col, uFoam, smoothstep(1.55, 2.0, vElev) * (0.35 + 0.45 * lace));
    float glint = pow(max(0.0, sin(vUv.x * 80.0 + uTime * 1.5) * sin(vUv.y * 60.0 - uTime)), 18.0);
    col += uSun * glint * 0.35 * (1.0 - uDepth);
    col *= mix(1.0, 0.45, uDepth);
    gl_FragColor = vec4(col * (0.6 + 0.4 * smoothstep(0.0, 0.6, vUv.y)), 1.0);
  }
`;

function Water({ ctrl, segments }: { ctrl: Ctrl; segments: number }) {
  const material = useRef<ShaderMaterial>(null);
  const mouse = useRef(new Vector2(0, 0));
  const strength = useRef(0);
  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uSwell: { value: 0 },
      uCrestX: { value: 0 },
      uMouse: { value: new Vector2() },
      uMouseStrength: { value: 0 },
      uDepth: { value: 0 },
      uDeep: { value: new Color("#05324a") },
      uMid: { value: new Color("#15a9a6") },
      uFoam: { value: new Color("#e8fbf7") },
      uSun: { value: new Color("#ffe3a3") },
    }),
    [],
  );
  useFrame(({ clock, pointer }, delta) => {
    const m = material.current;
    if (!m) return;
    m.uniforms.uTime.value = clock.elapsedTime;
    const c = ctrl.current;
    m.uniforms.uSwell.value = c.swell;
    m.uniforms.uCrestX.value = c.crestX;
    m.uniforms.uDepth.value = c.depth;
    // Pointer → approximate plane coordinates; ripple fades when the pointer rests.
    const target = new Vector2(pointer.x * 12, pointer.y * 5 + 3);
    if (target.distanceTo(mouse.current) > 0.05) strength.current = Math.min(1, strength.current + delta * 3);
    else strength.current = Math.max(0, strength.current - delta * 0.6);
    mouse.current.lerp(target, 0.12);
    m.uniforms.uMouse.value.copy(mouse.current);
    m.uniforms.uMouseStrength.value = strength.current;
  });
  return (
    <mesh rotation-x={-Math.PI / 2.25} position={[0, -1.2, 0]}>
      <planeGeometry args={[40, 26, segments, Math.round(segments * 0.65)]} />
      <shaderMaterial ref={material} vertexShader={vertex} fragmentShader={fragment} uniforms={uniforms} />
    </mesh>
  );
}

function Spray({ ctrl, count }: { ctrl: Ctrl; count: number }) {
  const points = useRef<Points>(null);
  const positions = useMemo(() => {
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      arr[i * 3] = (hash(i) - 0.5) * 26;
      arr[i * 3 + 1] = hash(i + 1000) * 5 - 0.5;
      arr[i * 3 + 2] = (hash(i + 2000) - 0.5) * 14 - 2;
    }
    return arr;
  }, [count]);
  useFrame((_, delta) => {
    const p = points.current;
    if (!p) return;
    const pos = p.geometry.attributes.position.array as Float32Array;
    for (let i = 0; i < count; i++) {
      pos[i * 3 + 1] += delta * (0.15 + (i % 7) * 0.03);
      pos[i * 3] += delta * 0.12;
      if (pos[i * 3 + 1] > 5) pos[i * 3 + 1] = -0.5;
    }
    p.geometry.attributes.position.needsUpdate = true;
    (p.material as { opacity: number }).opacity = 0.75 * ctrl.current.particles;
  });
  return (
    <points ref={points}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial size={0.05} color="#bff7ee" transparent opacity={0} depthWrite={false} blending={AdditiveBlending} />
    </points>
  );
}

function Rig({ ctrl: ref }: { ctrl: Ctrl }) {
  // Uses the per-frame state (not useThree's return value) to move the camera.
  useFrame(({ camera, pointer }) => {
    const ctrl = ref.current;
    camera.position.x += (pointer.x * 0.6 - camera.position.x) * 0.04;
    camera.position.y += (ctrl.camY + pointer.y * 0.25 - camera.position.y) * 0.08;
    camera.position.z += (ctrl.camZ - camera.position.z) * 0.08;
    camera.lookAt(0, ctrl.lookY, 0);
  });
  return null;
}

function RidingSurfer({ ctrl: ref }: { ctrl: Ctrl }) {
  const group = useRef<Group>(null);
  const t = useRef(0);
  useFrame((_, delta) => {
    const g = group.current;
    if (!g) return;
    const ctrl = ref.current;
    if (ctrl.idle) {
      // Hero loop: the crest drifts and the surfer crosses every ~14 s.
      t.current = (t.current + delta) % 14;
      ctrl.crestX = -14 + (t.current / 14) * 28;
      ctrl.surferX = ctrl.crestX + 0.6;
      ctrl.surferOpacity = t.current < 0.6 ? t.current / 0.6 : t.current > 13 ? 14 - t.current : 1;
    }
    const z = -1.2 + swellHeight(ctrl, ctrl.surferX) * 0.9 + 0.35 - ctrl.surferDive * 2.4;
    g.position.set(ctrl.surferX, z, -0.6);
    g.rotation.set(0, -0.4, Math.sin(Date.now() / 400) * 0.06 - 0.08);
    g.visible = ctrl.surferOpacity > 0.01 && ctrl.surferDive < 0.98;
    g.traverse((o) => {
      const mat = (o as Mesh).material as { opacity?: number; transparent?: boolean } | undefined;
      if (mat && "opacity" in mat) {
        mat.transparent = true;
        mat.opacity = ctrl.surferOpacity * (1 - ctrl.surferDive);
      }
    });
  });
  return (
    <group ref={group} scale={0.3}>
      <Surfer />
    </group>
  );
}

/** The ocean world used by the intro and the hero. */
export default function OceanWorld({ ctrl, active, lite }: { ctrl: Ctrl; active: boolean; lite: boolean }) {
  return (
    <Canvas
      camera={{ position: [0, 7, 15], fov: 48 }}
      dpr={lite ? [1, 1.25] : [1, 1.75]}
      frameloop={active ? "always" : "never"}
      gl={{ antialias: !lite, powerPreference: "high-performance" }}
      aria-hidden
    >
      <color attach="background" args={["#0c3b52"]} />
      <fog attach="fog" args={["#0f4a60", 9, 28]} />
      <hemisphereLight args={["#cdf7ff", "#062030", 1.2]} />
      <directionalLight position={[4, 6, 5]} intensity={1.6} color="#ffe9c4" />
      <Rig ctrl={ctrl} />
      <Water ctrl={ctrl} segments={lite ? 110 : 190} />
      <Spray ctrl={ctrl} count={lite ? 250 : 650} />
      <RidingSurfer ctrl={ctrl} />
    </Canvas>
  );
}
