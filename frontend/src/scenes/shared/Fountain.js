import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Sparkles } from "@react-three/drei";
import * as THREE from "three";
import { fountainPedestal, bowl, lotusFinial } from "@/three/geometry";
import { getMaterials } from "@/three/materials";
import { gateValue } from "@/experience/store";

// Octagonal marble fountain with two tiers, water sheets and floating diyas.
export function Fountain({ position, quality, on }) {
  const m = getMaterials();
  const hi = quality === "high";
  const flow = useRef();
  const g = useMemo(() => {
    const diyas = [];
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + 0.2;
      diyas.push(Math.cos(a) * 2.6, 0.72, Math.sin(a) * 2.6);
    }
    const dg = new THREE.BufferGeometry();
    dg.setAttribute("position", new THREE.Float32BufferAttribute(diyas, 3));
    return { pedestal: fountainPedestal(), bowl1: bowl(1.5), bowl2: bowl(0.75, 0.25), lotus: lotusFinial(), diyas: dg, list: diyas };
  }, []);
  useFrame((_, dt) => {
    m.waterTex.offset.x += dt * 0.015;
    m.waterTex.offset.y += dt * 0.01;
    const g = gateValue(on);
    flow.current.visible = g > 0.02;
    flow.current.scale.set(1, Math.max(0.01, g), 1);
  });
  return (
    <group position={position}>
      <mesh position={[0, 0.35, 0]} material={m.marble}>
        <cylinderGeometry args={[3.75, 3.9, 0.7, 8]} />
      </mesh>
      <mesh position={[0, 0.72, 0]} material={m.gold}>
        <cylinderGeometry args={[3.8, 3.8, 0.05, 8, 1, true]} />
      </mesh>
      <mesh position={[0, 0.66, 0]} rotation={[-Math.PI / 2, 0, Math.PI / 8]} material={m.water}>
        <circleGeometry args={[3.5, 8]} />
      </mesh>
      <mesh geometry={g.pedestal} position={[0, 0.6, 0]} material={m.marble} />
      <mesh geometry={g.bowl1} position={[0, 2.2, 0]} material={m.marble} />
      <mesh position={[0, 2.55, 0]} rotation={[-Math.PI / 2, 0, 0]} material={m.water}>
        <circleGeometry args={[1.42, 20]} />
      </mesh>
      <mesh position={[0, 2.6, 0]} material={m.marble}>
        <cylinderGeometry args={[0.18, 0.26, 0.9, 10]} />
      </mesh>
      <mesh geometry={g.bowl2} position={[0, 3.05, 0]} material={m.marble} />
      <mesh geometry={g.lotus} position={[0, 3.2, 0]} material={m.gold} />
      <group ref={flow}>
      <mesh position={[0, 1.75, 0]} material={m.waterSheet}>
        <cylinderGeometry args={[1.52, 1.75, 1.05, 20, 1, true]} />
      </mesh>
      <mesh position={[0, 2.85, 0]} material={m.waterSheet}>
        <cylinderGeometry args={[0.77, 0.9, 0.6, 16, 1, true]} />
      </mesh>
      {g.list.length > 0 &&
        [0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
          <mesh key={i} position={[g.list[i * 3], 0.68, g.list[i * 3 + 2]]} material={m.goldAntique}>
            <cylinderGeometry args={[0.1, 0.06, 0.06, 8]} />
          </mesh>
        ))}
      <points geometry={g.diyas}>
        <pointsMaterial map={m.glow} color="#ffb04a" size={1.1} transparent opacity={0.9} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
      </points>
      <Sparkles count={hi ? 60 : 28} scale={[1.4, 1.8, 1.4]} position={[0, 3.6, 0]} size={2.5} speed={0.9} color="#dff3ff" opacity={0.8} />
      <Sparkles count={hi ? 50 : 24} scale={[3.4, 1.2, 3.4]} position={[0, 1.6, 0]} size={2} speed={0.6} color="#e9f6ff" opacity={0.6} />
      </group>
    </group>
  );
}
