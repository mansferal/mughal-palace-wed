import { Suspense, useLayoutEffect, useMemo, useRef } from "react";
import { Detailed, useGLTF } from "@react-three/drei";
import * as THREE from "three";
import { getQuality } from "@/experience/device";
import { addWind } from "@/three/wind";

// Professionally modelled CC0 assets (Poly Haven), optimised to GLB with meshopt geometry and WebP textures.
const URL = (n) => `${process.env.PUBLIC_URL || ""}/models/${n}.glb`;
export const MODELS = {
  diya: URL("brass_diya_lantern"), chandelier: URL("lantern_chandelier_01"), vase: URL("brass_vase_02"),
  treeFar: URL("tree_small_02_far"),
};
Object.values(MODELS).forEach((u) => useGLTF.preload(u));
// Full-detail tree streams in after the scene is visible (the far version stands in meanwhile).
const TREE_NEAR = URL("tree_small_02");

const parts = {};
// Flatten a GLB into [geometry, material, matrix] parts so many copies share GPU resources.
function useParts(url, tune) {
  const { scene } = useGLTF(url);
  return useMemo(() => {
    if (parts[url]) return parts[url];
    scene.updateMatrixWorld(true);
    const list = [];
    scene.traverse((o) => {
      if (!o.isMesh) return;
      tune?.(o.material);
      list.push({ geometry: o.geometry, material: o.material, matrix: o.matrixWorld.clone() });
    });
    parts[url] = list;
    return list;
  }, [scene, url, tune]);
}

function Parts({ list, cast = false }) {
  return list.map((p, i) => (
    <mesh key={i} geometry={p.geometry} material={p.material} matrixAutoUpdate={false} matrix={p.matrix} castShadow={cast} receiveShadow />
  ));
}

// Phones: the chandelier glass ships with KHR_materials_transmission, which makes three.js re-render
// the whole opaque palace into an extra transmission buffer every frame it is on screen. On the low
// tier it becomes ordinary translucent glass (visually near-identical at lantern scale).
const LOW = getQuality() === "low";
const tuneBrass = (mat) => {
  if (LOW && mat.transmission > 0) {
    mat.transmission = 0;
    mat.transparent = true;
    mat.opacity = Math.min(mat.opacity, 0.4);
  }
  if (mat.transparent) mat.depthWrite = false;
  mat.envMapIntensity = mat.transparent ? 1.2 : 1.1;
};

// Pierced brass and glass diya lantern. Hangs from y=0, ~1.06 m tall at scale 2.8.
export function DiyaLantern({ scale = 2.8 }) {
  const list = useParts(MODELS.diya, tuneBrass);
  return (
    <group position={[0, -0.381 * scale, 0]} scale={scale}>
      <Parts list={list} />
    </group>
  );
}

// Octagonal brass lantern-chandelier. Hangs from y=0, ~2.25 m tall at scale 2.6.
export function LanternChandelier({ scale = 2.6 }) {
  const list = useParts(MODELS.chandelier, tuneBrass);
  return (
    <group scale={scale}>
      <Parts list={list} cast />
    </group>
  );
}

// Hammered brass urns (modelled GLB), instanced: one draw per model part for all urns.
export function BrassUrns({ urns, y = 0.3, scale = 2.15 }) {
  const list = useParts(MODELS.vase, tuneBrass);
  const mats = useMemo(() => {
    const o = new THREE.Object3D();
    return urns.map(([x, z], i) => {
      o.position.set(x, y, z);
      o.rotation.set(0, i * 1.7, 0);
      o.scale.setScalar(scale);
      o.updateMatrix();
      return o.matrix.clone();
    });
  }, [urns, y, scale]);
  return list.map((p, i) => <UrnPart key={i} part={p} mats={mats} />);
}

function UrnPart({ part, mats }) {
  const ref = useRef();
  useLayoutEffect(() => {
    const t = new THREE.Matrix4();
    mats.forEach((m, i) => ref.current.setMatrixAt(i, t.multiplyMatrices(m, part.matrix)));
    ref.current.instanceMatrix.needsUpdate = true;
    ref.current.computeBoundingSphere();
  }, [mats, part]);
  return <instancedMesh ref={ref} args={[part.geometry, part.material, mats.length]} castShadow receiveShadow />;
}

// Supplied tree (Blender export of tree_small_02, original 4K maps resampled to WebP).
// Leaves use alpha clipping: crisp individual leaf shapes, depth-correct, no sorting artefacts.
const tuneTree = (mat) => {
  if (/lea/i.test(mat.name)) {
    mat.transparent = false;
    mat.alphaTest = 0.5;
    mat.depthWrite = true;
    mat.side = THREE.DoubleSide;
    mat.envMapIntensity = 0.55;
    // leaves sway and tremble in the night breeze (GPU, shared clock - see three/wind.js)
    addWind(mat, { amp: 0.009, base: 0.4, speed: 0.85, flutter: 0.006 });
  } else {
    mat.envMapIntensity = 0.5;
  }
};

function TreeFar() {
  return <Parts list={useParts(MODELS.treeFar, tuneTree)} cast />;
}
function TreeNear() {
  return <Parts list={useParts(TREE_NEAR, tuneTree)} cast />;
}

// One tree: full detail close to the camera, simplified version beyond `near` metres.
// Hysteresis stops the two versions swapping back and forth when the swaying camera hovers near `near`.
// Older devices keep the simplified version only.
export function SuppliedTree({ position, rotation = 0, scale = 1, detailed = true, near = 18 }) {
  return (
    <group position={position} rotation={[0, rotation, 0]} scale={scale}>
      {detailed ? (
        <Suspense fallback={<TreeFar />}>
          <Detailed distances={[0, near]} hysteresis={0.12}>
            <group><TreeNear /></group>
            <group><TreeFar /></group>
          </Detailed>
        </Suspense>
      ) : (
        <TreeFar />
      )}
    </group>
  );
}

export const DIYA_H = 0.381;
