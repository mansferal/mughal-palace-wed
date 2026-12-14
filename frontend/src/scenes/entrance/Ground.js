import { useMemo } from "react";
import { MeshReflectorMaterial } from "@react-three/drei";
import { floorTexture } from "@/three/textures";
import { getMaterials } from "@/three/materials";

export const PLINTH = 0.45;

export function Ground({ quality }) {
  const m = getMaterials();
  const tex = useMemo(() => {
    const floor = floorTexture(quality === "high" ? 512 : 256);
    floor.repeat.set(24, 24);
    const top = floorTexture(quality === "high" ? 512 : 256);
    top.repeat.set(17, 11);
    return { floor, top };
  }, [quality]);
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 10]}>
        <planeGeometry args={[60, 60]} />
        {quality === "high" ? (
          <MeshReflectorMaterial
            map={tex.floor}
            resolution={512}
            mirror={0.35}
            mixBlur={1.2}
            mixStrength={1.6}
            blur={[320, 90]}
            roughness={0.32}
            metalness={0.1}
            depthScale={0}
            color="#d8cdb6"
          />
        ) : (
          <meshStandardMaterial map={tex.floor} roughness={0.22} metalness={0.15} color="#d8cdb6" />
        )}
      </mesh>
      <mesh position={[0, PLINTH / 2, -9]} material={m.marbleDeep}>
        <boxGeometry args={[34, PLINTH, 22]} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, PLINTH + 0.002, -9]}>
        <planeGeometry args={[34, 22]} />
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
