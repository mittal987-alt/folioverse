"use client";

export function Monitor({ color, highlightColor }: { color: string; highlightColor: string }) {
  return (
    <group position={[0, 1.48, -0.72]}>
      <mesh position={[0, 0.45, 0]} castShadow>
        <boxGeometry args={[1.75, 1.08, 0.1]} />
        <meshStandardMaterial color={color} metalness={0.48} roughness={0.35} />
      </mesh>
      <mesh position={[0, 0.45, 0.057]}>
        <planeGeometry args={[1.58, 0.9]} />
        <meshStandardMaterial
          color="#17233c"
          emissive={highlightColor}
          emissiveIntensity={0.58}
          roughness={0.35}
        />
      </mesh>
      <mesh position={[0, -0.22, 0]} castShadow>
        <boxGeometry args={[0.14, 0.42, 0.12]} />
        <meshStandardMaterial color="#394151" metalness={0.5} roughness={0.42} />
      </mesh>
      <mesh position={[0, -0.43, 0.02]} castShadow>
        <boxGeometry args={[0.75, 0.07, 0.42]} />
        <meshStandardMaterial color="#313948" metalness={0.45} roughness={0.42} />
      </mesh>
    </group>
  );
}
