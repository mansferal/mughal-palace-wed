import { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import {
  archPoints, archTube, onionDome, kalash, mughalColumn, bracketGeometry, chhajjaGeometry, petalGeometry,
  lotusFinial,
} from "@/three/geometry";
import { getMaterials } from "@/three/materials";

const o3 = new THREE.Object3D();
const mat4 = (x, y, z, ry = 0, s = 1, rx = 0) => {
  o3.position.set(x, y, z);
  o3.rotation.set(rx, ry, 0);
  o3.scale.setScalar(s);
  o3.updateMatrix();
  return o3.matrix.clone();
};

export function Instanced({ geo, material, matrices, castShadow = true }) {
  const ref = useRef();
  useLayoutEffect(() => {
    matrices.forEach((m, i) => ref.current.setMatrixAt(i, m));
    ref.current.instanceMatrix.needsUpdate = true;
    ref.current.computeBoundingSphere();
  }, [matrices]);
  return <instancedMesh ref={ref} args={[geo, material, matrices.length]} castShadow={castShadow} receiveShadow />;
}

const shared = {};
const once = (k, f) => shared[k] || (shared[k] = f());

// Sloping stone eave on carved brackets. Runs along +x from 0..length, wall face at z=0.
export function Chhajja({ length, y, z = 0, depth = 0.95, spacing = 1.1, material }) {
  const m = getMaterials();
  const eave = useMemo(() => chhajjaGeometry(length, depth), [length, depth]);
  const bracket = once("bracket", () => bracketGeometry(0.62, 0.8, 0.16));
  const mats = useMemo(() => {
    const n = Math.max(2, Math.round(length / spacing));
    return Array.from({ length: n }, (_, i) => mat4(((i + 0.5) / n) * length, 0, 0));
  }, [length, spacing]);
  return (
    <group position={[0, y, z]}>
      <mesh geometry={eave} material={material || m.marble} castShadow receiveShadow />
      <Instanced geo={bracket} material={material || m.marble} matrices={mats} />
    </group>
  );
}

// Lotus-bud merlons (kanguras) cresting a parapet, centred on x=0.
export function Merlons({ width, y, z = 0, step = 0.62, material }) {
  const m = getMaterials();
  const geo = once("merlon", () => {
    const g = new THREE.LatheGeometry(
      [[0.001, 0], [0.17, 0], [0.17, 0.12], [0.13, 0.16], [0.2, 0.3], [0.18, 0.42], [0.09, 0.56], [0.03, 0.66], [0.001, 0.7]].map(([r, h]) => new THREE.Vector2(r, h)),
      16
    );
    return g;
  });
  const mats = useMemo(() => {
    const n = Math.floor(width / step);
    return Array.from({ length: n }, (_, i) => mat4(-width / 2 + step / 2 + i * step, y, z));
  }, [width, y, z, step]);
  return <Instanced geo={geo} material={material || m.marble} matrices={mats} />;
}

// Slender engaged pinnacle (guldasta) ending in a lotus bud and kalash.
export function Guldasta({ position, h = 12, r = 0.16 }) {
  const m = getMaterials();
  const shaft = useMemo(() => mughalColumn(h, r, 24), [h, r]);
  const bud = once("bud", () => onionDome(0.24, 48, 16));
  const fin = once("kalashS", () => kalash(0.22, 24));
  return (
    <group position={position}>
      <mesh geometry={shaft} material={m.marble} castShadow receiveShadow />
      <mesh geometry={bud} position={[0, h, 0]} material={m.marble} castShadow />
      <mesh geometry={fin} position={[0, h + 0.42, 0]} material={m.gold} />
    </group>
  );
}

function PetalRing({ R, n = 24, y = 0, tilt = 0.5, scale = 1, inverted = false, material }) {
  const m = getMaterials();
  const geo = once("petal", () => petalGeometry(0.3, 0.6));
  const mats = useMemo(
    () =>
      Array.from({ length: n }, (_, i) => {
        const a = (i / n) * Math.PI * 2;
        o3.position.set(Math.cos(a) * R, y, Math.sin(a) * R);
        o3.rotation.set(0, 0, 0);
        o3.lookAt(Math.cos(a) * R * 3, y, Math.sin(a) * R * 3);
        o3.rotateX(inverted ? Math.PI - tilt : -tilt);
        o3.scale.setScalar(scale);
        o3.updateMatrix();
        return o3.matrix.clone();
      }),
    [R, n, y, tilt, scale, inverted]
  );
  return <Instanced geo={geo} material={material || m.marble} matrices={mats} />;
}

// Mughal dome: niched drum, lotus-petal base, ribbed double-curvature shell, inverted lotus crown, kalash.
export function MughalDome({ R, position, drumH = 2, niches = 16, quality = "high" }) {
  const m = getMaterials();
  const seg = quality === "high" ? 128 : 96;
  const g = useMemo(() => {
    const half = (Math.PI * R) / niches * 0.36;
    return {
      dome: onionDome(R, seg, 32),
      drum: new THREE.CylinderGeometry(R * 0.93, R * 0.96, drumH, seg, 1, true),
      niche: archTube(half, drumH * 0.45, half * 1.4, { cusps: 3, depth: half * 0.15, radius: 0.04, y0: drumH * 0.1 }),
      fin: kalash(R * 0.28, 32),
    };
  }, [R, drumH, niches, seg]);
  const nicheMats = useMemo(
    () => Array.from({ length: niches }, (_, i) => {
      const a = (i / niches) * Math.PI * 2;
      return mat4(Math.sin(a) * R * 0.95, 0, Math.cos(a) * R * 0.95, a);
    }),
    [R, niches]
  );
  const top = drumH + R * 1.85;
  return (
    <group position={position}>
      <mesh geometry={g.drum} position={[0, drumH / 2, 0]} material={m.marbleDeep} castShadow receiveShadow />
      <mesh position={[0, drumH, 0]} material={m.marble} castShadow>
        <cylinderGeometry args={[R * 1.04, R * 0.99, 0.18, seg]} />
      </mesh>
      <group position={[0, -drumH * 0.1 + 0.05, 0]}>
        <Instanced geo={g.niche} material={m.marble} matrices={nicheMats} />
      </group>
      <PetalRing R={R * 0.95} n={Math.round(R * 14)} y={drumH + 0.12} tilt={0.35} scale={R * 0.55} />
      <mesh geometry={g.dome} position={[0, drumH + 0.1, 0]} material={m.marble} castShadow receiveShadow />
      <PetalRing R={R * 0.13} n={12} y={top - R * 0.06} tilt={0.9} scale={R * 0.22} inverted />
      <mesh geometry={g.fin} position={[0, top - R * 0.05, 0]} material={m.gold} castShadow />
    </group>
  );
}

// Open domed kiosk on eight carved columns with a sloping eave.
export function Chhatri({ position, scale = 1 }) {
  const m = getMaterials();
  const g = once("chhatri", () => ({
    col: mughalColumn(1.25, 0.06, 16),
    dome: onionDome(0.78, 64, 16),
    eave: new THREE.CylinderGeometry(1.02, 1.32, 0.22, 48, 1, false),
    fin: kalash(0.22, 24),
    base: new THREE.CylinderGeometry(1.08, 1.14, 0.22, 48),
  }));
  const cols = useMemo(() => Array.from({ length: 8 }, (_, i) => {
    const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
    return mat4(Math.cos(a) * 0.82, 0.22, Math.sin(a) * 0.82);
  }), []);
  return (
    <group position={position} scale={scale}>
      <mesh geometry={g.base} position={[0, 0.11, 0]} material={m.marble} castShadow receiveShadow />
      <Instanced geo={g.col} material={m.marble} matrices={cols} />
      <mesh geometry={g.eave} position={[0, 1.55, 0]} material={m.marble} castShadow />
      <mesh position={[0, 1.72, 0]} material={m.marbleDeep}>
        <cylinderGeometry args={[0.86, 0.9, 0.16, 48]} />
      </mesh>
      <mesh geometry={g.dome} position={[0, 1.78, 0]} material={m.marble} castShadow />
      <mesh geometry={g.fin} position={[0, 1.78 + 0.78 * 1.85 - 0.04, 0]} material={m.gold} />
    </group>
  );
}

// Carved marble spandrels between an arch and its rectangular frame (alfiz). Faces +z.
export function Spandrels({ ax, top, half, spring, rise, z }) {
  const m = getMaterials();
  const geo = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(-ax, spring);
    s.lineTo(-ax, top);
    s.lineTo(ax, top);
    s.lineTo(ax, spring);
    s.lineTo(half, spring);
    archPoints(half, spring, rise, 0, 0, 64).reverse().forEach((p) => s.lineTo(p.x, p.y));
    s.closePath();
    const g = new THREE.ShapeGeometry(s, 64);
    const uv = g.attributes.uv;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 0.45, uv.getY(i) * 0.45);
    return g;
  }, [ax, top, half, spring, rise]);
  return <mesh geometry={geo} position={[0, 0, z]} material={m.carved} receiveShadow />;
}

// Fluted semi-dome hood filling the head of a deep iwan arch (open face toward +z).
export function Muqarnas({ half, spring, rise, depth = 1.2 }) {
  const m = getMaterials();
  const geo = useMemo(() => {
    const g = new THREE.SphereGeometry(1, 96, 32, Math.PI, Math.PI, 0, Math.PI / 2);
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
      const phi = Math.atan2(z, -x);
      const k = 1 - 0.06 * Math.pow(Math.abs(Math.sin(9 * phi)), 0.5) * (1 - y * 0.8);
      p.setXYZ(i, x * k * half, y * rise, z * k * depth);
    }
    g.computeVertexNormals();
    return g;
  }, [half, rise, depth]);
  const band = useMemo(() => {
    const g = new THREE.TorusGeometry(1, 0.05, 10, 96, Math.PI);
    g.rotateX(Math.PI / 2);
    g.scale(half, 1, depth);
    return g;
  }, [half, depth]);
  return (
    <group>
      <mesh geometry={geo} position={[0, spring, 0]} material={m.marbleDS} receiveShadow />
      <mesh geometry={band} position={[0, spring, 0]} rotation={[0, Math.PI, 0]} material={m.gold} />
    </group>
  );
}

// Interlocking gilded chain from y=0 up to y=length, ending in a ceiling cap (or wall bracket arm).
export function Chain({ length, arm = 0, cap = true }) {
  const m = getMaterials();
  const geo = once("link", () => new THREE.TorusGeometry(0.045, 0.012, 8, 20).scale(1, 1.45, 1));
  const mats = useMemo(() => {
    const n = Math.max(2, Math.round(length / 0.11));
    const step = length / n;
    return Array.from({ length: n }, (_, i) => {
      o3.position.set(0, (i + 0.5) * step, 0);
      o3.rotation.set(0, i % 2 ? Math.PI / 2 : 0, 0);
      o3.scale.setScalar(1);
      o3.updateMatrix();
      return o3.matrix.clone();
    });
  }, [length]);
  return (
    <group>
      <Instanced geo={geo} material={m.gold} matrices={mats} castShadow={false} />
      {cap && !arm && (
        <mesh position={[0, length, 0]} material={m.gold}>
          <cylinderGeometry args={[0.07, 0.2, 0.12, 32]} />
        </mesh>
      )}
      {arm !== 0 && (
        <group position={[0, length, 0]}>
          <mesh position={[arm * 0.45, 0.03, 0]} rotation={[0, 0, Math.PI / 2]} material={m.gold}>
            <cylinderGeometry args={[0.03, 0.03, 0.95, 12]} />
          </mesh>
          <mesh position={[arm * 0.7, -0.22, 0]} rotation={[0, 0, arm * 0.75]} material={m.gold}>
            <cylinderGeometry args={[0.018, 0.018, 0.65, 8]} />
          </mesh>
          <mesh position={[arm * 0.92, 0.03, 0]} material={m.gold}>
            <boxGeometry args={[0.06, 0.32, 0.22]} />
          </mesh>
          <mesh position={[0, 0.03, 0]} material={m.gold}>
            <sphereGeometry args={[0.05, 16, 12]} />
          </mesh>
        </group>
      )}
    </group>
  );
}

export function LotusCap({ position, scale = 1 }) {
  const m = getMaterials();
  const geo = once("lotusF", lotusFinial);
  return <mesh geometry={geo} position={position} scale={scale} material={m.gold} />;
}
