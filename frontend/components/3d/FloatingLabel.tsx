"use client";

import { Html } from "@react-three/drei";

export function FloatingLabel({ label }: { label: string }) {
  return (
    <Html center distanceFactor={8} position={[0, 1.05, 0]} zIndexRange={[20, 0]}>
      <span
        aria-hidden="true"
        className="pointer-events-none whitespace-nowrap rounded-full border border-violet-300/30 bg-slate-950/90 px-3 py-1.5 text-xs font-semibold text-white shadow-lg shadow-violet-950/50 backdrop-blur"
      >
        {label}
      </span>
    </Html>
  );
}
