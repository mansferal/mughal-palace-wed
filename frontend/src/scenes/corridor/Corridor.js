import { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { frameShape, archTube, archPoints, flutedColumn, balusterBase, capital, swag } from "@/three/geometry";
import { getMaterials } from "@/three/materials";
import { ArcadeWall } from "@/scenes/shared/Arcade";
import { Chandelier } from "@/scenes/shared/Chandelier";
import { Lantern } from "@/scenes/entrance/Lanterns";
import { FloralSet } from "@/scenes/entrance/Florals";
import { Paintings, FriezeSet, paintAt, archHalfAt } from "@/scenes/shared/Painted";

export const CORRIDOR = { half: 4.2, z0: -2, len: 34, height: 9.6, bays: 6, vault: 3.4 };
const BAY = CORRIDOR.len / CORRIDOR.bays;
const OPEN = { half: 3.3, spring: 4.6, rise: 4.3 };
const APEX = CORRIDOR.height + CORRIDOR.vault;
export const NICHE_Z = Array.from({ length: CORRIDOR.bays }, (_, i) => CORRIDOR.z0 - BAY * (i + 0.5));
export const CROSS_Z = Array.from({ length: CORRIDOR.bays - 1 }, (_, i) => CORRIDOR.z0 - BAY * (i + 1));
const CHANDELIER_Z = [NICHE_Z[0], NICHE_Z[2], NICHE_Z[4]];
const HANG_Z = [NICHE_Z[1], NICHE_Z[3], NICHE_Z[5]];

export const CORRIDOR_LIGHTS = [
  ...CHANDELIER_Z.map((z) => ({ p: [0, 6.9, z], c: "#ffc777", i: 24 })),
  ...HANG_Z.map((z) => ({ p: [0, 6.5, z], c: "#ffa63a", i: 13 })),
  ...NICHE_Z.flatMap((z) => [-1, 1].map((s) => ({ p: [s * 3.5, 1.4, z], c: "#ff9e3d", i: 6 }))),
];

const UPPER = { y0: 6.4, half: 0.95, springH: 1.0, rise: 1.2 };

function Inst({ geo, material, matrices }) {
  const ref = useRef();
  useLayoutEffect(() => {
    matrices.forEach((m, i) => ref.current.setMatrixAt(i, m));
    ref.current.instanceMatrix.needsUpdate = true;
  }, [matrices]);
  return <instancedMesh ref={ref} args={[geo, material, matrices.length]} />;
}

const mat = (x, y, z) => new THREE.Matrix4().makeTranslation(x, y, z);

// Painted decoration on both faces of each transverse arch: a floral roundel in each spandrel and a
// fine floral border along the top, just beneath the vault (the hall's ceiling border).
const FRIEZE = { len: CORRIDOR.half * 2 - 1.0, h: 0.34 };
function archPaint() {
  const face = 0.346;
  const ry = OPEN.spring + OPEN.rise * 0.7;
  const a = archHalfAt(OPEN.half, OPEN.rise, ry - OPEN.spring) + 0.25;
  const X = CORRIDOR.half - 0.12;
  const d = Math.min(1.2, X - a - 0.08);
  const fy = OPEN.spring + OPEN.rise + 0.32;
  const roundels = [], friezes = [];
  CROSS_Z.forEach((z) => {
    [[z + face, 0], [z - face, Math.PI]].forEach(([fz, yaw]) => {
      [-1, 1].forEach((s) => roundels.push(paintAt(s * (a + (X - a) / 2), ry, fz, d, d, yaw)));
      friezes.push(paintAt(0, fy, fz, 1, 1, yaw));
    });
  });
  return { roundels, friezes };
}

function CrossArches() {
  const m = getMaterials();
  const g = useMemo(() => {
    const frame = new THREE.ExtrudeGeometry(frameShape(CORRIDOR.half * 2, APEX + 0.3, OPEN.half, OPEN.spring, OPEN.rise, 7, 0.2), {
      depth: 0.6, bevelEnabled: true, bevelThickness: 0.04, bevelSize: 0.04, bevelSegments: 2, curveSegments: 32,
    });
    const trim = archTube(OPEN.half - 0.02, OPEN.spring, OPEN.rise, { cusps: 7, depth: 0.2, radius: 0.06 });
    const cx = OPEN.half + 0.42;
    return {
      frame, trim,
      shaft: flutedColumn(0.19, 0.21, OPEN.spring - 0.9, 16),
      base: balusterBase(0.32, 32),
      cap: capital(0.32, 32),
      frames: CROSS_Z.map((z) => mat(0, 0, z - 0.3)),
      trims: CROSS_Z.flatMap((z) => [mat(0, 0, z + 0.34), mat(0, 0, z - 0.34)]),
      shafts: CROSS_Z.flatMap((z) => [-1, 1].map((s) => mat(s * cx, (OPEN.spring - 0.9) / 2 + 0.24, z + 0.5))),
      bases: CROSS_Z.flatMap((z) => [-1, 1].map((s) => mat(s * cx, 0, z + 0.5))),
      caps: CROSS_Z.flatMap((z) => [-1, 1].map((s) => mat(s * cx, OPEN.spring - 0.66, z + 0.5))),
      ...archPaint(),
    };
  }, []);
  return (
    <group>
      <Inst geo={g.frame} material={m.marbleIvory} matrices={g.frames} />
      <Inst geo={g.trim} material={m.gold} matrices={g.trims} />
      <Inst geo={g.shaft} material={m.marbleIvory} matrices={g.shafts} />
      <Paintings kind="roundel" matrices={g.roundels} />
      <FriezeSet length={FRIEZE.len} height={FRIEZE.h} matrices={g.friezes} />
      <Inst geo={g.base} material={m.goldAntique} matrices={g.bases} />
      <Inst geo={g.cap} material={m.gold} matrices={g.caps} />
    </group>
  );
}

const V = (x, y, z) => new THREE.Vector3(x, y, z);

// Pointed barrel vault over the hall with gilded transverse ribs and ceiling roses.
function Vault() {
  const m = getMaterials();
  const { half, height, vault, z0, len } = CORRIDOR;
  const g = useMemo(() => {
    const outer = archPoints(half + 0.5, height, vault + 0.5, 0, 0, 64);
    const inner = archPoints(half, height, vault, 0, 0, 64).reverse();
    const s = new THREE.Shape();
    s.moveTo(outer[0].x, height - 0.2);
    outer.forEach((p) => s.lineTo(p.x, p.y));
    s.lineTo(half + 0.5, height - 0.2);
    s.lineTo(half, height - 0.2);
    inner.forEach((p) => s.lineTo(p.x, p.y));
    s.lineTo(-half, height - 0.2);
    s.closePath();
    return {
      shell: new THREE.ExtrudeGeometry(s, { depth: len, bevelEnabled: false, curveSegments: 48 }),
      rib: archTube(half - 0.02, height, vault - 0.02, { radius: 0.09, y0: height }),
      ribs: [z0 - 0.15, ...CROSS_Z, z0 - len + 0.15].map((z) => mat(0, 0, z)),
      roses: [...CHANDELIER_Z, ...HANG_Z].map((z) => mat(0, APEX - 0.06, z)),
      rose: new THREE.CylinderGeometry(0.62, 0.3, 0.12, 48),
    };
  }, [half, height, vault, z0, len]);
  return (
    <group>
      <mesh geometry={g.shell} position={[0, 0, z0 - len]} material={m.marbleIvory} receiveShadow />
      <Inst geo={g.rib} material={m.gold} matrices={g.ribs} />
      <Inst geo={g.rose} material={m.gold} matrices={g.roses} />
    </group>
  );
}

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
      <ArcadeWall length={len} bays={CORRIDOR.bays} height={height} upper={UPPER} stone="ivory" on={["awaken", 0.6]} position={[-half - 0.6, 0, z0]} rotationY={Math.PI / 2} />
      <ArcadeWall length={len} bays={CORRIDOR.bays} height={height} upper={UPPER} stone="ivory" on={["awaken", 0.68]} position={[half + 0.6, 0, z0 - len]} rotationY={-Math.PI / 2} />
      <CrossArches />
      <Vault />
      <mesh position={[0, 0.012, zc]} rotation={[-Math.PI / 2, 0, 0]} material={m.rug}>
        <planeGeometry args={[2.4, len - 0.6]} />
      </mesh>
      {CHANDELIER_Z.map((z, i) => (
        <Chandelier key={z} position={[0, 6.6, z]} drop={APEX - 6.6 - 0.95} quality={quality} on={["awaken", 0.65 + i * 0.1]} />
      ))}
      {HANG_Z.map((z, i) => (
        <Lantern key={z} position={[0, 7.2, z]} hang={APEX - 7.2} seed={i * 3.1} glowScale={2.2} on={["awaken", 0.7 + i * 0.1]} />
      ))}
      <FloralSet strands={flora.strands} urns={flora.urns} perUrn={90} seed={7} />
    </group>
  );
}
