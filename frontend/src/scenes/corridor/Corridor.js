import { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { frameShape, archTube, flutedColumn, balusterBase, capital, swag } from "@/three/geometry";
import { getMaterials } from "@/three/materials";
import { ArcadeWall } from "@/scenes/shared/Arcade";
import { Chandelier } from "@/scenes/shared/Chandelier";
import { Lantern } from "@/scenes/entrance/Lanterns";
import { FloralSet } from "@/scenes/entrance/Florals";

export const CORRIDOR = { half: 4.2, z0: -2, len: 34, height: 8.6, bays: 6 };
const BAY = CORRIDOR.len / CORRIDOR.bays;
const OPEN = { half: 3.3, spring: 3.9, rise: 3.85 };
export const NICHE_Z = Array.from({ length: CORRIDOR.bays }, (_, i) => CORRIDOR.z0 - BAY * (i + 0.5));
export const CROSS_Z = Array.from({ length: CORRIDOR.bays - 1 }, (_, i) => CORRIDOR.z0 - BAY * (i + 1));
const CHANDELIER_Z = [NICHE_Z[0], NICHE_Z[2], NICHE_Z[4]];
const HANG_Z = [NICHE_Z[1], NICHE_Z[3], NICHE_Z[5]];

export const CORRIDOR_LIGHTS = [
  ...CHANDELIER_Z.map((z) => ({ p: [0, 6.2, z], c: "#ffc777", i: 22 })),
  ...HANG_Z.map((z) => ({ p: [0, 6.0, z], c: "#ffa63a", i: 12 })),
  ...NICHE_Z.flatMap((z) => [-1, 1].map((s) => ({ p: [s * 3.5, 1.4, z], c: "#ff9e3d", i: 6 }))),
];

const UPPER = { y0: 5.6, half: 0.95, springH: 0.8, rise: 1.15 };

function Inst({ geo, material, matrices }) {
  const ref = useRef();
  useLayoutEffect(() => {
    matrices.forEach((m, i) => ref.current.setMatrixAt(i, m));
    ref.current.instanceMatrix.needsUpdate = true;
  }, [matrices]);
  return <instancedMesh ref={ref} args={[geo, material, matrices.length]} />;
}

const mat = (x, y, z) => new THREE.Matrix4().makeTranslation(x, y, z);

function CrossArches() {
  const m = getMaterials();
  const g = useMemo(() => {
    const frame = new THREE.ExtrudeGeometry(frameShape(CORRIDOR.half * 2, CORRIDOR.height, OPEN.half, OPEN.spring, OPEN.rise, 7, 0.2), {
      depth: 0.6, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.03, bevelSegments: 1,
    });
    const trim = archTube(OPEN.half - 0.02, OPEN.spring, OPEN.rise, { cusps: 7, depth: 0.2, radius: 0.05 });
    const cx = OPEN.half + 0.42;
    return {
      frame, trim,
      shaft: flutedColumn(0.17, 0.19, 3.0, 10),
      base: balusterBase(0.3, 10),
      cap: capital(0.3, 10),
      frames: CROSS_Z.map((z) => mat(0, 0, z - 0.3)),
      trims: CROSS_Z.flatMap((z) => [mat(0, 0, z + 0.34), mat(0, 0, z - 0.34)]),
      shafts: CROSS_Z.flatMap((z) => [-1, 1].map((s) => mat(s * cx, 1.74, z + 0.5))),
      bases: CROSS_Z.flatMap((z) => [-1, 1].map((s) => mat(s * cx, 0, z + 0.5))),
      caps: CROSS_Z.flatMap((z) => [-1, 1].map((s) => mat(s * cx, 3.24, z + 0.5))),
    };
  }, []);
  return (
    <group>
      <Inst geo={g.frame} material={m.marble} matrices={g.frames} />
      <Inst geo={g.trim} material={m.gold} matrices={g.trims} />
      <Inst geo={g.shaft} material={m.marble} matrices={g.shafts} />
      <Inst geo={g.base} material={m.goldAntique} matrices={g.bases} />
      <Inst geo={g.cap} material={m.gold} matrices={g.caps} />
    </group>
  );
}

const V = (x, y, z) => new THREE.Vector3(x, y, z);

export function Corridor({ quality }) {
  const m = getMaterials();
  const { half, z0, len, height } = CORRIDOR;
  const flora = useMemo(
    () => ({
      strands: CROSS_Z.map((z) => swag(V(-3.05, 6.5, z + 0.42), V(3.05, 6.5, z + 0.42), 0.85, 40)),
      urns: NICHE_Z.flatMap((z) => [[-3.45, z], [3.45, z]]),
    }),
    []
  );
  const zc = z0 - len / 2;
  return (
    <group>
      <ArcadeWall length={len} bays={CORRIDOR.bays} height={height} upper={UPPER} on={["awaken", 0.6]} position={[-half - 0.6, 0, z0]} rotationY={Math.PI / 2} />
      <ArcadeWall length={len} bays={CORRIDOR.bays} height={height} upper={UPPER} on={["awaken", 0.68]} position={[half + 0.6, 0, z0 - len]} rotationY={-Math.PI / 2} />
      <CrossArches />
      <mesh position={[0, height, zc]} rotation={[Math.PI / 2, 0, 0]} material={m.ceiling}>
        <planeGeometry args={[half * 2, len]} />
      </mesh>
      <mesh position={[0, 0.012, zc]} rotation={[-Math.PI / 2, 0, 0]} material={m.rug}>
        <planeGeometry args={[2.4, len - 0.6]} />
      </mesh>
      {CHANDELIER_Z.map((z, i) => (
        <Chandelier key={z} position={[0, 6.0, z]} drop={1.6} quality={quality} on={["awaken", 0.65 + i * 0.1]} />
      ))}
      {HANG_Z.map((z, i) => (
        <Lantern key={z} position={[0, 6.6, z]} hang={2} seed={i * 3.1} glowScale={2.2} on={["awaken", 0.7 + i * 0.1]} />
      ))}
      <FloralSet strands={flora.strands} urns={flora.urns} perUrn={quality === "high" ? 90 : 60} seed={7} />
    </group>
  );
}
