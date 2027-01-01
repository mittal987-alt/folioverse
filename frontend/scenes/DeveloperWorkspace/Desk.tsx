"use client";

import { InteractiveObject } from "@/components/3d/InteractiveObject";
import type { WorkspaceSection } from "@/types/scene";

export function Desk({ color }: { color: string }) {
  return (
    <group>
      <mesh position={[0, 0.94, 0.15]} castShadow receiveShadow>
        <boxGeometry args={[4.25, 0.18, 2.15]} />
        <meshStandardMaterial color={color} roughness={0.76} />
      </mesh>
      {[-1.85, 1.85].flatMap((x) =>
        [-0.72, 0.98].map((z) => (
          <mesh key={`${x}-${z}`} position={[x, 0.45, z]} castShadow>
            <boxGeometry args={[0.14, 0.9, 0.14]} />
            <meshStandardMaterial color="#45332d" roughness={0.8} />
          </mesh>
        )),
      )}
      <mesh position={[0, 0.67, -0.75]} castShadow>
        <boxGeometry args={[2.8, 0.38, 0.42]} />
        <meshStandardMaterial color="#5b3e31" roughness={0.82} />
      </mesh>
      <mesh position={[0.8, 1.045, 0.75]} rotation={[-0.06, 0, 0]}>
        <boxGeometry args={[1.15, 0.045, 0.48]} />
        <meshStandardMaterial color="#252a38" roughness={0.5} />
      </mesh>
      {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((key) => (
        <mesh
          key={key}
          position={[0.34 + (key % 5) * 0.18, 1.075, 0.59 + Math.floor(key / 5) * 0.14]}
        >
          <boxGeometry args={[0.12, 0.025, 0.085]} />
          <meshStandardMaterial color="#9aa5b7" roughness={0.4} />
        </mesh>
      ))}
      <mesh position={[1.62, 1.06, 0.67]} rotation={[-0.12, 0.05, 0]}>
        <boxGeometry args={[0.24, 0.07, 0.34]} />
        <meshStandardMaterial color="#242938" roughness={0.45} />
      </mesh>
      <mesh position={[-1.66, 1.22, 0.37]} castShadow>
        <cylinderGeometry args={[0.055, 0.065, 0.28, 8]} />
        <meshStandardMaterial color="#c59b63" metalness={0.35} roughness={0.45} />
      </mesh>
      <mesh position={[-1.66, 1.4, 0.37]} rotation={[0.35, 0, -0.5]} castShadow>
        <coneGeometry args={[0.23, 0.32, 8, 1, true]} />
        <meshStandardMaterial color="#34445f" side={2} roughness={0.5} />
      </mesh>
      <pointLight position={[-1.66, 1.42, 0.43]} color="#ffd899" intensity={1.2} distance={3} />
    </group>
  );
}

export function Nameplate({
  selected,
  reducedMotion,
  onSelect,
  hoverEffects,
  highlightColor,
}: {
  selected: boolean;
  reducedMotion: boolean;
  onSelect: (section: WorkspaceSection) => void;
  hoverEffects?: boolean;
  highlightColor?: string;
}) {
  return (
    <InteractiveNameplate
      selected={selected}
      reducedMotion={reducedMotion}
      onSelect={onSelect}
      hoverEffects={hoverEffects}
      highlightColor={highlightColor}
    />
  );
}

function InteractiveNameplate({
  selected,
  reducedMotion,
  onSelect,
  hoverEffects,
  highlightColor,
}: {
  selected: boolean;
  reducedMotion: boolean;
  onSelect: (section: WorkspaceSection) => void;
  hoverEffects?: boolean;
  highlightColor?: string;
}) {
  return (
    <InteractiveObject
      id="about"
      label="About Me"
      selected={selected}
      reducedMotion={reducedMotion}
      onSelect={onSelect}
      hoverEffects={hoverEffects}
      highlightColor={highlightColor}
      position={[-0.05, 1.05, 1.0]}
    >
      <mesh castShadow>
        <boxGeometry args={[1.25, 0.13, 0.38]} />
        <meshStandardMaterial color="#4d5674" metalness={0.5} roughness={0.35} />
      </mesh>
      <mesh position={[0, 0.085, 0.02]}>
        <boxGeometry args={[0.82, 0.018, 0.01]} />
        <meshStandardMaterial color="#b4a1f2" emissive="#473087" emissiveIntensity={0.55} />
      </mesh>
    </InteractiveObject>
  );
}
