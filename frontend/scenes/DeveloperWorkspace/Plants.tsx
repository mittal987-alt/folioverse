"use client";

import { useFrame } from "@react-three/fiber";
import { useRef } from "react";
import type { Group } from "three";

function Plant({
  position,
  scale = 1,
  leafColor,
  potColor,
}: {
  position: [number, number, number];
  scale?: number;
  leafColor: string;
  potColor: string;
}) {
  return (
    <group position={position} scale={scale}>
      <mesh position={[0, 0.22, 0]} castShadow>
        <cylinderGeometry args={[0.22, 0.17, 0.42, 8]} />
        <meshStandardMaterial color={potColor} roughness={0.8} />
      </mesh>
      {[-0.18, 0, 0.18].map((x, index) => (
        <mesh
          key={x}
          position={[x, 0.62 + (index % 2) * 0.1, 0]}
          rotation={[0, 0, x * 1.4]}
          castShadow
        >
          <coneGeometry args={[0.13, 0.52, 5]} />
          <meshStandardMaterial color={leafColor} roughness={0.75} />
        </mesh>
      ))}
      <mesh position={[0, 0.44, 0]}>
        <cylinderGeometry args={[0.018, 0.025, 0.5, 5]} />
        <meshStandardMaterial color="#557a4d" />
      </mesh>
    </group>
  );
}

export function Plants({
  leafColor,
  potColor,
  rotating,
  reducedMotion,
}: {
  leafColor: string;
  potColor: string;
  rotating: boolean;
  reducedMotion: boolean;
}) {
  const group = useRef<Group>(null);
  useFrame(({ clock }) => {
    if (group.current) {
      group.current.rotation.y =
        rotating && !reducedMotion ? Math.sin(clock.elapsedTime * 0.35) * 0.025 : 0;
    }
  });

  return (
    <group ref={group}>
      <Plant position={[-5.0, 0, 1.2]} scale={1.35} leafColor={leafColor} potColor={potColor} />
      <Plant position={[4.8, 0, -3.2]} scale={0.92} leafColor={leafColor} potColor={potColor} />
      <Plant position={[-1.5, 1.05, -0.25]} scale={0.42} leafColor={leafColor} potColor={potColor} />
    </group>
  );
}
