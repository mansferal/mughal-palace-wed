import { useMemo } from "react";
import * as THREE from "three";
import { getMaterials, PAINT_ASPECT } from "@/three/materials";
import { Instanced } from "./Ornaments";

// Hand-painted floral artwork laid onto marble surfaces. Every piece is a flat, correctly
// proportioned quad sitting 6 mm proud of its wall (plus polygon offset), so the painting follows
// the surface exactly: no stretching, floating or z-fighting. One draw call per artwork per wall.

const unitPlane = new THREE.PlaneGeometry(1, 1);
const _p = new THREE.Vector3();
const _q = new THREE.Quaternion();
const _s = new THREE.Vector3();
const _e = new THREE.Euler();

// Matrix for one painting: centre (x, y, z), size w x h, optional yaw (faces +z by default).
export const paintAt = (x, y, z, w, h, yaw = 0) =>
  new THREE.Matrix4().compose(_p.set(x, y, z), _q.setFromEuler(_e.set(0, yaw, 0)), _s.set(w, h, 1));

// Half-width of a two-centred pointed arch `dy` metres above its springing line.
export function archHalfAt(half, rise, dy) {
  const c = (rise * rise - half * half) / (2 * half);
  const R = half + c;
  return Math.sqrt(Math.max(0, R * R - dy * dy)) - c;
}

export function Paintings({ kind, matrices }) {
  const m = getMaterials();
  if (!matrices?.length) return null;
  return <Instanced geo={unitPlane} material={m.paint[kind]} matrices={matrices} castShadow={false} />;
}

// Continuous floral border. UVs run in metres so the artwork keeps its true proportions on any
// length; the texture is mirror-repeated, so joins between repeats are invisible.
export function Frieze({ length, height, position, rotation }) {
  const m = getMaterials();
  const geo = useMemo(() => {
    const g = new THREE.PlaneGeometry(length, height);
    const uv = g.attributes.uv;
    const tiles = length / (height * PAINT_ASPECT.border);
    for (let i = 0; i < uv.count; i++) uv.setX(i, uv.getX(i) * tiles);
    return g;
  }, [length, height]);
  return <mesh geometry={geo} material={m.paint.border} position={position} rotation={rotation} receiveShadow />;
}

// Several identical friezes (e.g. both faces of every transverse arch) in one draw call.
export function FriezeSet({ length, height, matrices }) {
  const m = getMaterials();
  const geo = useMemo(() => {
    const g = new THREE.PlaneGeometry(length, height);
    const uv = g.attributes.uv;
    const tiles = length / (height * PAINT_ASPECT.border);
    for (let i = 0; i < uv.count; i++) uv.setX(i, uv.getX(i) * tiles);
    return g;
  }, [length, height]);
  return <Instanced geo={geo} material={m.paint.border} matrices={matrices} castShadow={false} />;
}
