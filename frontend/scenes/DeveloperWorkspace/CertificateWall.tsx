"use client";

import { InteractiveObject } from "@/components/3d/InteractiveObject";
import type { WorkspaceSection } from "@/types/scene";

export function CertificateWall({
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
      id="education"
      label="Education & Certificates"
      selected={selected}
      reducedMotion={reducedMotion}
      hoverEffects={hoverEffects}
      highlightColor={highlightColor}
      onSelect={onSelect}
      position={[2.3, 2.55, -4.78]}
    >
      {[-0.82, 0.82].map((x, index) => (
        <group key={x} position={[x, index === 0 ? 0.15 : 0.05, 0]}>
          <mesh castShadow>
            <boxGeometry args={[1.25, 1.02, 0.12]} />
            <meshStandardMaterial color={index === 0 ? color : highlightColor} roughness={0.55} />
          </mesh>
          <mesh position={[0, 0, 0.066]}>
            <planeGeometry args={[1.02, 0.8]} />
            <meshStandardMaterial
              color={index === 0 ? "#e8d8ae" : "#c5d5e5"}
              roughness={0.82}
            />
          </mesh>
          <mesh position={[0, -0.18, 0.073]}>
            <boxGeometry args={[0.54, 0.025, 0.008]} />
            <meshStandardMaterial color="#9a804b" />
          </mesh>
        </group>
      ))}
    </InteractiveObject>
  );
}
