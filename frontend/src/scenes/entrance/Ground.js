import { useMemo } from "react";
import { floorTexture } from "@/three/textures";
import { getMaterials } from "@/three/materials";

export const PLINTH = 0.45;

export function Ground({ quality }) {
  const m = getMaterials();
  const tex = useMemo(() => {
    const floor = floorTexture(quality === "high" ? 512 : 256);
    floor.repeat.set(36, 60);
    const top = floorTexture(quality === "high" ? 512 : 256);
    top.repeat.set(20, 64);
    return { floor, top };
  }, [quality]);
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} userData={{ noCast: true }}>
        <planeGeometry args={[90, 150]} />
        <meshStandardMaterial map={tex.floor} roughness={0.42} metalness={0.05} color="#b9b3a4" />
      </mesh>
      <mesh position={[0, PLINTH / 2, -62]} material={m.marbleDeep}>
        <boxGeometry args={[40, PLINTH, 128]} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, PLINTH + 0.002, -62]} userData={{ noCast: true }}>
        <planeGeometry args={[40, 128]} />
        <meshStandardMaterial map={tex.top} roughness={0.25} metalness={0.1} color="#e9dfc9" />
      </mesh>
      <mesh position={[0, 0.15, 2.25]} material={m.marble}>
        <boxGeometry args={[9, 0.3, 0.5]} />
      </mesh>
      <mesh position={[0, 0.075, 2.75]} material={m.marble}>
        <boxGeometry args={[9.6, 0.15, 0.5]} />
      </mesh>
    </group>
  );
}
