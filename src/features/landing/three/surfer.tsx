"use client";

/**
 * Stylised procedural surfer (no external model): a shaped board and a
 * crouched rider in a riding stance, built from primitives.
 */
export function Surfer() {
  const suit = "#0d1b24";
  const skin = "#c98d6a";
  return (
    <group>
      {/* Board: flattened ellipsoid with a stringer */}
      <mesh scale={[2.3, 0.12, 0.62]}>
        <sphereGeometry args={[1, 32, 16]} />
        <meshStandardMaterial color="#f4f1e8" roughness={0.35} metalness={0.05} />
      </mesh>
      <mesh position={[0, 0.07, 0]} scale={[2.2, 0.02, 0.06]}>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial color="#ff7a6b" roughness={0.5} />
      </mesh>
      {/* Legs (wide, bent stance) */}
      <mesh position={[-0.55, 0.62, 0]} rotation={[0, 0, 0.55]}>
        <capsuleGeometry args={[0.13, 0.9, 6, 12]} />
        <meshStandardMaterial color={suit} roughness={0.6} />
      </mesh>
      <mesh position={[0.55, 0.62, 0]} rotation={[0, 0, -0.55]}>
        <capsuleGeometry args={[0.13, 0.9, 6, 12]} />
        <meshStandardMaterial color={suit} roughness={0.6} />
      </mesh>
      {/* Torso, leaning forward */}
      <mesh position={[0.05, 1.45, 0]} rotation={[0, 0, -0.35]}>
        <capsuleGeometry args={[0.24, 0.75, 6, 12]} />
        <meshStandardMaterial color={suit} roughness={0.6} />
      </mesh>
      {/* Arms out for balance */}
      <mesh position={[-0.65, 1.75, 0.05]} rotation={[0.1, 0, 1.25]}>
        <capsuleGeometry args={[0.08, 0.8, 6, 10]} />
        <meshStandardMaterial color={suit} roughness={0.6} />
      </mesh>
      <mesh position={[0.85, 1.55, -0.05]} rotation={[-0.1, 0, -1.05]}>
        <capsuleGeometry args={[0.08, 0.8, 6, 10]} />
        <meshStandardMaterial color={suit} roughness={0.6} />
      </mesh>
      {/* Head */}
      <mesh position={[0.32, 2.15, 0]}>
        <sphereGeometry args={[0.2, 20, 16]} />
        <meshStandardMaterial color={skin} roughness={0.7} />
      </mesh>
    </group>
  );
}
