import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

const smooth = (a, b, x) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

// Two-centred pointed Mughal arch, optionally multifoil (cusped). Left springing -> apex -> right springing.
export function archPoints(half, spring, rise, cusps = 0, depth = 0, seg = 56) {
  const c = (rise * rise - half * half) / (2 * half);
  const R = half + c;
  const ta = Math.acos(-c / R);
  const left = [];
  for (let i = 0; i <= seg; i++) {
    const u = i / seg;
    const th = Math.PI + (ta - Math.PI) * u;
    let r = R;
    if (cusps) r -= depth * (1 - Math.abs(Math.sin(cusps * Math.PI * u))) * smooth(0, 0.1, u) * (1 - smooth(0.86, 1, u));
    left.push(new THREE.Vector2(c + r * Math.cos(th), spring + r * Math.sin(th)));
  }
  const right = left.slice(0, -1).reverse().map((p) => new THREE.Vector2(-p.x, p.y));
  return [...left, ...right];
}

// Wall with an arched opening reaching the floor.
export function frameShape(W, H, half, spring, rise, cusps = 0, depth = 0) {
  const s = new THREE.Shape();
  s.moveTo(-W / 2, 0);
  s.lineTo(-W / 2, H);
  s.lineTo(W / 2, H);
  s.lineTo(W / 2, 0);
  s.lineTo(half, 0);
  archPoints(half, spring, rise, cusps, depth).reverse().forEach((p) => s.lineTo(p.x, p.y));
  s.lineTo(-half, 0);
  s.closePath();
  return s;
}

// Closed arch-shaped hole (blind niche) sitting at y0.
export function archHole(cx, y0, half, springH, rise, cusps = 0, depth = 0) {
  const p = new THREE.Path();
  p.moveTo(cx - half, y0);
  archPoints(half, y0 + springH, rise, cusps, depth).forEach((v) => p.lineTo(cx + v.x, v.y));
  p.lineTo(cx + half, y0);
  p.closePath();
  return p;
}

export function archTube(half, spring, rise, { cusps = 0, depth = 0, radius = 0.05, z = 0, y0 = 0 } = {}) {
  const pts = [new THREE.Vector3(-half, y0, z)];
  archPoints(half, spring, rise, cusps, depth).forEach((p) => pts.push(new THREE.Vector3(p.x, p.y, z)));
  pts.push(new THREE.Vector3(half, y0, z));
  const curve = new THREE.CatmullRomCurve3(pts, false, "catmullrom", 0.05);
  return new THREE.TubeGeometry(curve, 320, radius, 10, false);
}

// Mughal double-curvature (onion) dome: bulbous shoulder, recurved waist, pointed crown, subtle ribs.
export function onionDome(R, segments = 96, ribs = 0) {
  const pts = [];
  const n = 120;
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    let r;
    if (t < 0.08) r = R * (0.94 + 0.06 * (t / 0.08));
    else if (t < 0.56) r = R * (1 + 0.27 * Math.sin((Math.PI * (t - 0.08)) / 0.96));
    else {
      const u = (t - 0.56) / 0.44;
      r = R * 1.27 * Math.pow(1 - u, 1.35) * (1 - 0.18 * Math.sin(Math.PI * u) * u);
    }
    pts.push(new THREE.Vector2(Math.max(r, 0.001), t * R * 1.85));
  }
  const g = new THREE.LatheGeometry(pts, segments);
  if (ribs) {
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), z = p.getZ(i);
      const k = 1 + 0.012 * Math.pow(Math.abs(Math.cos((ribs / 2) * Math.atan2(z, x))), 6);
      p.setX(i, x * k);
      p.setZ(i, z * k);
    }
    g.computeVertexNormals();
  }
  return g;
}

const lathe2 = (prof, seg) => new THREE.LatheGeometry(prof.map(([r, y]) => new THREE.Vector2(Math.max(r, 0.001), y)), seg);

// Kalash finial: stacked bulbs, discs and a crescent-ready spire. Height ~= 2.2 * s.
export const kalash = (s = 1, seg = 32) =>
  lathe2(
    [[0, 0], [0.22, 0], [0.24, 0.05], [0.12, 0.12], [0.3, 0.32], [0.32, 0.42], [0.12, 0.6], [0.18, 0.64], [0.06, 0.7], [0.2, 0.86], [0.21, 0.95],
      [0.08, 1.1], [0.12, 1.14], [0.04, 1.2], [0.12, 1.34], [0.04, 1.48], [0.03, 2.0], [0.012, 2.2], [0, 2.22]].map(([r, y]) => [r * s, y * s]),
    seg
  );

// Carved Mughal column: lotus base, faceted fluted shaft, bell capital with abacus. Base at y=0.
export function mughalColumn(h, r = 0.2, seg = 24) {
  const base = lathe2([[0, 0], [r * 1.9, 0], [r * 1.9, r * 0.5], [r * 1.6, r * 0.7], [r * 1.75, r * 1.0], [r * 1.25, r * 1.5], [r * 1.35, r * 1.75], [r * 1.05, r * 2.1], [0, r * 2.1]], seg);
  const capH = r * 2.6;
  const shaftH = h - r * 2.1 - capH;
  const shaft = new THREE.CylinderGeometry(r, r * 1.08, shaftH, seg * 2, 8, true);
  const p = shaft.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), z = p.getZ(i), y = p.getY(i) / shaftH + 0.5;
    const flute = 1 - 0.07 * Math.pow(0.5 + 0.5 * Math.cos(16 * Math.atan2(z, x)), 2);
    const ring = 1 + 0.08 * Math.exp(-Math.pow((y - 0.12) * 40, 2)) + 0.08 * Math.exp(-Math.pow((y - 0.88) * 40, 2));
    p.setX(i, x * flute * ring);
    p.setZ(i, z * flute * ring);
  }
  shaft.translate(0, r * 2.1 + shaftH / 2, 0);
  shaft.computeVertexNormals();
  const cap = lathe2([[0, 0], [r * 1.1, 0], [r * 1.25, capH * 0.12], [r * 1.05, capH * 0.22], [r * 1.5, capH * 0.5], [r * 2.0, capH * 0.72],
    [r * 2.1, capH * 0.8], [r * 2.2, capH * 0.82], [r * 2.2, capH], [0, capH]], seg);
  cap.translate(0, h - capH, 0);
  return mergeGeometries([base.toNonIndexed(), shaft.toNonIndexed(), cap.toNonIndexed()]);
}

// S-curved stone bracket supporting a chhajja. Faces +z, top at y=0.
export function bracketGeometry(d = 0.7, h = 0.9, w = 0.18) {
  const s = new THREE.Shape();
  s.moveTo(0, 0);
  s.lineTo(d, 0);
  s.lineTo(d, -0.1);
  s.bezierCurveTo(d * 0.55, -0.12, d * 0.65, -h * 0.55, d * 0.3, -h * 0.6);
  s.bezierCurveTo(d * 0.1, -h * 0.62, d * 0.22, -h * 0.9, 0.06, -h);
  s.lineTo(0, -h);
  s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth: w, bevelEnabled: true, bevelThickness: 0.015, bevelSize: 0.015, bevelSegments: 2, curveSegments: 16 });
  g.translate(0, 0, -w / 2);
  g.rotateY(-Math.PI / 2);
  return g;
}

// Sloping chhajja (eave) profile extruded along +x for `len`. Wall face at z=0.
export function chhajjaGeometry(len, d = 1.0) {
  const s = new THREE.Shape();
  s.moveTo(0, 0);
  s.lineTo(0, 0.28);
  s.lineTo(d * 0.25, 0.3);
  s.lineTo(d, 0.02);
  s.lineTo(d, -0.06);
  s.lineTo(d * 0.95, -0.08);
  s.lineTo(0, 0.04);
  s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth: len, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.02, bevelSegments: 2 });
  g.rotateY(-Math.PI / 2);
  g.translate(len, 0, 0);
  return g;
}

// Single lotus petal (curved, pointed). Base at origin, tip along +y.
export function petalGeometry(w = 0.3, h = 0.6) {
  const g = new THREE.SphereGeometry(1, 16, 12, 0, Math.PI * 2, 0, Math.PI / 2);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    const t = y;
    const taper = Math.pow(1 - t, 0.6) * (1 - 0.3 * t);
    p.setXYZ(i, x * w * taper, t * h, z * w * 0.25 * taper + t * t * h * 0.25);
  }
  g.computeVertexNormals();
  return g;
}

// Lobed (scalloped) basin outline as a THREE.Shape: Mughal fountain plan.
export function lobedShape(R, lobes = 16, depth = 0.08, seg = 256) {
  const s = new THREE.Shape();
  for (let i = 0; i <= seg; i++) {
    const a = (i / seg) * Math.PI * 2;
    const r = R * (1 - depth * (1 - Math.pow(Math.abs(Math.cos((lobes / 2) * a)), 0.6)));
    if (i === 0) s.moveTo(Math.cos(a) * r, Math.sin(a) * r);
    else s.lineTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  return s;
}

export function lobedRing(R, wall = 0.3, h = 0.7, lobes = 16) {
  const outer = lobedShape(R, lobes);
  const hole = new THREE.Path(lobedShape(R - wall, lobes).getPoints(256).reverse());
  outer.holes.push(hole);
  const g = new THREE.ExtrudeGeometry(outer, { depth: h, bevelEnabled: true, bevelThickness: 0.05, bevelSize: 0.05, bevelSegments: 3, curveSegments: 64 });
  g.rotateX(-Math.PI / 2);
  return g;
}



export function lanternBody() {
  const prof = [
    [0.03, 0], [0.06, -0.06], [0.1, -0.13], [0.22, -0.3], [0.27, -0.48], [0.23, -0.66],
    [0.11, -0.78], [0.14, -0.83], [0.06, -0.92], [0.001, -1.0],
  ].map(([r, y]) => new THREE.Vector2(r, y));
  return new THREE.LatheGeometry(prof, 32);
}

export function urnBody() {
  const prof = [
    [0.001, 0], [0.32, 0], [0.34, 0.08], [0.2, 0.18], [0.24, 0.3], [0.42, 0.58], [0.44, 0.78],
    [0.34, 0.96], [0.3, 1.02], [0.38, 1.1], [0.36, 1.14],
  ].map(([r, y]) => new THREE.Vector2(r, y));
  return new THREE.LatheGeometry(prof, 32);
}

// Fluted (carved) column shaft.
export function flutedColumn(rTop, rBot, h, flutes = 12) {
  const g = new THREE.CylinderGeometry(rTop, rBot, h, flutes * 3, 1, true);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), z = p.getZ(i);
    const k = 1 - 0.08 * (0.5 + 0.5 * Math.cos(flutes * Math.atan2(z, x)));
    p.setX(i, x * k);
    p.setZ(i, z * k);
  }
  g.computeVertexNormals();
  return g;
}

const lathe = (prof, seg) => new THREE.LatheGeometry(prof.map(([r, y]) => new THREE.Vector2(Math.max(r, 0.001), y)), seg);

export const balusterBase = (s = 1, seg = 32) =>
  lathe([[0, 0], [1, 0], [1, 0.12], [0.82, 0.2], [0.95, 0.34], [0.7, 0.55], [0.6, 0.72], [0.62, 0.8], [0, 0.8]].map(([r, y]) => [r * s, y * s]), seg);

export const capital = (s = 1, seg = 32) =>
  lathe([[0, 0], [0.55, 0], [0.62, 0.12], [0.85, 0.3], [1, 0.42], [1, 0.5], [0, 0.5]].map(([r, y]) => [r * s, y * s]), seg);

export const fountainPedestal = () =>
  lathe([[0, 0], [0.9, 0], [0.92, 0.08], [0.86, 0.12], [0.88, 0.2], [0.6, 0.3], [0.55, 0.36], [0.62, 0.42], [0.42, 0.62], [0.36, 0.8], [0.4, 0.86],
    [0.31, 0.95], [0.29, 1.25], [0.34, 1.3], [0.3, 1.35], [0.5, 1.5], [0.52, 1.56], [0.25, 1.6], [0, 1.6]], 48);

export const bowl = (R, d = 0.35) =>
  lathe([[0, 0], [R * 0.2, 0], [R * 0.22, d * 0.08], [R * 0.5, d * 0.22], [R * 0.78, d * 0.5], [R * 0.95, d * 0.85], [R, d], [R * 1.05, d * 1.04],
    [R * 1.05, d * 1.14], [R * 1.0, d * 1.16], [R * 0.95, d * 1.08], [R * 0.66, d * 0.62], [0, d * 0.55]], 64);

export const lotusFinial = () =>
  lathe([[0, 0], [0.2, 0], [0.24, 0.05], [0.26, 0.12], [0.2, 0.22], [0.16, 0.3], [0.1, 0.38], [0.06, 0.45], [0.035, 0.55], [0.02, 0.62], [0, 0.66]], 32);

export const chandelierBody = () =>
  lathe([[0, -0.5], [0.08, -0.42], [0.16, -0.2], [0.22, 0.05], [0.14, 0.3], [0.1, 0.6], [0.16, 0.8], [0.05, 0.95], [0, 1]], 24);

export function swag(a, b, sag, n) {
  const pts = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const p = new THREE.Vector3().lerpVectors(a, b, t);
    p.y -= sag * 4 * t * (1 - t);
    pts.push(p);
  }
  return pts;
}

export function rng(seed) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
