import { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

// Natural foliage built from many irregular leaf clumps. Normals are blended between each clump
// and the whole crown, so canopies read soft and leafy instead of faceted cones.
const rng = (s) => () => ((s = (s * 16807) % 2147483647) / 2147483647);
const n3 = (x, y, z) => Math.sin(x * 3.1 + Math.sin(y * 2.3)) * Math.cos(z * 2.7 + Math.sin(x * 1.7)) * 0.5 + Math.sin(y * 5.3 + z * 4.1) * 0.25;

const GREENS = ["#2b4a2a", "#33562f", "#3c6034", "#27432a", "#456b3a"].map((c) => new THREE.Color(c));

function crown(seed, { height, radius, profile, clumps, trunk }) {
  const r = rng(seed);
  const parts = [];
  for (let i = 0; i < clumps; i++) {
    const t = Math.pow(r(), 0.85);
    const y = trunk + t * (height - trunk);
    const pr = profile(t) * radius;
    const a = r() * Math.PI * 2;
    const d = pr * (0.45 + r() * 0.5);
    const cx = Math.cos(a) * d, cz = Math.sin(a) * d;
    const cr = pr * (0.28 + r() * 0.22) + 0.06;
    const g = new THREE.IcosahedronGeometry(cr, 1);
    const p = g.attributes.position;
    const nrm = new THREE.Float32BufferAttribute(new Float32Array(p.count * 3), 3);
    const col = new THREE.Float32BufferAttribute(new Float32Array(p.count * 3), 3);
    const base = GREENS[Math.floor(r() * GREENS.length)].clone().offsetHSL((r() - 0.5) * 0.02, 0, (r() - 0.5) * 0.04);
    const v = new THREE.Vector3(), out = new THREE.Vector3(), axis = new THREE.Vector3();
    for (let k = 0; k < p.count; k++) {
      v.fromBufferAttribute(p, k);
      const disp = 1 + 0.42 * n3(v.x * 7 + seed, v.y * 7 + i, v.z * 7);
      v.multiplyScalar(disp);
      const wx = v.x + cx, wy = v.y + y, wz = v.z + cz;
      p.setXYZ(k, wx, wy, wz);
      out.copy(v).normalize();
      axis.set(wx, (wy - height * 0.55) * 0.35, wz).normalize();
      out.multiplyScalar(0.55).addScaledVector(axis, 0.45).normalize();
      nrm.setXYZ(k, out.x, out.y, out.z);
      const outer = Math.min(1, Math.hypot(wx, wz) / Math.max(0.2, pr));
      const lift = 0.62 + 0.38 * outer + 0.12 * t + 0.1 * n3(wx * 9, wy * 9, wz * 9);
      col.setXYZ(k, base.r * lift, base.g * lift, base.b * lift);
    }
    g.setAttribute("normal", nrm);
    g.setAttribute("color", col);
    parts.push(g);
  }
  const corePts = [];
  for (let k = 0; k <= 24; k++) {
    const t = k / 24;
    corePts.push(new THREE.Vector2(Math.max(0.01, profile(t) * radius * 0.48), trunk + t * (height - trunk) * 0.95));
  }
  const core = new THREE.LatheGeometry(corePts, 24).toNonIndexed();
  const cp = core.attributes.position;
  const cc = new Float32Array(cp.count * 3);
  const dark = GREENS[0];
  for (let k = 0; k < cp.count; k++) {
    const s = 1 + 0.08 * Math.sin(Math.atan2(cp.getZ(k), cp.getX(k)) * 5 + cp.getY(k) * 1.3);
    cp.setXYZ(k, cp.getX(k) * s, cp.getY(k), cp.getZ(k) * s);
    cc.set([dark.r * 0.5, dark.g * 0.5, dark.b * 0.5], k * 3);
  }
  core.setAttribute("color", new THREE.Float32BufferAttribute(cc, 3));
  core.computeVertexNormals();
  parts.push(core);
  const tr = new THREE.CylinderGeometry(radius * 0.06, radius * 0.11, trunk + 0.6, 10);
  tr.translate(0, (trunk + 0.6) / 2, 0);
  const tc = new THREE.Float32BufferAttribute(new Float32Array(tr.attributes.position.count * 3).fill(0.16), 3);
  tr.setAttribute("color", tc);
  parts.push(tr.toNonIndexed());
  parts.forEach((g) => g.deleteAttribute("uv"));
  return mergeGeometries(parts);
}

const cache = {};
const cypressGeo = (v) =>
  cache[`c${v}`] ||
  (cache[`c${v}`] = crown(11 + v * 37, {
    height: 4.6 + v * 0.45, radius: 0.72 + v * 0.06, clumps: 120, trunk: 0.35,
    profile: (t) => Math.pow(Math.sin(Math.min(1, t * 1.05 + 0.08) * Math.PI), 0.8) * (1 - t * 0.55),
  }));
const shrubGeo = (v) =>
  cache[`s${v}`] ||
  (cache[`s${v}`] = crown(91 + v * 53, {
    height: 0.95 + v * 0.12, radius: 0.62, clumps: 26, trunk: 0.05,
    profile: (t) => 0.55 + 0.45 * Math.sin(t * Math.PI),
  }));

let mat;
const foliageMat = () => mat || (mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.88, metalness: 0, envMapIntensity: 0.6 }));

function Group({ geo, spots, scaleJitter = 0.12, seed }) {
  const ref = useRef();
  useLayoutEffect(() => {
    const o = new THREE.Object3D();
    const r = rng(seed);
    spots.forEach(([x, z], i) => {
      o.position.set(x, 0, z);
      o.rotation.set(0, r() * Math.PI * 2, 0);
      const s = 1 + (r() - 0.5) * 2 * scaleJitter;
      o.scale.set(s, s * (1 + (r() - 0.5) * 0.1), s);
      o.updateMatrix();
      ref.current.setMatrixAt(i, o.matrix);
    });
    ref.current.instanceMatrix.needsUpdate = true;
    ref.current.computeBoundingSphere();
  }, [spots, scaleJitter, seed]);
  return <instancedMesh ref={ref} args={[geo, foliageMat(), spots.length]} castShadow receiveShadow />;
}

// Italian cypresses in three different growth forms, randomly rotated and scaled.
export function CypressRow({ spots }) {
  const split = useMemo(() => [0, 1, 2].map((v) => spots.filter((_, i) => i % 3 === v)), [spots]);
  return (
    <group>
      {split.map((s, v) => s.length > 0 && <Group key={v} geo={cypressGeo(v)} spots={s} seed={v * 7 + 3} />)}
    </group>
  );
}

export function ShrubRow({ spots }) {
  const split = useMemo(() => [0, 1].map((v) => spots.filter((_, i) => i % 2 === v)), [spots]);
  return (
    <group>
      {split.map((s, v) => s.length > 0 && <Group key={v} geo={shrubGeo(v)} spots={s} seed={v * 5 + 1} scaleJitter={0.2} />)}
    </group>
  );
}
