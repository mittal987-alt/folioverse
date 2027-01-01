"use client";

import { InteractiveObject } from "@/components/3d/InteractiveObject";
import type { WorkspaceSection } from "@/types/scene";

export function Laptop({
  selected,
  reducedMotion,
  onSelect,
  color,
  highlightColor,
  hoverEffects,
}: {
  selected: boolean;
  reducedMotion: boolean;
  onSelect: (section: WorkspaceSection) => void;
  color: string;
  highlightColor: string;
  hoverEffects: boolean;
}) {
  return (
    <InteractiveObject
      id="projects"
      label="My Projects"
      selected={selected}
      reducedMotion={reducedMotion}
      hoverEffects={hoverEffects}
      highlightColor={highlightColor}
      onSelect={onSelect}
      position={[-0.15, 1.05, 0.15]}
    >
      <mesh castShadow>
        <boxGeometry args={[1.2, 0.07, 0.78]} />
        <meshStandardMaterial color={color} metalness={0.72} roughness={0.28} />
      </mesh>
      <mesh position={[0, 0.39, -0.33]} rotation={[-0.18, 0, 0]} castShadow>
        <boxGeometry args={[1.12, 0.68, 0.055]} />
        <meshStandardMaterial color="#202635" metalness={0.6} roughness={0.3} />
      </mesh>
      <mesh position={[0, 0.39, -0.297]} rotation={[-0.18, 0, 0]}>
        <planeGeometry args={[1.0, 0.56]} />
        <meshStandardMaterial
          color="#10243a"
          emissive={highlightColor}
          emissiveIntensity={0.75}
          roughness={0.3}
        />
      </mesh>
      <mesh position={[0, 0.12, 0.018]}>
        <boxGeometry args={[0.2, 0.008, 0.08]} />
        <meshStandardMaterial color="#8790a3" metalness={0.7} roughness={0.3} />
      </mesh>
    </InteractiveObject>
  );
}
