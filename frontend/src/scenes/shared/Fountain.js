import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Sparkles } from "@react-three/drei";
import * as THREE from "three";
import { fountainPedestal, bowl, lotusFinial, lobedRing, lobedShape, petalGeometry } from "@/three/geometry";
import { getMaterials } from "@/three/materials";
import { gateValue } from "@/experience/store";
import { Instanced } from "./Ornaments";

const o3 = new THREE.Object3D();

// Expanding, fading ripple rings where falling water meets a surface.
function Ripples({ r, y, count = 4, speed = 0.55, spread = 0.9 }) {
  const refs = useRef([]);
  const geo = useMemo(() => new THREE.RingGeometry(1, 1.045, 96).rotateX(-Math.PI / 2), []);
  const mats = useMemo(
    () => Array.from({ length: count }, () => new THREE.MeshBasicMaterial({ color: "#dcecff", transparent: true, opacity: 0, depthWrite: false })),
    [count]
  );
  useFrame(({ clock }) => {
    const t = clock.elapsedTime * speed;
    refs.current.forEach((mesh, i) => {
      if (!mesh) return;
      const k = (t + i / count) % 1;
      mesh.scale.setScalar(r + k * spread);
      mats[i].opacity = 0.22 * Math.sin(k * Math.PI) * (1 - k);
    });
  });
  return (
    <group position={[0, y, 0]}>
      {mats.map((mt, i) => (
        <mesh key={i} ref={(el) => (refs.current[i] = el)} geometry={geo} material={mt} />
      ))}
    </group>
  );
}

// Grand sixteen-lobed marble fountain: carved rim, lotus pedestal, two tiers, falling water and floating diyas.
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
    const pool = new THREE.ShapeGeometry(lobedShape(3.55, 16), 64);
    pool.rotateX(-Math.PI / 2);
    const petals = Array.from({ length: 20 }, (_, i) => {
      const a = (i / 20) * Math.PI * 2;
      o3.position.set(Math.cos(a) * 0.8, 0.62, Math.sin(a) * 0.8);
      o3.rotation.set(0, 0, 0);
      o3.lookAt(Math.cos(a) * 3, 0.62, Math.sin(a) * 3);
      o3.rotateX(-0.55);
      o3.scale.setScalar(0.7);
      o3.updateMatrix();
      return o3.matrix.clone();
    });
    return {
      rim: lobedRing(3.9, 0.38, 0.62, 16),
      step: lobedRing(4.35, 0.5, 0.18, 16),
      pool,
      pedestal: fountainPedestal(),
      bowl1: bowl(1.5),
      bowl2: bowl(0.75, 0.25),
      lotus: lotusFinial(),
      petal: petalGeometry(0.3, 0.6),
      petals,
      curtain1: new THREE.CylinderGeometry(1.56, 1.78, 1.05, 96, 1, true),
      curtain2: new THREE.CylinderGeometry(0.8, 0.92, 0.6, 64, 1, true),
      jet: new THREE.CylinderGeometry(0.02, 0.06, 0.6, 16, 1, true),
      diyas: dg,
      list: diyas,
    };
  }, []);
  useFrame(() => {
    const v = gateValue(on);
    flow.current.visible = v > 0.02;
    flow.current.scale.set(1, Math.max(0.01, v), 1);
  });
  return (
    <group position={position}>
      <mesh geometry={g.step} material={m.sandstone} receiveShadow />
      <mesh geometry={g.rim} material={m.marble} castShadow receiveShadow />
      <mesh geometry={g.pool} position={[0, 0.5, 0]} material={m.water} receiveShadow />
      <mesh position={[0, 0.23, 0]} material={m.marbleDeep}>
        <cylinderGeometry args={[3.5, 3.5, 0.46, 64]} />
      </mesh>
      <mesh geometry={g.pedestal} position={[0, 0.45, 0]} material={m.marble} castShadow receiveShadow />
      <Instanced geo={g.petal} material={m.marble} matrices={g.petals} />
      <mesh geometry={g.bowl1} position={[0, 2.05, 0]} material={m.marble} castShadow receiveShadow />
      <mesh position={[0, 2.43, 0]} rotation={[-Math.PI / 2, 0, 0]} material={m.water}>
        <circleGeometry args={[1.45, 64]} />
      </mesh>
      <mesh position={[0, 2.6, 0]} material={m.marble} castShadow>
        <cylinderGeometry args={[0.16, 0.26, 0.9, 32]} />
      </mesh>
      <mesh geometry={g.bowl2} position={[0, 3.0, 0]} material={m.marble} castShadow />
      <mesh position={[0, 3.25, 0]} rotation={[-Math.PI / 2, 0, 0]} material={m.water}>
        <circleGeometry args={[0.72, 48]} />
      </mesh>
      <mesh geometry={g.lotus} position={[0, 3.2, 0]} material={m.gold} />
      <group ref={flow}>
        <mesh geometry={g.curtain1} position={[0, 1.55, 0]} material={m.waterSheet} />
        <mesh geometry={g.curtain2} position={[0, 2.75, 0]} material={m.waterSheet} />
        <mesh geometry={g.jet} position={[0, 4.15, 0]} material={m.waterSheet} />
        {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
          <mesh key={i} position={[g.list[i * 3], 0.53, g.list[i * 3 + 2]]} material={m.goldAntique}>
            <cylinderGeometry args={[0.1, 0.06, 0.06, 24]} />
          </mesh>
        ))}
        <points geometry={g.diyas} position={[0, -0.17, 0]}>
          <pointsMaterial map={m.glow} color="#ffb04a" size={1.1} transparent opacity={0.9} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
        </points>
        <Ripples r={1.72} y={0.515} spread={1.4} />
        <Ripples r={0.9} y={2.445} count={3} spread={0.45} speed={0.8} />
        <Ripples r={0.05} y={3.265} count={3} spread={0.6} speed={0.9} />
        <Sparkles count={hi ? 70 : 30} scale={[3.8, 0.35, 3.8]} position={[0, 0.7, 0]} size={1.2} speed={1.6} color="#f2f9ff" opacity={0.45} noise={2} />
        <Sparkles count={hi ? 50 : 22} scale={[1.2, 1.4, 1.2]} position={[0, 3.9, 0]} size={1.6} speed={1.1} color="#e8f5ff" opacity={0.6} />
        <Sparkles count={hi ? 40 : 18} scale={[3.6, 0.5, 3.6]} position={[0, 0.65, 0]} size={1.4} speed={0.8} color="#e9f6ff" opacity={0.5} />
      </group>
    </group>
  );
}
