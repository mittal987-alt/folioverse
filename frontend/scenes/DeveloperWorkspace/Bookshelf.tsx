"use client";

import { InteractiveObject } from "@/components/3d/InteractiveObject";
import type { WorkspaceSection } from "@/types/scene";

const bookColors = [
  "#6b4c91",
  "#c47f58",
  "#477b83",
  "#d1b273",
  "#53658c",
  "#b35f70",
  "#72805e",
  "#7b695d",
  "#6d83aa",
  "#bd9364",
  "#4d7375",
  "#8f648f",
];

export function Bookshelf({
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
      id="skills"
      label="Skills & Tools"
      selected={selected}
      reducedMotion={reducedMotion}
      hoverEffects={hoverEffects}
      highlightColor={highlightColor}
      onSelect={onSelect}
      position={[-4.25, 0, -2.5]}
    >
      <mesh position={[0, 1.43, 0]} castShadow receiveShadow>
        <boxGeometry args={[2.35, 2.9, 0.62]} />
        <meshStandardMaterial color={color} roughness={0.82} />
      </mesh>
      <mesh position={[0, 1.43, 0.34]}>
        <boxGeometry args={[2.05, 2.63, 0.035]} />
        <meshStandardMaterial color="#2f2930" roughness={0.85} />
      </mesh>
      {[0.16, 0.92, 1.7, 2.46].map((y) => (
        <mesh key={y} position={[0, y, 0.04]} castShadow receiveShadow>
          <boxGeometry args={[2.35, 0.12, 0.72]} />
          <meshStandardMaterial color="#74533c" roughness={0.74} />
        </mesh>
      ))}
      {bookColors.map((color, index) => {
        const shelf = Math.floor(index / 4);
        const slot = index % 4;
        const height = 0.38 + ((index * 7) % 4) * 0.055;
        return (
          <mesh
            key={`${color}-${index}`}
            position={[-0.78 + slot * 0.42, 0.36 + shelf * 0.76 + height / 2, 0.06]}
            rotation={[0, 0, (index % 2 ? 1 : -1) * 0.035]}
            castShadow
          >
            <boxGeometry args={[0.32, height, 0.34]} />
            <meshStandardMaterial color={color} roughness={0.74} />
          </mesh>
        );
      })}
    </InteractiveObject>
  );
}
