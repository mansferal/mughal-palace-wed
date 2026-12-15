import { useLayoutEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { chandelierBody } from "@/three/geometry";
import { getMaterials } from "@/three/materials";
import { experience, gateValue } from "@/experience/store";
import { Chain } from "./Ornaments";

const RINGS = [
  { r: 0.95, y: 0, candles: 12 },
  { r: 0.6, y: 0.42, candles: 8 },
  { r: 0.3, y: 0.8, candles: 0 },
];

let shared;
function geos(hi) {
  if (shared) return shared;
  const candles = [], flames = [], crystals = [];
  const o = new THREE.Object3D();
  RINGS.forEach(({ r, y, candles: n }) => {
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      o.position.set(Math.cos(a) * r, y + 0.1, Math.sin(a) * r);
      o.updateMatrix();
      candles.push(o.matrix.clone());
      o.position.y = y + 0.22;
      o.updateMatrix();
      flames.push(o.matrix.clone());
    }
    const cn = hi ? Math.round(r * 22) : Math.round(r * 11);
    for (let i = 0; i < cn; i++) {
      const a = ((i + 0.5) / cn) * Math.PI * 2;
      o.position.set(Math.cos(a) * r, y - 0.14 - (i % 2) * 0.14, Math.sin(a) * r);
      o.updateMatrix();
      crystals.push(o.matrix.clone());
    }
  });
  shared = {
    body: chandelierBody(),
    ring: new THREE.TorusGeometry(1, 0.03, 12, 96),
    candle: new THREE.CylinderGeometry(0.025, 0.025, 0.16, 16),
    flame: new THREE.SphereGeometry(0.04, 12, 10),
    crystal: new THREE.OctahedronGeometry(0.05, 1),
    candles, flames, crystals,
  };
  return shared;
}

function Inst({ geo, material, matrices }) {
  const ref = useRef();
  useLayoutEffect(() => {
    matrices.forEach((m, i) => ref.current.setMatrixAt(i, m));
    ref.current.instanceMatrix.needsUpdate = true;
  }, [matrices]);
  return <instancedMesh ref={ref} args={[geo, material, matrices.length]} />;
}

export function Chandelier({ position, drop = 2, quality, scale = 1, on }) {
  const m = getMaterials();
  const g = useMemo(() => geos(quality === "high"), [quality]);
  const group = useRef();
  const glow = useRef();
  const flames = useRef();
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    group.current.rotation.y = Math.sin(t * 0.15 + position[2]) * 0.06;
    const lit = experience.intro.light * gateValue(on);
    glow.current.material.opacity = 0.75 * lit * (0.92 + 0.08 * Math.sin(t * 5 + position[2]));
    flames.current.visible = lit > 0.03;
  });
  return (
    <group position={position} scale={scale}>
      <group position={[0, 0.95, 0]}>
        <Chain length={drop} />
      </group>
      <group ref={group}>
        <mesh geometry={g.body} material={m.gold} castShadow />
        {RINGS.map(({ r, y }) => (
          <mesh key={r} geometry={g.ring} material={m.gold} position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[r, r, 1]} />
        ))}
        <Inst geo={g.candle} material={m.marble} matrices={g.candles} />
        <group ref={flames}>
          <Inst geo={g.flame} material={m.flame} matrices={g.flames} />
        </group>
        <Inst geo={g.crystal} material={m.crystal} matrices={g.crystals} />
        <sprite ref={glow} position={[0, 0.2, 0]} scale={[3.6, 3.6, 1]}>
          <spriteMaterial map={m.glow} color="#ffbe5c" transparent opacity={0} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
        </sprite>
      </group>
    </group>
  );
}
