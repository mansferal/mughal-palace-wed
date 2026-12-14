import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { lanternBody } from "@/three/geometry";
import { getMaterials } from "@/three/materials";
import { experience } from "@/experience/store";

let bodyGeo;

function Lantern({ position, hang = 0, withLight, seed = 0, glowScale = 1.8 }) {
  const m = getMaterials();
  bodyGeo = bodyGeo || lanternBody();
  const group = useRef();
  const light = useRef();
  const glow = useRef();
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    const L = experience.intro.light;
    const flicker = 0.9 + 0.1 * Math.sin(t * 7.3 + seed) * Math.sin(t * 3.1 + seed * 2);
    if (hang) group.current.rotation.z = Math.sin(t * 0.7 + seed) * 0.025;
    if (light.current) light.current.intensity = 14 * L * flicker;
    glow.current.material.opacity = 0.85 * L * flicker;
  });
  return (
    <group ref={group} position={position}>
      {hang > 0 && (
        <mesh position={[0, hang / 2, 0]} material={m.gold}>
          <cylinderGeometry args={[0.012, 0.012, hang, 4]} />
        </mesh>
      )}
      <mesh geometry={bodyGeo} material={m.cage} />
      <mesh position={[0, -0.5, 0]} material={m.flame}>
        <sphereGeometry args={[0.15, 12, 10]} />
      </mesh>
      <sprite ref={glow} position={[0, -0.5, 0]} scale={[glowScale, glowScale, 1]}>
        <spriteMaterial map={m.glow} color="#ffb24d" transparent opacity={0} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
      </sprite>
      {withLight && <pointLight ref={light} position={[0, -0.5, 0.15]} color="#ffa63a" intensity={0} distance={9} decay={2} />}
    </group>
  );
}

function Stand({ x, z, withLight, seed }) {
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
      <Lantern position={[0, 3.25, 0]} withLight={withLight} seed={seed} glowScale={1.5} />
    </group>
  );
}

export function Lanterns({ quality }) {
  const hi = quality === "high";
  const hangers = useMemo(() => [-1.25, 1.25], []);
  return (
    <group>
      {hangers.map((x, i) => (
        <Lantern key={x} position={[x, 6.6, -0.75]} hang={1.6} withLight seed={i * 2.3} />
      ))}
      <Stand x={-3.7} z={1.5} withLight={hi} seed={5.1} />
      <Stand x={3.7} z={1.5} withLight={hi} seed={7.7} />
    </group>
  );
}
