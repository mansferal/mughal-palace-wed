import * as THREE from "three";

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
  return new THREE.TubeGeometry(curve, 260, radius, 5, false);
}

export function onionDome(R, segments = 28) {
  const pts = [];
  const n = 26;
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const r = t < 0.55 ? R * (1 + 0.24 * Math.sin((Math.PI * t) / 0.55)) : R * Math.pow((1 - t) / 0.45, 1.7);
    pts.push(new THREE.Vector2(Math.max(r, 0.001), t * R * 1.75));
  }
  return new THREE.LatheGeometry(pts, segments);
}

export function lanternBody() {
  const prof = [
    [0.03, 0], [0.06, -0.06], [0.1, -0.13], [0.22, -0.3], [0.27, -0.48], [0.23, -0.66],
    [0.11, -0.78], [0.14, -0.83], [0.06, -0.92], [0.001, -1.0],
  ].map(([r, y]) => new THREE.Vector2(r, y));
  return new THREE.LatheGeometry(prof, 12);
}

export function urnBody() {
  const prof = [
    [0.001, 0], [0.32, 0], [0.34, 0.08], [0.2, 0.18], [0.24, 0.3], [0.42, 0.58], [0.44, 0.78],
    [0.34, 0.96], [0.3, 1.02], [0.38, 1.1], [0.36, 1.14],
  ].map(([r, y]) => new THREE.Vector2(r, y));
  return new THREE.LatheGeometry(prof, 16);
}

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
