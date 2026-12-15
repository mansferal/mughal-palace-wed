import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { archHole, archTube, mughalColumn } from "@/three/geometry";
import { getMaterials } from "@/three/materials";
import { gateValue } from "@/experience/store";
import { Instanced, Chhajja, Merlons } from "./Ornaments";

const LOW = { y0: 0.6, half: 1.5, springH: 2.7, rise: 2.0 };
let colGeo;

// A wall of cusped arches with engaged carved columns, inlay trims, jali screens,
// a bracketed chhajja and merlon crest. Local x: 0..length, faces +z.
export function ArcadeWall({ length, bays, height = 9, depth = 0.6, upper, lamps = true, open = false, lampColor = "#ffb04a", on, position, rotationY = 0, stone = "sandstone" }) {
  const m = getMaterials();
  const wallMat = stone === "marble" ? m.marble : m.sandstone;
  const trimMat = stone === "marble" ? m.gold : m.marble;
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
    const t1 = [], t2 = [], lampPos = [], cols = [];
    const o = new THREE.Object3D();
    for (let i = 0; i <= bays; i++) {
      o.position.set(i * bay, 0, depth + 0.1);
      o.updateMatrix();
      cols.push(o.matrix.clone());
    }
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
    if (!colGeo) colGeo = mughalColumn(LOW.y0 + LOW.springH + LOW.rise * 0.6, 0.14, 20);
    return {
      wall: new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: true, bevelThickness: 0.04, bevelSize: 0.04, bevelSegments: 2, curveSegments: 24 }),
      trim: archTube(LOW.half + 0.16, LOW.y0 + LOW.springH, LOW.rise + 0.16, { radius: 0.05, y0: LOW.y0 }),
      trimUp: upper && archTube(upper.half + 0.12, upper.y0 + upper.springH, upper.rise + 0.12, { radius: 0.04, y0: upper.y0 }),
      t1, t2, lampGeo, cols: bay > 3.6 ? cols : [],
    };
  }, [length, bays, height, depth, upper, bay]);
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <mesh geometry={data.wall} material={wallMat} castShadow receiveShadow />
      {!open && (
        <mesh position={[length / 2, height / 2, -0.03]} material={m.marbleDeep} receiveShadow>
          <planeGeometry args={[length, height]} />
        </mesh>
      )}
      {upper && (
        <mesh position={[length / 2, upper.y0 + (upper.springH + upper.rise) / 2, depth * 0.45]} material={m.jali}>
          <planeGeometry args={[length, upper.springH + upper.rise + 0.2]} />
        </mesh>
      )}
      <Instanced geo={data.trim} material={trimMat} matrices={data.t1} castShadow={false} />
      {upper && <Instanced geo={data.trimUp} material={trimMat} matrices={data.t2} castShadow={false} />}
      {data.cols.length > 0 && <Instanced geo={colGeo} material={m.marble} matrices={data.cols} />}
      <mesh position={[length / 2, LOW.y0 - 0.25, depth + 0.04]} material={m.marble} receiveShadow>
        <boxGeometry args={[length, 0.14, 0.1]} />
      </mesh>
      <group position={[0, height - 0.75, depth]}>
        <Chhajja length={length} y={0} depth={0.8} spacing={1.15} material={m.marble} />
      </group>
      <mesh position={[length / 2, height - 0.1, depth / 2]} material={wallMat} castShadow>
        <boxGeometry args={[length, 0.24, depth + 0.3]} />
      </mesh>
      <group position={[length / 2, 0, depth / 2]}>
        <Merlons width={length} y={height + 0.02} material={wallMat} step={0.7} />
      </group>
      {lamps && !open && (
        <points ref={lampRef} geometry={data.lampGeo}>
          <pointsMaterial map={m.glow} color={lampColor} size={1.6} transparent opacity={0.8} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
        </points>
      )}
    </group>
  );
}
