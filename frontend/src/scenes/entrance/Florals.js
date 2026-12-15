import { useMemo, useLayoutEffect, useRef } from "react";
import * as THREE from "three";
import { swag, rng, urnBody } from "@/three/geometry";
import { getMaterials } from "@/three/materials";
import { ARCH } from "./Facade";

const LEAF_COLORS = ["#0b5a3a", "#127a4d", "#0e6b44", "#1c8a58", "#0a4a31"].map((c) => new THREE.Color(c));
const BLOSSOM_COLORS = ["#fff4e2", "#f2de9c", "#e5c158", "#fffaf0"].map((c) => new THREE.Color(c));
const V = (x, y, z) => new THREE.Vector3(x, y, z);

export function buildEntranceStrands() {
  const h = ARCH.half, top = ARCH.H - 0.32;
  const s = [
    swag(V(-h + 0.2, 6.9, 0.3), V(h - 0.2, 6.9, 0.3), 1.1, 50),
    swag(V(-h + 0.2, 7.3, 0.25), V(0, 8.1, 0.25), 0.45, 24),
    swag(V(0, 8.1, 0.25), V(h - 0.2, 7.3, 0.25), 0.45, 24),
  ];
  [-1, 1].forEach((side) => {
    s.push(swag(V(side * (h + 0.18), 5.6, 0.22), V(side * (h + 0.18), 0.7, 0.22), 0, 40));
    s.push(swag(V(side * (h - 0.2), 6.9, 0.3), V(side * (h - 0.2), 5.4, 0.3), 0, 12));
  });
  [-5.6, -2.8, 0, 2.8].forEach((x) => s.push(swag(V(x, top, 0.38), V(x + 2.8, top, 0.38), 0.42, 22)));
  return s;
}

function buildInstances({ strands = [], urns = [], perUrn = 130, seed = 42 }) {
  const r = rng(seed);
  const leaves = [], blossoms = [];
  const o = new THREE.Object3D();
  const addLeaf = (p, spread, sc) => {
    o.position.set(p.x + (r() - 0.5) * spread, p.y + (r() - 0.5) * spread, p.z + (r() - 0.5) * spread * 0.6);
    o.rotation.set(r() * Math.PI, r() * Math.PI, r() * Math.PI);
    const k = sc * (0.8 + r() * 0.5);
    o.scale.set(k, k, k);
    o.updateMatrix();
    leaves.push([o.matrix.clone(), LEAF_COLORS[Math.floor(r() * LEAF_COLORS.length)]]);
  };
  const addBlossom = (p, spread, sc) => {
    o.position.set(p.x + (r() - 0.5) * spread, p.y + (r() - 0.5) * spread, p.z + 0.06);
    o.rotation.set(r() * 3, r() * 3, r() * 3);
    const k = sc * (0.7 + r() * 0.6);
    o.scale.set(k, k, k);
    o.updateMatrix();
    blossoms.push([o.matrix.clone(), BLOSSOM_COLORS[Math.floor(r() * BLOSSOM_COLORS.length)]]);
  };
  strands.forEach((pts) =>
    pts.forEach((p, i) => {
      for (let k = 0; k < 3; k++) addLeaf(p, 0.16, 1);
      if (i % 3 === 0) addBlossom(p, 0.1, 1);
    })
  );
  urns.forEach(([ux, uz]) => {
    const c = V(ux, 1.75, uz);
    for (let i = 0; i < perUrn; i++) {
      const dir = V(r() - 0.5, r() * 0.9 - 0.1, r() - 0.5).normalize();
      addLeaf(c.clone().addScaledVector(dir, 0.25 + r() * 0.4), 0.05, 1.5);
    }
    for (let i = 0; i < Math.round(perUrn / 6); i++) {
      const dir = V(r() - 0.5, r() * 0.8, r() - 0.5).normalize();
      addBlossom(c.clone().addScaledVector(dir, 0.55), 0.05, 1.6);
    }
  });
  return { leaves, blossoms };
}

function Instanced({ items, geo, material }) {
  const ref = useRef();
  useLayoutEffect(() => {
    items.forEach(([mat, col], i) => {
      ref.current.setMatrixAt(i, mat);
      ref.current.setColorAt(i, col);
    });
    ref.current.instanceMatrix.needsUpdate = true;
    if (ref.current.instanceColor) ref.current.instanceColor.needsUpdate = true;
  }, [items]);
  return <instancedMesh ref={ref} args={[geo, material, items.length]} />;
}

function UrnInstances({ urns, geo, base }) {
  const items = useMemo(() => {
    const o = new THREE.Object3D();
    return urns.map(([x, z]) => {
      o.position.set(x, base ? 0.15 : 0.3, z);
      o.updateMatrix();
      return [o.matrix.clone(), WHITE];
    });
  }, [urns, base]);
  const m = getMaterials();
  return <Instanced items={items} geo={geo} material={base ? m.marble : m.goldAntique} />;
}

const WHITE = new THREE.Color("#ffffff");
let floralGeos;
const getGeos = () => {
  if (floralGeos) return floralGeos;
  const leaf = new THREE.SphereGeometry(1, 6, 4);
  leaf.scale(0.05, 0.016, 0.1);
  floralGeos = { leaf, blossom: new THREE.IcosahedronGeometry(0.05, 0), urn: urnBody(), base: new THREE.BoxGeometry(0.95, 0.3, 0.95) };
  return floralGeos;
};

// Emerald garlands and gold urns of foliage; one draw call per element type.
export function FloralSet({ strands, urns = [], perUrn, seed }) {
  const m = getMaterials();
  const geos = getGeos();
  const data = useMemo(() => buildInstances({ strands, urns, perUrn, seed }), [strands, urns, perUrn, seed]);
  return (
    <group>
      <Instanced items={data.leaves} geo={geos.leaf} material={m.leaf} />
      <Instanced items={data.blossoms} geo={geos.blossom} material={m.blossom} />
      {urns.length > 0 && <UrnInstances urns={urns} geo={geos.urn} />}
      {urns.length > 0 && <UrnInstances urns={urns} geo={geos.base} base />}
    </group>
  );
}

const ENTRANCE_URNS = [[-4.6, 1.2], [4.6, 1.2]];

export function Florals() {
  const strands = useMemo(buildEntranceStrands, []);
  return <FloralSet strands={strands} urns={ENTRANCE_URNS} />;
}
