import { useLayoutEffect, useMemo, useRef } from "react";
import { useGLTF } from "@react-three/drei";
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { getMaterials } from "@/three/materials";
import { getQuality } from "@/experience/device";
import { addWind } from "@/three/wind";

// Living lawn for the open courtyard floors: a ground surface densely planted with the supplied
// Poly Haven 3D assets (grass_bermuda_01 plants + moss_01 tufts). Moss gathers along stone edges
// (kerbs, walls, paths) and is scattered sparsely through the grass, like a real palace garden.
// Plants are merged into small clusters so a whole lawn area costs two instanced draw calls.

const URL = (n) => `${process.env.PUBLIC_URL || ""}/models/${n}.glb`;
export const LAWN_MODELS = { grass: URL("grass_bermuda_01"), moss: URL("moss_01") };
Object.values(LAWN_MODELS).forEach((u) => useGLTF.preload(u));

const LOW = getQuality() === "low";
const DENSITY = LOW ? { spacing: 0.62, plants: 12 } : { spacing: 0.42, plants: 22 };

function rng(seed) {
  let s = seed >>> 0 || 1;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
}

// Plant meshes from a GLB at their own origin (the file lays them out in a row), position/normal/uv only.
function plantParts(scene, skip = () => false) {
  const parts = [];
  let material = null;
  scene.traverse((o) => {
    if (!o.isMesh || skip(o.name)) return;
    const g = new THREE.BufferGeometry();
    ["position", "normal", "uv"].forEach((a) => o.geometry.attributes[a] && g.setAttribute(a, o.geometry.attributes[a]));
    g.setIndex(o.geometry.index);
    parts.push(g);
    material = material || o.material;
  });
  return { parts, material };
}

// One cluster: `n` randomly chosen plants scattered in a disc, random yaw and size.
function cluster(parts, n, radius, scale, seed) {
  const r = rng(seed);
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), p = new THREE.Vector3(), s = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0);
  const geos = [];
  for (let i = 0; i < n; i++) {
    const a = r() * Math.PI * 2, d = Math.sqrt(r()) * radius;
    const k = scale[0] + r() * (scale[1] - scale[0]);
    m.compose(p.set(Math.cos(a) * d, 0, Math.sin(a) * d), q.setFromAxisAngle(up, r() * Math.PI * 2), s.set(k, k * (0.85 + r() * 0.35), k));
    geos.push(parts[Math.floor(r() * parts.length)].clone().applyMatrix4(m));
  }
  const merged = mergeGeometries(geos, false);
  geos.forEach((g) => g.dispose());
  return merged;
}

const tuned = new WeakSet();
function tune(mat, color) {
  if (!mat || tuned.has(mat)) return mat;
  tuned.add(mat);
  mat.transparent = false;
  mat.alphaTest = 0.45;
  mat.side = THREE.DoubleSide;
  mat.color.set(color);
  mat.envMapIntensity = 0.45;
  return mat;
}

function useLawnKit() {
  const grass = useGLTF(LAWN_MODELS.grass);
  const moss = useGLTF(LAWN_MODELS.moss);
  return useMemo(() => {
    // lush lawn: medium / small / seedling plants (a few dead blades for natural variation)
    const g = plantParts(grass.scene, (n) => /flattened|single/.test(n));
    const mo = plantParts(moss.scene);
    return {
      grassGeo: cluster(g.parts, DENSITY.plants, 0.36, [3.0, 4.3], 11),
      mossGeo: cluster(mo.parts, LOW ? 14 : 24, 0.26, [2.4, 3.6], 23),
      grassMat: addWind(tune(g.material, "#eefbd6"), { amp: 0.6, speed: 1.3, flutter: 0.012 }),
      mossMat: addWind(tune(mo.material, "#cfe0a6"), { amp: 0.25, speed: 1.1 }),
    };
  }, [grass, moss]);
}

// Ground under the plants, UVs in metres (one texture tile per 3 m) so no area looks stretched.
const groundCache = new Map();
function groundGeo({ x0, x1, z0, z1 }) {
  const key = `${x1 - x0}|${z1 - z0}`;
  if (!groundCache.has(key)) {
    const g = new THREE.PlaneGeometry(x1 - x0, z1 - z0);
    const uv = g.attributes.uv;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, (uv.getX(i) * (x1 - x0)) / 3, (uv.getY(i) * (z1 - z0)) / 3);
    groundCache.set(key, g);
  }
  return groundCache.get(key);
}

const inside = (x, z, b) => x > b[0] && x < b[1] && z > b[2] && z < b[3];

// Scatter positions over one rectangle: jittered grid, skipping `avoid` boxes [x0, x1, z0, z1].
function scatter({ x0, x1, z0, z1 }, avoid, seed) {
  const r = rng(seed);
  const grass = [], moss = [];
  const o = new THREE.Object3D();
  const sp = DENSITY.spacing;
  for (let x = x0 + sp / 2; x < x1; x += sp)
    for (let z = z0 + sp / 2; z < z1; z += sp) {
      const px = x + (r() - 0.5) * sp * 0.9, pz = z + (r() - 0.5) * sp * 0.9;
      if (px < x0 || px > x1 || pz < z0 || pz > z1 || avoid.some((b) => inside(px, pz, b))) continue;
      const edge = Math.min(px - x0, x1 - px, pz - z0, z1 - pz);
      const isMoss = edge < 0.55 ? r() < 0.85 : r() < 0.12;
      o.position.set(px, 0, pz);
      o.rotation.set(0, r() * Math.PI * 2, 0);
      o.scale.setScalar(0.8 + r() * 0.45);
      o.updateMatrix();
      (isMoss ? moss : grass).push(o.matrix.clone());
    }
  return { grass, moss };
}

function Instances({ geo, material, matrices }) {
  const ref = useRef();
  useLayoutEffect(() => {
    if (!ref.current) return;
    matrices.forEach((mx, i) => ref.current.setMatrixAt(i, mx));
    ref.current.instanceMatrix.needsUpdate = true;
    ref.current.computeBoundingSphere();
  }, [matrices]);
  if (!matrices.length) return null;
  return <instancedMesh ref={ref} args={[geo, material, matrices.length]} receiveShadow />;
}

// rects: [{ x0, x1, z0, z1 }] in the parent's floor space (y = 0 is the floor).
// avoid: boxes to keep clear (hedges, fountains, stands, tree trunks).
export function Lawn({ rects, avoid = [], seed = 1 }) {
  const kit = useLawnKit();
  const m = getMaterials();
  const areas = useMemo(() => rects.map((rc, i) => ({ rc, ...scatter(rc, avoid, seed * 97 + i) })), [rects, avoid, seed]);
  return (
    <group>
      {areas.map(({ rc, grass, moss }, i) => (
        <group key={i}>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[(rc.x0 + rc.x1) / 2, 0.03, (rc.z0 + rc.z1) / 2]} geometry={groundGeo(rc)} material={m.lawnGround} receiveShadow />
          <Instances geo={kit.grassGeo} material={kit.grassMat} matrices={grass} />
          <Instances geo={kit.mossGeo} material={kit.mossMat} matrices={moss} />
        </group>
      ))}
    </group>
  );
}
