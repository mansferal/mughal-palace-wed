import { useMemo } from "react";
import * as THREE from "three";
import { frameShape, archTube } from "@/three/geometry";
import { getMaterials } from "@/three/materials";
import { bandTexture, reliefNormal } from "@/three/textures";
import { Merlons, Chhajja, Guldasta, Spandrels, Muqarnas } from "@/scenes/shared/Ornaments";
import { Paintings, paintAt } from "@/scenes/shared/Painted";
import { PAINT_ASPECT } from "@/three/materials";

export const ARCH = { W: 12, H: 11, half: 2.7, spring: 5.0, rise: 3.6, depth: 1.4 };
export const INNER = { half: 2.15, spring: 4.4, rise: 2.9, depth: 0.6 };
export const APEX = ARCH.spring + ARCH.rise;
export const DOOR_Z = -ARCH.depth - INNER.depth * 0.5 - 0.07;

const extrude = (depth) => ({ depth, bevelEnabled: true, bevelThickness: 0.05, bevelSize: 0.05, bevelSegments: 3, curveSegments: 48 });

export function Parapet({ width, y, z = 0.1, step = 0.62, material }) {
  const m = getMaterials();
  return (
    <group>
      <mesh position={[0, y + 0.06, z]} material={material || m.marble} castShadow receiveShadow>
        <boxGeometry args={[width, 0.12, 0.5]} />
      </mesh>
      <Merlons width={width} y={y + 0.12} z={z} step={step} material={material} />
    </group>
  );
}

function Band({ length, position, rotation = [0, 0, 0] }) {
  const mat = useMemo(() => {
    const t = bandTexture();
    t.repeat.set(Math.max(1, Math.round(length / 4.2)), 1);
    const n = reliefNormal(t.image, 2.4, 1.2);
    n.repeat.copy(t.repeat);
    return new THREE.MeshStandardMaterial({ map: t, normalMap: n, roughness: 0.38, metalness: 0.15 });
  }, [length]);
  return (
    <mesh position={position} rotation={rotation} material={mat}>
      <planeGeometry args={[length, 0.52]} />
    </mesh>
  );
}

function Rosette({ position, scale = 1 }) {
  const m = getMaterials();
  return (
    <group position={position} scale={scale}>
      <mesh material={m.emerald}>
        <circleGeometry args={[0.36, 48]} />
      </mesh>
      <mesh material={m.gold}>
        <torusGeometry args={[0.38, 0.045, 12, 64]} />
      </mesh>
      <mesh material={m.gold} position={[0, 0, 0.04]}>
        <sphereGeometry args={[0.1, 24, 16]} />
      </mesh>
    </group>
  );
}

function Alfiz() {
  const m = getMaterials();
  const ax = ARCH.half + 1.5, top = APEX + 0.9;
  return (
    <group position={[0, 0, 0.38]}>
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * ax, top / 2 + 0.15, 0]} material={m.gold}>
          <boxGeometry args={[0.08, top - 0.3, 0.06]} />
        </mesh>
      ))}
      <mesh position={[0, top, 0]} material={m.gold}>
        <boxGeometry args={[ax * 2 + 0.08, 0.08, 0.06]} />
      </mesh>
      <Band length={ax * 2 + 1.2} position={[0, top + 0.45, 0]} />
      {[-1, 1].map((s) => (
        <Band key={`b${s}`} length={top + 0.2} position={[s * (ax + 0.45), (top + 0.2) / 2 + 0.2, 0]} rotation={[0, 0, s * Math.PI / 2]} />
      ))}
      {[-1, 1].map((s) => (
        <mesh key={`d${s}`} position={[s * (ARCH.half + 0.95), 2.45, 0]} material={m.dado}>
          <planeGeometry args={[1.15, 3.6]} />
        </mesh>
      ))}
      <Spandrels ax={ax - 0.06} top={top - 0.06} half={3.0} spring={ARCH.spring} rise={4.0} z={-0.004} />
      <Rosette position={[-(ARCH.half + 0.75), APEX - 0.55, 0.01]} />
      <Rosette position={[ARCH.half + 0.75, APEX - 0.55, 0.01]} />
    </group>
  );
}

// Hand-painted florals inside the gateway passage: tall panels on the pier strips either side of
// the doors and on both passage jambs (split by the gilded mid rib), and a roundel in each
// spandrel above the inner arch.
const PASSAGE = (() => {
  const face = -ARCH.depth - INNER.depth + INNER.depth + 0.05 + 0.006;
  const jamb = ARCH.half - 0.006;
  const pw = 0.38, jw = 0.46;
  const tall = [
    ...[-1, 1].map((s) => paintAt(s * 2.455, 2.3, face, pw, pw / PAINT_ASPECT.tall)),
    ...[-1, 1].flatMap((s) => [-0.32, -1.06].map((z) => paintAt(s * jamb, 2.3, z, jw, jw / PAINT_ASPECT.tall, -s * Math.PI / 2))),
  ];
  const roundels = [-1, 1].map((s) => paintAt(s * 2.17, 6.05, face, 0.56, 0.56));
  return { tall, roundels };
})();

export function CenterFacade() {
  const m = getMaterials();
  const g = useMemo(() => {
    const main = new THREE.ExtrudeGeometry(frameShape(ARCH.W, ARCH.H, ARCH.half, ARCH.spring, ARCH.rise, 7, 0.24), extrude(ARCH.depth));
    const inner = new THREE.ExtrudeGeometry(
      frameShape(ARCH.half * 2 + 0.8, APEX + 0.6, INNER.half, INNER.spring, INNER.rise),
      extrude(INNER.depth)
    );
    return {
      main,
      inner,
      pishtaq: new THREE.ExtrudeGeometry(frameShape(9.9, 10.25, 3.0, ARCH.spring, 4.0), extrude(0.3)),
      trimCusp: archTube(ARCH.half - 0.02, ARCH.spring, ARCH.rise, { cusps: 7, depth: 0.24, radius: 0.055, z: 0.06 }),
      trimOuter: archTube(3.0, ARCH.spring, 4.0, { radius: 0.05, z: 0.37 }),
      trimInner: archTube(INNER.half - 0.01, INNER.spring, INNER.rise, { radius: 0.05, z: 0.06 }),
      step: archTube(3.0 + 0.16, ARCH.spring, 4.0 + 0.16, { radius: 0.11, z: 0.4 }),
      mid: archTube(ARCH.half - 0.05, ARCH.spring, ARCH.rise - 0.04, { cusps: 7, depth: 0.22, radius: 0.08, z: -0.7 }),
    };
  }, []);
  return (
    <group>
      <mesh geometry={g.main} material={m.marble} position={[0, 0, -ARCH.depth]} castShadow receiveShadow />
      <mesh geometry={g.pishtaq} material={m.marble} position={[0, 0, 0.02]} castShadow receiveShadow />
      <mesh geometry={g.inner} material={m.marbleIvory} position={[0, 0, -ARCH.depth - INNER.depth]} receiveShadow />
      <Paintings kind="tall" matrices={PASSAGE.tall} />
      <Paintings kind="roundel" matrices={PASSAGE.roundels} />
      <mesh geometry={g.trimCusp} material={m.gold} />
      <mesh geometry={g.trimOuter} material={m.gold} />
      <mesh geometry={g.step} material={m.marble} castShadow />
      <mesh geometry={g.mid} material={m.marble} />
      <mesh geometry={g.trimInner} material={m.gold} position={[0, 0, -ARCH.depth]} />
      <group position={[0, 0, -0.1]}>
        <Muqarnas half={ARCH.half - 0.08} spring={ARCH.spring + 0.05} rise={ARCH.rise - 0.25} depth={1.25} />
      </group>
      <Alfiz />
      {[-1, 1].map((s) => (
        <Guldasta key={s} position={[s * 4.95, 0.35, 0.42]} h={ARCH.H + 0.9} r={0.17} />
      ))}
      <group position={[-ARCH.W / 2, 0, 0.38]}>
        <Chhajja length={ARCH.W} y={ARCH.H - 0.62} depth={0.8} spacing={0.9} />
      </group>
      <mesh position={[0, ARCH.H - 0.12, 0.05]} material={m.marble}>
        <boxGeometry args={[ARCH.W + 0.5, 0.26, 0.5]} />
      </mesh>
      <mesh position={[0, ARCH.H - 0.28, 0.32]} material={m.gold}>
        <boxGeometry args={[ARCH.W + 0.5, 0.05, 0.04]} />
      </mesh>
      <Parapet width={ARCH.W} y={ARCH.H} />
      <mesh position={[0, 0.2, 0.08]} material={m.marbleDeep}>
        <boxGeometry args={[ARCH.W, 0.4, 0.2]} />
      </mesh>
    </group>
  );
}
