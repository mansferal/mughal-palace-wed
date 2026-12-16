import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { getMaterials } from "@/three/materials";
import { experience, gateValue } from "@/experience/store";
import { Chain } from "./Ornaments";
import { LanternChandelier } from "./Models";

// Brass lantern-chandelier (modelled GLB) hung on a gilded chain from a ceiling rose.
// The chain runs from y=0.95 upward for `drop`; the fixture hangs below it.
export function Chandelier({ position, drop = 2, scale = 1, on }) {
  const m = getMaterials();
  const group = useRef();
  const glow = useRef();
  const flame = useRef();
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    group.current.rotation.y = Math.sin(t * 0.15 + position[2]) * 0.06;
    const lit = experience.intro.light * gateValue(on);
    const f = 0.92 + 0.08 * Math.sin(t * 5 + position[2]);
    glow.current.material.opacity = 0.7 * lit * f;
    flame.current.visible = lit > 0.03;
    flame.current.scale.setScalar(Math.max(0.05, lit) * f);
  });
  return (
    <group position={position} scale={scale}>
      <group position={[0, 0.95, 0]}>
        <Chain length={drop} />
      </group>
      <group ref={group} position={[0, 0.95, 0]}>
        <LanternChandelier />
        <mesh ref={flame} position={[0, -1.15, 0]} material={m.flame}>
          <sphereGeometry args={[0.09, 16, 12]} />
        </mesh>
        <sprite ref={glow} position={[0, -1.1, 0]} scale={[3.4, 3.4, 1]}>
          <spriteMaterial map={m.glow} color="#ffbe5c" transparent opacity={0} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
        </sprite>
      </group>
    </group>
  );
}
