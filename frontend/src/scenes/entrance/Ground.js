import { useMemo } from "react";
import * as THREE from "three";
import { floorTexture } from "@/three/textures";
import { getMaterials } from "@/three/materials";
import { scan } from "@/three/pbr";

export const PLINTH = 0.45;

export function Ground({ quality }) {
  const m = getMaterials();
  const tex = useMemo(() => {
    const floor = floorTexture(quality === "high" ? 512 : 256);
    floor.repeat.set(36, 60);
    const top = floorTexture(quality === "high" ? 512 : 256);
    top.repeat.set(20, 64);
    return {
      floor, top,
      nrm: scan("marble_tiles_nor", { repeat: [30, 50], key: "floor_nrm" }),
      rough: scan("marble_01_rough", { repeat: [24, 40], key: "floor_rough" }),
      nrmTop: scan("marble_tiles_nor", { repeat: [13, 42], key: "floor_nrm_top" }),
      roughTop: scan("marble_01_rough", { repeat: [10, 32], key: "floor_rough_top" }),
    };
  }, [quality]);
  const ns = useMemo(() => new THREE.Vector2(0.35, 0.35), []);
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} userData={{ noCast: true }}>
        <planeGeometry args={[90, 150]} />
        <meshStandardMaterial map={tex.floor} normalMap={tex.nrm} normalScale={ns} roughnessMap={tex.rough} roughness={0.55} metalness={0.02} color="#b9b3a4" />
      </mesh>
      {/* Block top sits 2 cm below the floor surface: no shared depth, so no striping - and no
          depth-priority offset that could make the floor draw over water channels or lawns. */}
      <mesh position={[0, (PLINTH - 0.02) / 2, -62]} material={m.marbleDeep}>
        <boxGeometry args={[40, PLINTH - 0.02, 128]} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, PLINTH + 0.002, -62]} userData={{ noCast: true }}>
        <planeGeometry args={[40, 128]} />
        <meshStandardMaterial map={tex.top} normalMap={tex.nrmTop} normalScale={ns} roughnessMap={tex.roughTop} roughness={0.38} metalness={0.02} color="#e9dfc9" />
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
