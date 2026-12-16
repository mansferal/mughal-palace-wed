import { useLayoutEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Sparkles } from "@/scenes/shared/Sparkles";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three-stdlib";
import { lotusFinial, lobedRing, lobedShape } from "@/three/geometry";
import { getMaterials } from "@/three/materials";
import { experience, gateValue } from "@/experience/store";
import { ArcadeWall } from "@/scenes/shared/Arcade";
import { Fountain } from "@/scenes/shared/Fountain";
import { Chandelier } from "@/scenes/shared/Chandelier";
import { Lantern, Stand } from "@/scenes/entrance/Lanterns";
import { FloralSet } from "@/scenes/entrance/Florals";
import { CenterFacade } from "@/scenes/entrance/Facade";
import { SuppliedTree } from "@/scenes/shared/Models";
import { isOlderDevice } from "@/experience/device";

const OLDER = isOlderDevice();
import { Chhatri, Instanced } from "@/scenes/shared/Ornaments";
import { Lawn } from "@/scenes/shared/Lawn";
import { Fireflies } from "@/scenes/shared/Fireflies";
import { Covenant } from "@/scenes/story/StoryObjects";

export const COURT = { z0: -36, z1: -86, half: 15, fountainZ: -58, height: 9 };
const FZ = COURT.fountainZ;
const STANDS = [[-3, FZ + 6.5], [3, FZ + 6.5], [-3, -75.5], [3, -75.5]];

export const COURT_LIGHTS = [
  ...STANDS.map(([x, z], i) => ({ p: [x, 2.75, z], c: "#ffa63a", i: 14, on: ["awaken", 0.05 + i * 0.07] })),
  { p: [0, 1.6, FZ], c: "#ffb85a", i: 10, on: ["streams", 0.6] },
  { p: [0, 2.6, -71.5], c: "#ffd27a", i: 9, on: ["covenant", 0.1] },
  { p: [-1.25, 6.1, COURT.z1 - 0.6], c: "#ffa63a", i: 12, on: ["awaken", 0.4] },
  { p: [1.25, 6.1, COURT.z1 - 0.6], c: "#ffa63a", i: 12, on: ["awaken", 0.45] },
  { p: [0, 5.2, COURT.z1 - 2], c: "#ffc777", i: 26, on: ["awaken", 0.55] },
];

const UPPER = { y0: 5.8, half: 1.0, springH: 0.9, rise: 1.2 };

// Supplied tree_small_02 placements: mirrored garden composition with irregular offsets, kept clear of
// the fountain, the side fountains, the pavilion approach and the camera's orbit (x -11..-4, z -46..-66).
const TREES = (() => {
  const base = [
    [12.2, -40.6, 0.4, 1.0], [4.4, -39.8, 2.1, 0.88], [12.6, -53.2, 4.0, 0.95],
    [12.3, -64.8, 1.2, 1.08], [11.8, -79.6, 5.1, 0.92], [7.2, -82.6, 3.3, 1.02],
  ];
  const out = [];
  base.forEach(([x, z, r, s], i) => {
    out.push({ p: [x + (i % 2 ? 0.3 : -0.2), 0, z], r, s });
    out.push({ p: [-x + (i % 3 ? 0.25 : -0.35), 0, z + (i % 2 ? -0.6 : 0.5)], r: r + 2.4, s: s * (i % 2 ? 1.04 : 0.95) });
  });
  return out;
})();

const SIDE_FOUNTAINS = [[-7.6, -47], [7.6, -47], [-7.6, -71], [7.6, -71]];

// Low clipped box-hedge parterres (after the Rambagh Palace courtyard): a grid of hedge blocks in
// each garden bed, with clear cells around trees, side fountains, lamp stands and flower urns.
// Slim white-marble stepping paths through the lawns: central walk -> lamp stand -> side fountain ->
// arcade, in both garden beds on both sides. Hedge cells along them are left open.
// segment from a to b, trimmed by ra at a and rb at b (clear of stands / fountain basins)
const seg = ([ax, az], [bx, bz], ra, rb) => {
  const l = Math.hypot(bx - ax, bz - az), ux = (bx - ax) / l, uz = (bz - az) / l;
  return [[ax + ux * ra, az + uz * ra], [bx - ux * rb, bz - uz * rb]];
};
const PATH_SEGMENTS = [-1, 1].flatMap((s) =>
  [[STANDS[0][1], SIDE_FOUNTAINS[0][1]], [STANDS[2][1], SIDE_FOUNTAINS[2][1]]].flatMap(([sz, fz]) => [
    seg([s * 1.55, sz], [s * 3, sz], 0, 0.55),
    seg([s * 3, sz], [s * 7.6, fz], 0.6, 2.0),
    seg([s * 7.6, fz], [s * 14.7, fz], 2.0, 0),
  ])
);
const STONES = (() => {
  const out = [];
  const o = new THREE.Object3D();
  let k = 0;
  PATH_SEGMENTS.forEach(([[ax, az], [bx, bz]]) => {
    const len = Math.hypot(bx - ax, bz - az);
    const n = Math.max(1, Math.round(len / 0.62));
    const yaw = Math.atan2(bx - ax, bz - az);
    for (let i = 0; i <= n; i++) {
      const t = n ? i / n : 0;
      const j = Math.sin(++k * 12.9898) * 0.5;
      o.position.set(ax + (bx - ax) * t + Math.cos(yaw) * j * 0.08, 0.045, az + (bz - az) * t - Math.sin(yaw) * j * 0.08);
      o.rotation.set(0, yaw + Math.PI / 2 + j * 0.18, 0);
      o.scale.set(0.62 + j * 0.06, 0.06, 0.42 + j * 0.04);
      o.updateMatrix();
      out.push(o.matrix.clone());
    }
  });
  return out;
})();
const stoneGeo = new RoundedBoxGeometry(1, 1, 1, 2, 0.18);

const KEEP_CLEAR = [
  ...PATH_SEGMENTS.flatMap(([[ax, az], [bx, bz]]) => {
    const n = Math.ceil(Math.hypot(bx - ax, bz - az) / 0.5);
    return Array.from({ length: n + 1 }, (_, i) => [ax + ((bx - ax) * i) / n, az + ((bz - az) * i) / n, 0.42]);
  }),
  ...TREES.map((t) => [t.p[0], t.p[2], 1.5]),
  ...SIDE_FOUNTAINS.map(([x, z]) => [x, z, 2.5]),
  ...STANDS.map(([x, z]) => [x, z, 1.2]),
  [-6.2, FZ + 3, 1.6], [6.2, FZ + 3, 1.6], [-4.6, COURT.z1 + 2.2, 1.6], [4.6, COURT.z1 + 2.2, 1.6],
];
const HEDGE = { w: 2.5, d: 2.1, h: 0.5, gap: 0.5 };
const HEDGES = (() => {
  const out = [];
  const o = new THREE.Object3D();
  const beds = [[(COURT.z0 - 1.5 + FZ + 0.7) / 2, COURT.z0 - 1.5 - FZ - 0.7], [(FZ - 0.7 + COURT.z1 + 1.5) / 2, FZ - 0.7 - COURT.z1 - 1.5]];
  const W = 12.4 - 0.9;
  const nx = Math.floor((W + HEDGE.gap) / (HEDGE.w + HEDGE.gap));
  [-1, 1].forEach((s) =>
    beds.forEach(([zc, d]) => {
      const D = d - 0.9;
      const nz = Math.floor((D + HEDGE.gap) / (HEDGE.d + HEDGE.gap));
      const bw = (W - (nx - 1) * HEDGE.gap) / nx;
      const bd = (D - (nz - 1) * HEDGE.gap) / nz;
      for (let i = 0; i < nx; i++)
        for (let k = 0; k < nz; k++) {
          const x = s * 7.6 - W / 2 + bw / 2 + i * (bw + HEDGE.gap);
          const z = zc - D / 2 + bd / 2 + k * (bd + HEDGE.gap);
          if (KEEP_CLEAR.some(([cx, cz, r]) => Math.abs(cx - x) < bw / 2 + r && Math.abs(cz - z) < bd / 2 + r)) continue;
          o.position.set(x, HEDGE.h / 2 + 0.04, z);
          o.scale.set(bw, HEDGE.h, bd);
          o.updateMatrix();
          out.push(o.matrix.clone());
        }
    })
  );
  return out;
})();
const hedgeGeo = new RoundedBoxGeometry(1, 1, 1, 3, 0.14);

// Open courtyard floor = living grass & moss lawn (not marble): inside every garden bed, the
// strips between the beds and the arcades, and the bands in front of both gates. The water
// channels, their marble kerbs and the walkways beside them stay stone.
const LAWN_RECTS = (() => {
  const out = [];
  const beds = [[COURT.z0 - 1.5, FZ + 0.7], [FZ - 0.7, COURT.z1 + 1.5]];
  [-1, 1].forEach((s) => {
    const span = (a, b) => (s > 0 ? [a, b] : [-b, -a]);
    beds.forEach(([zt, zb]) => {
      const [x0, x1] = span(1.54, 13.66);
      out.push({ x0, x1, z0: zb + 0.14, z1: zt - 0.14 });
    });
    const [mx0, mx1] = span(13.94, 14.9);
    out.push({ x0: mx0, x1: mx1, z0: FZ + 0.85, z1: COURT.z0 - 0.2 }, { x0: mx0, x1: mx1, z0: COURT.z1 + 0.2, z1: FZ - 0.85 });
    const [gx0, gx1] = span(2.1, 13.94);
    out.push({ x0: gx0, x1: gx1, z0: COURT.z0 - 1.36, z1: COURT.z0 - 0.2 }, { x0: gx0, x1: gx1, z0: COURT.z1 + 0.2, z1: COURT.z1 + 1.36 });
  });
  return out;
})();
const box = (x, z, hx, hz) => [x - hx, x + hx, z - hz, z + hz];

// Low beds of dusty-pink (and a few deep-red) roses lining every hedge face that borders a walk:
// they fill the narrow strip between the parterre hedges and the marble bed kerbs.
const BEDS = LAWN_RECTS.slice(0, 2).concat(LAWN_RECTS.slice(6, 8));
const ROSES = (() => {
  const bushes = [], blooms = [], colors = [];
  const o = new THREE.Object3D();
  const pink = [new THREE.Color("#d9939f"), new THREE.Color("#e3a6ae"), new THREE.Color("#c97f8d"), new THREE.Color("#a3333f")];
  let k = 0;
  const rnd = () => ((Math.sin(++k * 78.233) * 43758.5453) % 1 + 1) % 1;
  const add = (x, z) => {
    o.position.set(x, 0.1, z);
    o.rotation.set(0, rnd() * 6.28, 0);
    o.scale.set(0.16 + rnd() * 0.04, 0.12 + rnd() * 0.04, 0.16 + rnd() * 0.04);
    o.updateMatrix();
    bushes.push(o.matrix.clone());
    for (let b = 0; b < 5; b++) {
      const a = rnd() * 6.28, r = 0.05 + rnd() * 0.08;
      o.position.set(x + Math.cos(a) * r, 0.17 + rnd() * 0.08, z + Math.sin(a) * r);
      o.rotation.set(rnd(), rnd() * 6.28, rnd());
      o.scale.setScalar(0.042 + rnd() * 0.02);
      o.updateMatrix();
      blooms.push(o.matrix.clone());
      colors.push(rnd() < 0.18 ? pink[3] : pink[Math.floor(rnd() * 3)]);
    }
  };
  HEDGES.forEach((mx) => {
    const p = new THREE.Vector3(), q = new THREE.Quaternion(), sc = new THREE.Vector3();
    mx.decompose(p, q, sc);
    const bed = BEDS.find((b) => p.x > b.x0 && p.x < b.x1 && p.z > b.z0 && p.z < b.z1);
    if (!bed) return;
    const hx = sc.x / 2, hz = sc.z / 2;
    const faces = [
      [p.x - hx - bed.x0, (g) => [p.x - hx - g / 2, null]], [bed.x1 - p.x - hx, (g) => [p.x + hx + g / 2, null]],
      [p.z - hz - bed.z0, (g) => [null, p.z - hz - g / 2]], [bed.z1 - p.z - hz, (g) => [null, p.z + hz + g / 2]],
    ];
    faces.forEach(([gap, at]) => {
      if (gap < 0.2 || gap > 0.75) return;
      const [fx, fz] = at(gap);
      const along = fx === null ? sc.x : sc.z;
      const n = Math.max(2, Math.floor(along / 0.34));
      for (let i = 0; i < n; i++) {
        const t = (i + 0.5) / n - 0.5;
        add(fx === null ? p.x + t * along : fx, fz === null ? p.z + t * along : fz);
      }
    });
  });
  return { bushes, blooms, colors };
})();
const bushGeo = new THREE.IcosahedronGeometry(1, 2);
// cupped bloom: a flattened sphere reads as an open rose head at garden scale
const bloomGeo = new THREE.SphereGeometry(1, 10, 7).scale(1, 0.7, 1);

function RoseBeds() {
  const m = getMaterials();
  const ref = useRef();
  useLayoutEffect(() => {
    ROSES.blooms.forEach((mx, i) => {
      ref.current.setMatrixAt(i, mx);
      ref.current.setColorAt(i, ROSES.colors[i]);
    });
    ref.current.instanceMatrix.needsUpdate = true;
    ref.current.instanceColor.needsUpdate = true;
    ref.current.computeBoundingSphere();
  }, []);
  return (
    <group>
      <Instanced geo={bushGeo} material={m.roseLeaf} matrices={ROSES.bushes} />
      <instancedMesh ref={ref} args={[bloomGeo, m.roseBloom, ROSES.blooms.length]} castShadow receiveShadow />
    </group>
  );
}
const LAWN_AVOID = [
  ...HEDGES.map((mx) => {
    const p = new THREE.Vector3(), q = new THREE.Quaternion(), sc = new THREE.Vector3();
    mx.decompose(p, q, sc);
    return box(p.x, p.z, sc.x / 2 + 0.05, sc.z / 2 + 0.05);
  }),
  ...TREES.map((t) => box(t.p[0], t.p[2], 0.35, 0.35)),
  ...STONES.map((mx) => box(mx.elements[12], mx.elements[14], 0.3, 0.3)),
  ...SIDE_FOUNTAINS.map(([x, z]) => box(x, z, 2.3, 2.3)),
  ...STANDS.map(([x, z]) => box(x, z, 0.5, 0.5)),
  ...[[-6.2, FZ + 3], [6.2, FZ + 3], [-4.6, COURT.z1 + 2.2], [4.6, COURT.z1 + 2.2]].map(([x, z]) => box(x, z, 0.7, 0.7)),
];

function SideFountain({ position, delay }) {
  const m = getMaterials();
  const jet = useRef();
  const g = useMemo(() => {
    const w = new THREE.ShapeGeometry(lobedShape(1.02, 8), 48);
    w.rotateX(-Math.PI / 2);
    return { rim: lobedRing(1.2, 0.2, 0.42, 8), water: w, ped: lotusFinial() };
  }, []);
  useFrame(() => {
    const v = gateValue(["awaken", delay]);
    jet.current.visible = v > 0.02;
    jet.current.scale.set(1, Math.max(0.01, v), 1);
  });
  return (
    <group position={position}>
      <mesh geometry={g.rim} material={m.marble} castShadow receiveShadow />
      <mesh position={[0, 0.17, 0]} material={m.marbleDeep}>
        <cylinderGeometry args={[1.0, 1.0, 0.34, 48]} />
      </mesh>
      <mesh geometry={g.water} position={[0, 0.36, 0]} material={m.water} />
      <mesh geometry={g.ped} position={[0, 0.3, 0]} scale={0.8} material={m.marble} />
      <group ref={jet}>
        <mesh position={[0, 1.05, 0]} material={m.waterSheet}>
          <cylinderGeometry args={[0.025, 0.08, 1.1, 16, 1, true]} />
        </mesh>
        <Sparkles count={14} scale={[0.6, 1.3, 0.6]} position={[0, 1.2, 0]} size={1.5} speed={0.9} color="#e6f5ff" opacity={0.6} />
      </group>
    </group>
  );
}

// Scene 4: two streams flow from opposite walls and meet at the central fountain.
function Streams() {
  const m = getMaterials();
  const g = useMemo(() => {
    const mat = m.stream;
    const mk = (dir) => {
      const p = new THREE.PlaneGeometry(10.1, 1.3, 1, 1);
      p.translate(dir * 5.05, 0, 0);
      return p;
    };
    const diyas = new THREE.BufferGeometry();
    diyas.setAttribute("position", new THREE.Float32BufferAttribute(new Float32Array(30), 3));
    return { mat, left: mk(1), right: mk(-1), diyas, lotus: lotusFinial() };
  }, [m]);
  const refs = useRef({});
  useFrame(() => {
    const v = experience.story.streams;
    refs.current.l.scale.x = Math.max(0.001, v);
    refs.current.r.scale.x = Math.max(0.001, v);
    refs.current.sl.visible = refs.current.sr.visible = v > 0.01;
    const pos = g.diyas.attributes.position;
    for (let k = 0; k < 5; k++) {
      const f = Math.max(0, Math.min(1, v * 1.05 - k * 0.12)) * 10.1;
      pos.setXYZ(k, -14 + f, 0.12, FZ + (k % 2 ? 0.25 : -0.25));
      pos.setXYZ(k + 5, 14 - f, 0.12, FZ + (k % 2 ? -0.25 : 0.25));
    }
    pos.needsUpdate = true;
    refs.current.d.material.opacity = v > 0.02 ? 0.9 : 0;
  });
  return (
    <group>
      <mesh ref={(el) => (refs.current.l = el)} geometry={g.left} material={g.mat} position={[-14, 0.05, FZ]} rotation={[-Math.PI / 2, 0, 0]} />
      <mesh ref={(el) => (refs.current.r = el)} geometry={g.right} material={m.streamR} position={[14, 0.05, FZ]} rotation={[-Math.PI / 2, 0, 0]} />
      {[-1, 1].map((s) => (
        <group key={s} position={[s * 14.6, 1.5, FZ]}>
          <mesh geometry={g.lotus} rotation={[0, 0, s * Math.PI / 2]} material={m.gold} />
          <mesh ref={(el) => (refs.current[s < 0 ? "sl" : "sr"] = el)} position={[-s * 0.35, -0.75, 0]} rotation={[0, Math.PI / 2, 0]} material={m.waterSheet}>
            <planeGeometry args={[0.5, 1.5]} />
          </mesh>
        </group>
      ))}
      <points ref={(el) => (refs.current.d = el)} geometry={g.diyas}>
        <pointsMaterial map={m.glow} color="#ffb04a" size={0.9} transparent opacity={0} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
      </points>
    </group>
  );
}

function Gardens() {
  const m = getMaterials();
  const len = COURT.z0 - COURT.z1 - 2;
  const zMid = (COURT.z0 + COURT.z1) / 2;
  const quads = [
    [7.6, (COURT.z0 - 1.5 + FZ + 0.7) / 2, COURT.z0 - 1.5 - FZ - 0.7],
    [7.6, (FZ - 0.7 + COURT.z1 + 1.5) / 2, FZ - 0.7 - COURT.z1 - 1.5],
  ];
  return (
    <group>
      <mesh position={[0, 0.03, zMid]} rotation={[-Math.PI / 2, 0, 0]} material={m.water}>
        <planeGeometry args={[1.3, len]} />
      </mesh>
      <mesh position={[0, 0.03, FZ]} rotation={[-Math.PI / 2, 0, 0]} material={m.grass} visible={false}>
        <planeGeometry args={[28, 1.3]} />
      </mesh>
      {[-1, 1].map((s) => (
        <group key={s}>
          <mesh position={[s * 0.75, 0.09, zMid]} material={m.marbleIvory} receiveShadow>
            <boxGeometry args={[0.2, 0.18, len]} />
          </mesh>
          <mesh position={[0, 0.09, FZ + s * 0.75]} material={m.marbleIvory} receiveShadow>
            <boxGeometry args={[28, 0.18, 0.2]} />
          </mesh>
          {quads.map(([x, z, d]) => (
            <group key={z}>
              {[-1, 1].map((k) => (
                <mesh key={`x${k}`} position={[s * x + k * 6.2, 0.11, z]} material={m.marbleIvory} castShadow receiveShadow>
                  <boxGeometry args={[0.28, 0.22, d + 0.28]} />
                </mesh>
              ))}
              {[-1, 1].map((k) => (
                <mesh key={`z${k}`} position={[s * x, 0.11, z + k * d / 2]} material={m.marbleIvory} castShadow receiveShadow>
                  <boxGeometry args={[12.4, 0.22, 0.28]} />
                </mesh>
              ))}
            </group>
          ))}
        </group>
      ))}
    </group>
  );
}

// Warm lights set along the edges of the water channels, like the lit channel in the photo.
function ChannelLights() {
  const m = getMaterials();
  const ref = useRef();
  const geo = useMemo(() => {
    const pts = [];
    for (let z = COURT.z0 - 1.4; z > COURT.z1 + 1.4; z -= 1.6) if (Math.abs(z - FZ) > 4.2) pts.push(-0.5, 0.07, z, 0.5, 0.07, z);
    for (let x = 4.2; x < 14; x += 1.6) [-1, 1].forEach((s) => pts.push(s * x, 0.07, FZ - 0.5, s * x, 0.07, FZ + 0.5));
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pts, 3));
    return g;
  }, []);
  useFrame(() => {
    ref.current.material.opacity = 0.75 * gateValue(["streams", 0.5]);
  });
  return (
    <points ref={ref} geometry={geo}>
      <pointsMaterial map={m.glow} color="#ffc061" size={0.55} transparent opacity={0} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
    </points>
  );
}

export function Courtyard({ quality }) {
  const m = getMaterials();
  // single writer of the courtyard's lamp-lit room / jali glow
  useFrame(() => {
    const v = 0.12 + 0.88 * gateValue(["awaken", 0.1]);
    m.nicheGlow.emissiveIntensity = 0.55 * v;
    m.jaliGlow.emissiveIntensity = 0.7 * v;
  });
  const { z0, z1, half, height } = COURT;
  const side = z0 - z1;
  const urns = useMemo(() => [[-6.2, FZ + 3], [6.2, FZ + 3], [-4.6, z1 + 2.2], [4.6, z1 + 2.2]], [z1]);
  return (
    <group>
      <ArcadeWall length={side} bays={9} height={height} upper={UPPER} stone="ivory" glow on={["awaken", 0]} position={[-half - 0.6, 0, z0]} rotationY={Math.PI / 2} />
      <ArcadeWall length={side} bays={9} height={height} upper={UPPER} stone="ivory" glow on={["awaken", 0.15]} position={[half + 0.6, 0, z1]} rotationY={-Math.PI / 2} />
      <ArcadeWall length={9} bays={2} height={height} upper={UPPER} stone="ivory" glow on={["awaken", 0.3]} position={[-half, 0, z1 - 0.6]} />
      <ArcadeWall length={9} bays={2} height={height} upper={UPPER} stone="ivory" glow on={["awaken", 0.3]} position={[6, 0, z1 - 0.6]} />
      <Gardens />
      <Streams />
      {TREES.map((t, i) => (
        <SuppliedTree key={i} position={t.p} rotation={t.r} scale={t.s} detailed={!OLDER} />
      ))}
      <Instanced geo={hedgeGeo} material={m.hedge} matrices={HEDGES} />
      <Lawn rects={LAWN_RECTS} avoid={LAWN_AVOID} seed={3} />
      <Instanced geo={stoneGeo} material={m.marbleIvory} matrices={STONES} />
      <RoseBeds />
      <Fireflies rects={LAWN_RECTS} count={140} seed={9} />
      <ChannelLights />
      {[[-half - 0.9, z0 - 0.6], [half + 0.9, z0 - 0.6], [-half - 0.9, z1 - 0.9], [half + 0.9, z1 - 0.9]].map(([x, z]) => (
        <Chhatri key={`${x}${z}`} position={[x, height + 0.2, z]} scale={1.15} />
      ))}
      <Fountain position={[0, 0, FZ]} quality={quality} on={["streams", 0.82]} />
      {SIDE_FOUNTAINS.map((p, i) => (
        <SideFountain key={i} position={[p[0], 0, p[1]]} delay={0.2 + i * 0.1} />
      ))}
      {STANDS.map(([x, z], i) => (
        <Stand key={i} x={x} z={z} seed={i * 1.9} on={["awaken", 0.05 + i * 0.07]} />
      ))}
      <FloralSet urns={urns} perUrn={110} seed={11} />
      <group scale={1.35} position={[0, 0, -71.5]}>
        <Covenant position={[0, 0, 0]} />
      </group>
      <group position={[0, 0, z1]}>
        <CenterFacade />
        <Chandelier position={[0, 5.6, -1.9]} drop={1.2} quality={quality} scale={0.8} on={["awaken", 0.55]} />
        <Lantern position={[-1.25, 6.6, -0.75]} hang={1.6} seed={1} on={["awaken", 0.4]} />
        <Lantern position={[1.25, 6.6, -0.75]} hang={1.6} seed={2} on={["awaken", 0.45]} />
      </group>
    </group>
  );
}
