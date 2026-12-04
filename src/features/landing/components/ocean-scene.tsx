"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import { Color, type ShaderMaterial } from "three";

const vertexShader = /* glsl */ `
  uniform float uTime;
  varying float vElevation;
  varying vec2 vUv;
  void main() {
    vUv = uv;
    vec3 p = position;
    float e = sin(p.x * 0.45 + uTime * 0.8) * 0.28
            + sin(p.y * 0.7 + uTime * 0.6) * 0.18
            + sin((p.x + p.y) * 1.3 + uTime * 1.4) * 0.06;
    p.z += e;
    vElevation = e;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
  }
`;

const fragmentShader = /* glsl */ `
  uniform vec3 uDeep;
  uniform vec3 uSurface;
  uniform vec3 uFoam;
  varying float vElevation;
  varying vec2 vUv;
  void main() {
    float mixStrength = smoothstep(-0.35, 0.45, vElevation);
    vec3 color = mix(uDeep, uSurface, mixStrength);
    color = mix(color, uFoam, smoothstep(0.34, 0.5, vElevation) * 0.55);
    float fade = smoothstep(0.0, 0.55, vUv.y);
    gl_FragColor = vec4(color * (0.55 + 0.45 * fade), 1.0);
  }
`;

function Water() {
  const material = useRef<ShaderMaterial>(null);
  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uDeep: { value: new Color("#04111c") },
      uSurface: { value: new Color("#087E95") },
      uFoam: { value: new Color("#4DE0D0") },
    }),
    [],
  );
  useFrame(({ clock }) => {
    if (material.current) material.current.uniforms.uTime.value = clock.elapsedTime;
  });
  return (
    <mesh rotation-x={-Math.PI / 2.3} position={[0, -1.2, 0]}>
      <planeGeometry args={[34, 22, 180, 120]} />
      <shaderMaterial ref={material} vertexShader={vertexShader} fragmentShader={fragmentShader} uniforms={uniforms} />
    </mesh>
  );
}

/** Animated ocean surface (single shader plane — light on GPU). Paused when off-screen. */
export default function OceanScene({ active }: { active: boolean }) {
  return (
    <Canvas camera={{ position: [0, 2.4, 7], fov: 50 }} dpr={[1, 1.5]} frameloop={active ? "always" : "never"} gl={{ antialias: true, powerPreference: "low-power" }} aria-hidden>
      <color attach="background" args={["#071B2C"]} />
      <fog attach="fog" args={["#071B2C", 6, 18]} />
      <Water />
    </Canvas>
  );
}
