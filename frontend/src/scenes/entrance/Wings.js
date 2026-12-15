import { useMemo } from "react";
import * as THREE from "three";
import { archHole, archTube, flutedColumn, balusterBase, mughalColumn, bracketGeometry } from "@/three/geometry";
import { getMaterials } from "@/three/materials";
import { ARCH, Parapet } from "./Facade";
import { Chhajja, Chhatri, MughalDome, Instanced } from "@/scenes/shared/Ornaments";

const o3 = new THREE.Object3D();
const at = (x, y, z, ry = 0) => {
  o3.position.set(x, y, z);
  o3.rotation.set(0, ry, 0);
  o3.updateMatrix();
  return o3.matrix.clone();
};

const WING = { W: 7, H: 9, depth: 0.9 };
const LOW = { y0: 0.7, half: 1.7, springH: 2.6, rise: 2.0 };
const UP = { y0: 5.9, half: 1.2, springH: 1.0, rise: 1.45 };

function Jharokha() {
  const m = getMaterials();
  const y = UP.y0;
  const h = UP.springH + UP.rise;
  const g = useMemo(() => ({ col: mughalColumn(h, 0.055, 16), br: bracketGeometry(0.55, 0.7, 0.14) }), [h]);
  const cols = useMemo(() => [-1.4, -0.47, 0.47, 1.4].map((x) => at(x, 0, 0.8)), []);
  const brs = useMemo(() => [-1.2, -0.4, 0.4, 1.2].map((x) => at(x, -0.14, 0)), []);
  return (
    <group position={[0, y, 0]}>
      <mesh position={[0, -0.07, 0.42]} material={m.marble} castShadow>
        <boxGeometry args={[3.1, 0.14, 0.95]} />
      </mesh>
      <Instanced geo={g.br} material={m.marble} matrices={brs} />
      <mesh position={[0, 0.22, 0.86]} material={m.jali}>
        <planeGeometry args={[2.9, 0.42]} />
      </mesh>
      <mesh position={[0, 0.45, 0.86]} material={m.marble}>
        <boxGeometry args={[3.0, 0.06, 0.08]} />
      </mesh>
      <Instanced geo={g.col} material={m.marble} matrices={cols} />
      <mesh position={[0, h + 0.05, 0.45]} rotation={[0, 0, Math.PI / 2]} scale={[0.55, 1, 1]} material={m.marble} castShadow>
        <cylinderGeometry args={[0.55, 0.55, 3.2, 48, 1, false, 0, Math.PI]} />
      </mesh>
      <mesh position={[0, h + 0.06, 0.45]} rotation={[0, 0, Math.PI / 2]} scale={[0.58, 1, 1]} material={m.gold}>
        <cylinderGeometry args={[0.56, 0.56, 0.06, 48, 1, true, 0, Math.PI]} />
      </mesh>
      <group position={[-1.75, h - 0.1, 0.9]}>
        <Chhajja length={3.5} y={0} depth={0.45} spacing={0.9} />
      </group>
    </group>
  );
}

function Wing({ side }) {
  const m = getMaterials();
  const g = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(-WING.W / 2, 0);
    s.lineTo(WING.W / 2, 0);
    s.lineTo(WING.W / 2, WING.H);
    s.lineTo(-WING.W / 2, WING.H);
    s.closePath();
    s.holes.push(archHole(0, LOW.y0, LOW.half, LOW.springH, LOW.rise, 5, 0.15));
    s.holes.push(archHole(0, UP.y0, UP.half, UP.springH, UP.rise, 5, 0.1));
    return {
      wall: new THREE.ExtrudeGeometry(s, { depth: WING.depth, bevelEnabled: true, bevelThickness: 0.04, bevelSize: 0.04, bevelSegments: 2, curveSegments: 32 }),
      t1: archTube(LOW.half + 0.18, LOW.y0 + LOW.springH, LOW.rise + 0.18, { radius: 0.06, z: 0.06, y0: LOW.y0 }),
      t2: archTube(UP.half + 0.15, UP.y0 + UP.springH, UP.rise + 0.15, { radius: 0.05, z: 0.06, y0: UP.y0 }),
      jali: (() => {
        const js = new THREE.Shape();
        js.moveTo(-LOW.half, LOW.y0);
        archHole(0, LOW.y0, LOW.half, LOW.springH, LOW.rise, 5, 0.15).getPoints().forEach((p) => js.lineTo(p.x, p.y));
        const jg = new THREE.ShapeGeometry(js, 32);
        const uv = jg.attributes.uv;
        for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 0.7, uv.getY(i) * 0.7);
        return jg;
      })(),
    };
  }, []);
  const x = side * (ARCH.W / 2 + WING.W / 2);
  return (
    <group position={[x, 0, -0.6]}>
      <mesh geometry={g.wall} material={m.sandstone} position={[0, 0, -WING.depth]} castShadow receiveShadow />
      <mesh geometry={g.t1} material={m.marble} />
      <mesh geometry={g.t2} material={m.marble} />
      <mesh geometry={g.jali} material={m.jali} position={[0, 0, -WING.depth * 0.45]} />
      {[-1, 1].map((k) => (
        <mesh key={k} position={[k * (WING.W / 2 - 0.28), WING.H / 2, 0.02]} material={m.marble} castShadow>
          <boxGeometry args={[0.36, WING.H, 0.12]} />
        </mesh>
      ))}
      <mesh position={[0, LOW.y0 - 0.3, 0.02]} material={m.marble}>
        <boxGeometry args={[WING.W, 0.16, 0.12]} />
      </mesh>
      <mesh position={[0, 4.5, -WING.depth - 0.05]} material={m.marbleDeep}>
        <planeGeometry args={[WING.W - 1, WING.H - 0.6]} />
      </mesh>
      <sprite position={[0, LOW.y0 + 0.5, -0.6]} scale={[1.4, 1.4, 1]}>
        <spriteMaterial map={m.glow} color="#ffb04a" transparent opacity={0.55} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
      </sprite>
      <mesh position={[0, LOW.y0 + 0.25, -0.6]} material={m.flame}>
        <sphereGeometry args={[0.07, 8, 6]} />
      </mesh>
      <mesh position={[0, WING.H - 0.1, 0.05]} material={m.marble}>
        <boxGeometry args={[WING.W + 0.2, 0.22, 0.4]} />
      </mesh>
      <group position={[-WING.W / 2, WING.H - 0.55, 0.05]}>
        <Chhajja length={WING.W} y={0} depth={0.75} spacing={1.0} material={m.sandstone} />
      </group>
      <Parapet width={WING.W} y={WING.H} z={0.05} material={m.sandstone} />
      <Jharokha />
      <Chhatri position={[side * 1.9, WING.H + 0.15, -0.6]} scale={0.9} />
    </group>
  );
}

export function Minaret({ x, z, h }) {
  const m = getMaterials();
  const g = useMemo(() => ({
    shaft: flutedColumn(0.42, 0.5, h, 16),
    base: balusterBase(0.75, 48),
    br: bracketGeometry(0.36, 0.45, 0.1),
  }), [h]);
  const rings = [];
  for (let y = 1.6; y < h - 0.5; y += 2.6) rings.push(y);
  const brs = useMemo(() => Array.from({ length: 12 }, (_, i) => {
    const a = (i / 12) * Math.PI * 2;
    return at(Math.sin(a) * 0.5, h - 0.02, Math.cos(a) * 0.5, a);
  }), [h]);
  return (
    <group position={[x, 0, z]}>
      <mesh position={[0, 0.6, 0]} material={m.sandstone} castShadow receiveShadow>
        <boxGeometry args={[1.35, 1.2, 1.35]} />
      </mesh>
      <mesh geometry={g.base} position={[0, 1.2, 0]} material={m.marble} castShadow />
      <mesh geometry={g.shaft} position={[0, h / 2 + 0.6, 0]} material={m.marble} castShadow receiveShadow />
      {rings.map((y) => (
        <mesh key={y} position={[0, y, 0]} material={m.sandstone}>
          <cylinderGeometry args={[0.53, 0.53, 0.14, 48]} />
        </mesh>
      ))}
      <Instanced geo={g.br} material={m.marble} matrices={brs} />
      <mesh position={[0, h, 0]} material={m.marble} castShadow>
        <cylinderGeometry args={[0.82, 0.6, 0.22, 48]} />
      </mesh>
      <Chhatri position={[0, h + 0.1, 0]} scale={0.68} />
    </group>
  );
}

export function Dome({ quality }) {
  return <MughalDome R={3.4} position={[0, ARCH.H, -7.5]} drumH={2} niches={16} quality={quality} />;
}

export function Wings() {
  const edge = ARCH.W / 2 + WING.W;
  return (
    <group>
      <Wing side={-1} />
      <Wing side={1} />
      <Minaret x={-(ARCH.W / 2 + 0.25)} z={0.3} h={12.6} />
      <Minaret x={ARCH.W / 2 + 0.25} z={0.3} h={12.6} />
      <Minaret x={-(edge + 0.2)} z={-0.4} h={10.6} />
      <Minaret x={edge + 0.2} z={-0.4} h={10.6} />
    </group>
  );
}
