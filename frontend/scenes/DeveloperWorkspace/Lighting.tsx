"use client";

import type { ThemeSettings } from "@/types/theme-customization";

export function Lighting({ settings }: { settings: ThemeSettings }) {
  const isDay = settings.lighting.mode === "day";
  const isSunset = settings.lighting.mode === "sunset";
  const ambientColor = isDay ? "#e9edff" : isSunset ? "#ffd0a1" : "#b9c9ff";
  const directionalColor = isDay ? "#fff0d6" : isSunset ? "#ff9f68" : "#9fb7ff";
  const shadowEnabled = settings.lighting.shadowQuality !== "low";
  const brightness = settings.environment.brightness;
  const ambientIntensity =
    settings.lighting.ambientIntensity * brightness * (1 + settings.animations.ambientIntensity * 0.15);

  return (
    <>
      <ambientLight
        intensity={ambientIntensity}
        color={ambientColor}
      />
      <hemisphereLight
        args={[
          isDay ? "#dce9ff" : isSunset ? "#ffb98b" : "#6258a8",
          "#3b2a25",
          ambientIntensity * 0.7,
        ]}
      />
      <directionalLight
        position={[-3, 8, 5]}
        intensity={settings.lighting.directionalIntensity * brightness}
        color={directionalColor}
        castShadow={shadowEnabled}
        shadow-mapSize-width={settings.lighting.shadowQuality === "high" ? 2048 : 1024}
        shadow-mapSize-height={settings.lighting.shadowQuality === "high" ? 2048 : 1024}
        shadow-radius={4}
        shadow-camera-far={22}
        shadow-camera-left={-9}
        shadow-camera-right={9}
        shadow-camera-top={9}
        shadow-camera-bottom={-9}
      />
      <pointLight
        position={[-3.4, 3.2, -2.4]}
        color={settings.colors.accent}
        intensity={settings.lighting.accentIntensity * (isDay ? 0.55 : 1)}
        distance={7}
      />
      <pointLight
        position={[3.6, 3, -2.3]}
        color={settings.colors.secondary}
        intensity={settings.lighting.accentIntensity * (isDay ? 0.35 : 0.75)}
        distance={6}
      />
      <pointLight
        position={[-1.66, 1.42, 0.43]}
        color="#ffd899"
        intensity={settings.lighting.accentIntensity * (isDay ? 0.25 : 0.7)}
        distance={3}
      />
    </>
  );
}
