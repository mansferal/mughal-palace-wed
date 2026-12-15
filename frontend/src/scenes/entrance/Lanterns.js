import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { lanternBody } from "@/three/geometry";
import { getMaterials } from "@/three/materials";
import { experience, gateValue } from "@/experience/store";
import { Chain } from "@/scenes/shared/Ornaments";

let bodyGeo;

export const ENTRANCE_LIGHTS = [
  { p: [-1.25, 6.1, -0.6], c: "#ffa63a", i: 14 },
  { p: [1.25, 6.1, -0.6], c: "#ffa63a", i: 14 },
  { p: [-3.7, 2.75, 1.65], c: "#ffa63a", i: 12 },
  { p: [3.7, 2.75, 1.65], c: "#ffa63a", i: 12 },
];

export function Lantern({ position, hang = 0, arm = 0, seed = 0, glowScale = 1.8, on, color = "#ffb24d" }) {
  const m = getMaterials();
  bodyGeo = bodyGeo || lanternBody();
  const group = useRef();
  const glow = useRef();
  const flame = useRef();
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    const L = experience.intro.light;
    const flicker = 0.9 + 0.1 * Math.sin(t * 7.3 + seed) * Math.sin(t * 3.1 + seed * 2);
    if (hang) group.current.rotation.z = Math.sin(t * 0.7 + seed) * 0.012;
    const lit = L * gateValue(on);
    glow.current.material.opacity = 0.85 * flicker * lit;
    flame.current.visible = lit > 0.03;
    flame.current.scale.setScalar(Math.max(0.05, lit) * flicker);
  });
  return (
    <group ref={group} position={position}>
      {hang > 0 && <Chain length={hang} arm={arm} />}
      <mesh geometry={bodyGeo} material={m.cage} />
      <mesh ref={flame} position={[0, -0.5, 0]} material={m.flame}>
        <sphereGeometry args={[0.15, 12, 10]} />
      </mesh>
      <sprite ref={glow} position={[0, -0.5, 0]} scale={[glowScale, glowScale, 1]}>
        <spriteMaterial map={m.glow} color={color} transparent opacity={0} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
      </sprite>
    </group>
  );
}

export function Stand({ x, z, seed, on }) {
  const m = getMaterials();
  return (
    <group position={[x, 0, z]}>
      <mesh position={[0, 0.12, 0]} material={m.goldAntique}>
        <cylinderGeometry args={[0.18, 0.32, 0.24, 8]} />
      </mesh>
      <mesh position={[0, 1.15, 0]} material={m.goldAntique}>
        <cylinderGeometry args={[0.035, 0.05, 2.1, 6]} />
      </mesh>
      <mesh position={[0, 2.2, 0]} material={m.gold}>
        <sphereGeometry args={[0.08, 10, 8]} />
      </mesh>
      <Lantern position={[0, 3.25, 0]} seed={seed} glowScale={1.5} on={on} />
    </group>
  );
}

export function Lanterns() {
  const hangers = useMemo(() => [-1.25, 1.25], []);
  return (
    <group>
      {hangers.map((x, i) => (
        <Lantern key={x} position={[x, 6.6, -0.75]} hang={1.6} seed={i * 2.3} />
      ))}
      <Stand x={-3.7} z={1.5} seed={5.1} />
      <Stand x={3.7} z={1.5} seed={7.7} />
    </group>
  );
}
