import { useMemo, useLayoutEffect, useRef } from "react";
import * as THREE from "three";
import { frameShape, archTube } from "@/three/geometry";
import { getMaterials } from "@/three/materials";
import { bandTexture } from "@/three/textures";

export const ARCH = { W: 12, H: 11, half: 2.7, spring: 5.0, rise: 3.6, depth: 1.4 };
export const INNER = { half: 2.15, spring: 4.4, rise: 2.9, depth: 0.6 };
export const APEX = ARCH.spring + ARCH.rise;
export const DOOR_Z = -ARCH.depth - INNER.depth * 0.5 - 0.07;

const extrude = (depth) => ({ depth, bevelEnabled: true, bevelThickness: 0.04, bevelSize: 0.04, bevelSegments: 1 });

export function Parapet({ width, y, z = 0.1, step = 0.62 }) {
  const m = getMaterials();
  const count = Math.floor(width / step);
  const box = useRef();
  const tip = useRef();
  const geos = useMemo(() => [new THREE.BoxGeometry(0.34, 0.34, 0.4), new THREE.ConeGeometry(0.2, 0.32, 4)], []);
  useLayoutEffect(() => {
    const o = new THREE.Object3D();
    for (let i = 0; i < count; i++) {
      const x = -width / 2 + step / 2 + i * step;
      o.position.set(x, y + 0.17, z);
      o.rotation.set(0, 0, 0);
      o.updateMatrix();
      box.current.setMatrixAt(i, o.matrix);
      o.position.set(x, y + 0.5, z);
      o.rotation.set(0, Math.PI / 4, 0);
      o.updateMatrix();
      tip.current.setMatrixAt(i, o.matrix);
    }
    box.current.instanceMatrix.needsUpdate = true;
    tip.current.instanceMatrix.needsUpdate = true;
  }, [count, width, y, z, step]);
  return (
    <group>
      <instancedMesh ref={box} args={[geos[0], m.marble, count]} />
      <instancedMesh ref={tip} args={[geos[1], m.gold, count]} />
    </group>
  );
}

function Band({ length, position, rotation = [0, 0, 0] }) {
  const mat = useMemo(() => {
    const t = bandTexture();
    t.repeat.set(Math.max(1, Math.round(length / 4.2)), 1);
    return new THREE.MeshStandardMaterial({ map: t, roughness: 0.35, metalness: 0.2 });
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
        <circleGeometry args={[0.36, 24]} />
      </mesh>
      <mesh material={m.gold}>
        <torusGeometry args={[0.38, 0.045, 6, 32]} />
      </mesh>
      <mesh material={m.gold} position={[0, 0, 0.04]}>
        <sphereGeometry args={[0.1, 12, 8]} />
      </mesh>
    </group>
  );
}

function Alfiz() {
  const m = getMaterials();
  const ax = ARCH.half + 1.5, top = APEX + 0.9;
  return (
    <group position={[0, 0, 0.36]}>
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
      <Rosette position={[-(ARCH.half + 0.75), APEX - 0.55, 0]} />
      <Rosette position={[ARCH.half + 0.75, APEX - 0.55, 0]} />
    </group>
  );
}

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
    };
  }, []);
  return (
    <group>
      <mesh geometry={g.main} material={m.marble} position={[0, 0, -ARCH.depth]} />
      <mesh geometry={g.pishtaq} material={m.marble} position={[0, 0, 0.02]} />
      <mesh geometry={g.inner} material={m.marbleDeep} position={[0, 0, -ARCH.depth - INNER.depth]} />
      <mesh geometry={g.trimCusp} material={m.gold} />
      <mesh geometry={g.trimOuter} material={m.gold} />
      <mesh geometry={g.trimInner} material={m.gold} position={[0, 0, -ARCH.depth]} />
      <Alfiz />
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
