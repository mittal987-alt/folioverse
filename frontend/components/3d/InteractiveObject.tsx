"use client";

import { MathUtils, type Group, type Vector3Tuple } from "three";
import { useFrame } from "@react-three/fiber";
import { useRef, useState, type ReactNode } from "react";
import type { WorkspaceSection } from "@/types/scene";
import { FloatingLabel } from "@/components/3d/FloatingLabel";

interface InteractiveObjectProps {
  id: WorkspaceSection;
  label: string;
  position?: Vector3Tuple;
  selected: boolean;
  reducedMotion: boolean;
  hoverEffects?: boolean;
  highlightColor?: string;
  floating?: boolean;
  visible?: boolean;
  rotation?: [number, number, number];
  objectScale?: number;
  onSelect: (section: WorkspaceSection) => void;
  children: ReactNode;
}

export function InteractiveObject({
  id,
  label,
  position = [0, 0, 0],
  selected,
  reducedMotion,
  hoverEffects = true,
  highlightColor = "#a78bfa",
  floating = false,
  visible = true,
  rotation,
  objectScale = 1,
  onSelect,
  children,
}: InteractiveObjectProps) {
  const group = useRef<Group>(null);
  const [hovered, setHovered] = useState(false);

  useFrame((state, delta) => {
    if (!group.current) return;
    const scale =
      objectScale * ((hovered && hoverEffects) || selected ? 1.055 : 1);
    group.current.scale.setScalar(
      reducedMotion
        ? scale
        : MathUtils.damp(group.current.scale.x, scale, 13, delta),
    );
    if (floating && !reducedMotion) {
      group.current.position.y =
        position[1] + Math.sin(state.clock.elapsedTime * 0.7) * 0.035;
    } else {
      group.current.position.y = position[1];
    }
  });

  const active = (hovered && hoverEffects) || selected;

  return (
    <group
      ref={group}
      visible={visible}
      position={position}
      rotation={rotation}
      scale={objectScale}
      onPointerEnter={(event) => {
        event.stopPropagation();
        setHovered(true);
        document.body.style.cursor = "pointer";
      }}
      onPointerLeave={(event) => {
        event.stopPropagation();
        setHovered(false);
        document.body.style.cursor = "";
      }}
      onClick={(event) => {
        event.stopPropagation();
        onSelect(id);
      }}
    >
      {children}
      {active && <FloatingLabel label={label} />}
      {active && (
        <pointLight
          color={highlightColor}
          intensity={1.4}
          distance={2.2}
          position={[0, 0.3, 0]}
        />
      )}
    </group>
  );
}
