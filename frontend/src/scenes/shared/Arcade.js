import { useLayoutEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { archHole, archTube } from "@/three/geometry";
import { getMaterials } from "@/three/materials";
import { gateValue } from "@/experience/store";

const LOW = { y0: 0.6, half: 1.5, springH: 2.7, rise: 2.0 };

function Instances({ geo, material, matrices }) {
  const ref = useRef();
  useLayoutEffect(() => {
    matrices.forEach((m, i) => ref.current.setMatrixAt(i, m));
    ref.current.instanceMatrix.needsUpdate = true;
  }, [matrices]);
  return <instancedMesh ref={ref} args={[geo, material, matrices.length]} />;
}

// A marble wall of blind cusped niches with gold trims and lamp glows. Local x: 0..length, faces +z.
export function ArcadeWall({ length, bays, height = 9, depth = 0.6, upper, lamps = true, open = false, lampColor = "#ffb04a", on, position, rotationY = 0 }) {
  const m = getMaterials();
  const bay = length / bays;
  const lampRef = useRef();
  useFrame(() => {
    if (lampRef.current) lampRef.current.material.opacity = 0.8 * gateValue(on);
  });
  const data = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(0, 0);
    s.lineTo(length, 0);
    s.lineTo(length, height);
    s.lineTo(0, height);
    s.closePath();
    const t1 = [], t2 = [], lampPos = [];
    const o = new THREE.Object3D();
    for (let i = 0; i < bays; i++) {
      const cx = (i + 0.5) * bay;
      s.holes.push(archHole(cx, LOW.y0, LOW.half, LOW.springH, LOW.rise, 5, 0.12));
      o.position.set(cx, 0, depth + 0.04);
      o.updateMatrix();
      t1.push(o.matrix.clone());
      if (upper) {
        s.holes.push(archHole(cx, upper.y0, upper.half, upper.springH, upper.rise, 5, 0.08));
        t2.push(o.matrix.clone());
      }
      lampPos.push(cx, LOW.y0 + 0.45, 0.25);
    }
    const lampGeo = new THREE.BufferGeometry();
    lampGeo.setAttribute("position", new THREE.Float32BufferAttribute(lampPos, 3));
    return {
      wall: new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.03, bevelSegments: 1 }),
      trim: archTube(LOW.half + 0.16, LOW.y0 + LOW.springH, LOW.rise + 0.16, { radius: 0.035, y0: LOW.y0 }),
      trimUp: upper && archTube(upper.half + 0.12, upper.y0 + upper.springH, upper.rise + 0.12, { radius: 0.03, y0: upper.y0 }),
      t1, t2, lampGeo,
    };
  }, [length, bays, height, depth, upper, bay]);
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <mesh geometry={data.wall} material={m.marble} />
      {!open && (
        <mesh position={[length / 2, height / 2, -0.03]} material={m.marbleDeep}>
          <planeGeometry args={[length, height]} />
        </mesh>
      )}
      <Instances geo={data.trim} material={m.gold} matrices={data.t1} />
      {upper && <Instances geo={data.trimUp} material={m.gold} matrices={data.t2} />}
      <mesh position={[length / 2, height - 0.1, depth + 0.12]} material={m.marble}>
        <boxGeometry args={[length, 0.24, 0.3]} />
      </mesh>
      <mesh position={[length / 2, height - 0.26, depth + 0.28]} material={m.gold}>
        <boxGeometry args={[length, 0.04, 0.03]} />
      </mesh>
      {lamps && !open && (
        <points ref={lampRef} geometry={data.lampGeo}>
          <pointsMaterial map={m.glow} color={lampColor} size={1.6} transparent opacity={0.8} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
        </points>
      )}
    </group>
  );
}
