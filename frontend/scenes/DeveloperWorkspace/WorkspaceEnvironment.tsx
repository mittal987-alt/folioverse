"use client";

import { Bookshelf } from "@/scenes/DeveloperWorkspace/Bookshelf";
import { CertificateWall } from "@/scenes/DeveloperWorkspace/CertificateWall";
import { Desk, Nameplate } from "@/scenes/DeveloperWorkspace/Desk";
import { Laptop } from "@/scenes/DeveloperWorkspace/Laptop";
import { Lighting } from "@/scenes/DeveloperWorkspace/Lighting";
import { Monitor } from "@/scenes/DeveloperWorkspace/Monitor";
import { Plants } from "@/scenes/DeveloperWorkspace/Plants";
import { InteractiveObject } from "@/components/3d/InteractiveObject";
import type { WorkspaceSection } from "@/types/scene";
import type {
  ThemeObjectId,
  ThemeSettings,
} from "@/types/theme-customization";

interface WorkspaceEnvironmentProps {
  selectedSection: WorkspaceSection | null;
  reducedMotion: boolean;
  settings: ThemeSettings;
  onSelect: (section: WorkspaceSection) => void;
  onObjectSelect?: (objectId: ThemeObjectId) => void;
}

export function WorkspaceEnvironment({
  selectedSection,
  reducedMotion,
  settings,
  onSelect,
  onObjectSelect,
}: WorkspaceEnvironmentProps) {
  const isDay = settings.lighting.mode === "day";
  const highlightColor = settings.colors.objectHighlight;
  const selectSection = (section: WorkspaceSection) => {
    onSelect(section);
    const objectIds: Record<WorkspaceSection, ThemeObjectId> = {
      projects: "laptop",
      skills: "bookshelf",
      education: "wallFrames",
      about: "decorations",
      experience: "wallFrames",
      contact: "decorations",
    };
    onObjectSelect?.(objectIds[section]);
  };
  const objectGroup = (objectId: ThemeObjectId) => {
    const object = settings.objects[objectId];
    return {
      visible: object.visible,
      position: object.position,
      rotation: object.rotation,
      scale: object.scale,
    };
  };

  return (
    <>
      <color attach="background" args={[settings.environment.backgroundColor]} />
      <fog attach="fog" args={[settings.environment.backgroundColor, 15, 28]} />
      <Lighting settings={settings} />

      <mesh position={[0, -0.08, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[12, 12]} />
        <meshStandardMaterial
          color={settings.environment.floorColor}
          roughness={
            settings.environment.floorMaterial === "wood"
              ? 0.82
              : settings.environment.floorMaterial === "stone"
                ? 0.72
                : 0.94
          }
          metalness={settings.environment.floorMaterial === "stone" ? 0.08 : 0.02}
        />
      </mesh>
      <mesh position={[0, 3, -5.9]} receiveShadow>
        <boxGeometry args={[12, 6, 0.2]} />
        <meshStandardMaterial color={settings.environment.wallColor} roughness={0.91} />
      </mesh>
      <mesh position={[-5.9, 3, 0]} receiveShadow>
        <boxGeometry args={[0.2, 6, 11.8]} />
        <meshStandardMaterial color={settings.environment.wallColor} roughness={0.9} />
      </mesh>
      <mesh position={[5.9, 3, 0]} receiveShadow>
        <boxGeometry args={[0.2, 6, 11.8]} />
        <meshStandardMaterial color={settings.environment.wallColor} roughness={0.9} />
      </mesh>

      <group position={[-5.76, 3.25, 0.5]} rotation={[0, Math.PI / 2, 0]}>
        <mesh>
          <boxGeometry args={[2.8, 1.9, 0.12]} />
          <meshStandardMaterial color="#6e5347" roughness={0.8} />
        </mesh>
        <mesh position={[0, 0, 0.075]}>
          <planeGeometry args={[2.54, 1.64]} />
          <meshStandardMaterial
            color={isDay ? "#8bc9e8" : settings.colors.secondary}
            emissive={isDay ? "#427895" : settings.colors.secondary}
            emissiveIntensity={isDay ? 0.22 : settings.lighting.accentIntensity * 0.7}
            roughness={0.45}
          />
        </mesh>
        <mesh position={[0, 0, 0.11]}>
          <boxGeometry args={[0.07, 1.72, 0.06]} />
          <meshStandardMaterial color="#8c6b51" />
        </mesh>
        <mesh position={[0, 0, 0.11]}>
          <boxGeometry args={[2.62, 0.07, 0.06]} />
          <meshStandardMaterial color="#8c6b51" />
        </mesh>
      </group>

      <group {...objectGroup("bookshelf")}>
        <Bookshelf
          selected={selectedSection === "skills"}
          reducedMotion={reducedMotion}
          onSelect={selectSection}
          color={settings.objects.bookshelf.color}
          highlightColor={highlightColor}
          hoverEffects={settings.animations.hoverEffects}
        />
      </group>
      <group {...objectGroup("wallFrames")}>
        <CertificateWall
          selected={selectedSection === "education"}
          reducedMotion={reducedMotion}
          onSelect={selectSection}
          color={settings.objects.wallFrames.color}
          highlightColor={highlightColor}
          hoverEffects={settings.animations.hoverEffects}
        />
      </group>
      <group {...objectGroup("desk")}>
        <Desk color={settings.objects.desk.color} />
      </group>
      <group {...objectGroup("monitor")}>
        <Monitor
          color={settings.objects.monitor.color}
          highlightColor={highlightColor}
        />
      </group>
      <group {...objectGroup("laptop")}>
        <Laptop
          selected={selectedSection === "projects"}
          reducedMotion={reducedMotion}
          onSelect={selectSection}
          color={settings.objects.laptop.color}
          highlightColor={highlightColor}
          hoverEffects={settings.animations.hoverEffects}
        />
      </group>
      {settings.objects.decorations.visible && (
        <group
          position={settings.objects.decorations.position}
          rotation={settings.objects.decorations.rotation}
          scale={settings.objects.decorations.scale}
        >
          <Nameplate
            selected={selectedSection === "about"}
            reducedMotion={reducedMotion}
            onSelect={selectSection}
            hoverEffects={settings.animations.hoverEffects}
            highlightColor={highlightColor}
          />
        </group>
      )}
      <InteractiveObject
        id="experience"
        label="Experience"
        selected={selectedSection === "experience"}
        reducedMotion={reducedMotion}
        hoverEffects={settings.animations.hoverEffects}
        highlightColor={highlightColor}
        visible={settings.objects.wallFrames.visible}
        rotation={settings.objects.wallFrames.rotation}
        objectScale={settings.objects.wallFrames.scale}
        onSelect={selectSection}
        position={[
          3.85 + settings.objects.wallFrames.position[0],
          2.45 + settings.objects.wallFrames.position[1],
          -5.74 + settings.objects.wallFrames.position[2],
        ]}
      >
        {[-0.62, 0.62].map((x, index) => (
          <group key={x} position={[x, index ? 0.08 : 0, 0]}>
            <mesh castShadow>
              <boxGeometry args={[0.95, 0.85, 0.11]} />
              <meshStandardMaterial color={index ? highlightColor : settings.objects.wallFrames.color} roughness={0.5} />
            </mesh>
            <mesh position={[0, 0, 0.062]}>
              <planeGeometry args={[0.76, 0.66]} />
              <meshStandardMaterial color={index ? "#627d8c" : "#c99270"} roughness={0.68} />
            </mesh>
            <mesh position={[0, -0.16, 0.07]}>
              <sphereGeometry args={[0.16, 8, 6]} />
              <meshStandardMaterial color={index ? "#e7c89d" : "#748b71"} roughness={0.7} />
            </mesh>
          </group>
        ))}
      </InteractiveObject>
      <InteractiveObject
        id="contact"
        label="Contact"
        selected={selectedSection === "contact"}
        reducedMotion={reducedMotion}
        hoverEffects={settings.animations.hoverEffects}
        highlightColor={highlightColor}
        floating={settings.animations.floatingObjects}
        visible={settings.objects.decorations.visible}
        rotation={settings.objects.decorations.rotation}
        objectScale={settings.objects.decorations.scale}
        onSelect={selectSection}
        position={[
          1.62 + settings.objects.decorations.position[0],
          1.06 + settings.objects.decorations.position[1],
          0.75 + settings.objects.decorations.position[2],
        ]}
      >
        <mesh castShadow>
          <boxGeometry args={[0.58, 0.08, 0.42]} />
          <meshStandardMaterial color={settings.objects.decorations.color} metalness={0.28} roughness={0.42} />
        </mesh>
        <mesh position={[0, 0.05, 0.03]}>
          <boxGeometry args={[0.4, 0.012, 0.02]} />
          <meshStandardMaterial color={highlightColor} emissive={settings.colors.primary} emissiveIntensity={settings.lighting.accentIntensity * 0.6} />
        </mesh>
      </InteractiveObject>

      <group
        visible={settings.objects.plants.visible}
        position={settings.objects.plants.position}
        rotation={settings.objects.plants.rotation}
        scale={settings.objects.plants.scale}
      >
        <Plants
          leafColor={settings.objects.plants.color}
          potColor={settings.objects.decorations.color}
          rotating={settings.animations.rotatingDecorations}
          reducedMotion={reducedMotion || settings.animations.reducedMotion}
        />
      </group>
      <group position={[0, 0, 2.35]} rotation={[0, Math.PI, 0]}>
        <mesh position={[0, 1.08, 0]} castShadow>
          <boxGeometry args={[1.65, 0.16, 1.1]} />
          <meshStandardMaterial color="#54404a" roughness={0.82} />
        </mesh>
        <mesh position={[0, 1.95, -0.43]} castShadow>
          <boxGeometry args={[1.65, 1.65, 0.15]} />
          <meshStandardMaterial color="#53424b" roughness={0.86} />
        </mesh>
        <mesh position={[-0.83, 1.58, 0]} castShadow>
          <boxGeometry args={[0.13, 1.1, 0.92]} />
          <meshStandardMaterial color="#53424b" roughness={0.86} />
        </mesh>
        <mesh position={[0.83, 1.58, 0]} castShadow>
          <boxGeometry args={[0.13, 1.1, 0.92]} />
          <meshStandardMaterial color="#53424b" roughness={0.86} />
        </mesh>
        <mesh position={[0, 0.52, 0]} castShadow>
          <cylinderGeometry args={[0.12, 0.16, 0.9, 8]} />
          <meshStandardMaterial color="#40343d" roughness={0.85} />
        </mesh>
      </group>
    </>
  );
}
