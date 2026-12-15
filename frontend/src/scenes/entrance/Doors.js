import { useMemo, useLayoutEffect, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { archPoints } from "@/three/geometry";
import { getMaterials } from "@/three/materials";
import { experience } from "@/experience/store";
import { INNER, DOOR_Z } from "./Facade";

const OPEN = 1.32;

function leafGeometry() {
  const hx = INNER.half - 0.015;
  const half = archPoints(hx, INNER.spring, INNER.rise - 0.02, 0, 0, 32).slice(0, 33);
  const s = new THREE.Shape();
  s.moveTo(0, 0);
  s.lineTo(hx, 0);
  half.slice().reverse().forEach((p) => s.lineTo(p.x + hx, p.y));
  s.closePath();
  return new THREE.ExtrudeGeometry(s, { depth: 0.14, bevelEnabled: true, bevelThickness: 0.035, bevelSize: 0.035, bevelSegments: 3, curveSegments: 32 });
}

// Raised carved panel set in a brass frame.
function Panel({ x, y, w, h, z = 0.19 }) {
  const m = getMaterials();
  const f = 0.05;
  return (
    <group position={[x, y, z]}>
      <mesh material={m.door} castShadow>
        <boxGeometry args={[w, h, 0.06]} />
      </mesh>
      {[-1, 1].map((s) => (
        <mesh key={`v${s}`} position={[s * (w / 2 + f / 2), 0, 0.02]} material={m.gold}>
          <boxGeometry args={[f, h + f * 2, 0.08]} />
        </mesh>
      ))}
      {[-1, 1].map((s) => (
        <mesh key={`h${s}`} position={[0, s * (h / 2 + f / 2), 0.02]} material={m.gold}>
          <boxGeometry args={[w + f * 2, f, 0.08]} />
        </mesh>
      ))}
    </group>
  );
}

function Studs() {
  const m = getMaterials();
  const ref = useRef();
  const pts = useMemo(() => {
    const out = [];
    const hx = INNER.half;
    [0.35, 2.1, 4.3].forEach((y) => {
      for (let x = 0.2; x < hx - 0.1; x += 0.32) out.push([x, y]);
    });
    for (let y = 0.6; y < 4.2; y += 0.42) out.push([0.14, y], [hx - 0.14, y]);
    return out;
  }, []);
  const geo = useMemo(() => new THREE.SphereGeometry(0.045, 16, 12), []);
  useLayoutEffect(() => {
    const o = new THREE.Object3D();
    pts.forEach(([x, y], i) => {
      o.position.set(x, y, 0.2);
      o.updateMatrix();
      ref.current.setMatrixAt(i, o.matrix);
    });
    ref.current.instanceMatrix.needsUpdate = true;
  }, [pts]);
  return <instancedMesh ref={ref} args={[geo, m.gold, pts.length]} />;
}

function Leaf({ geo, mirror, progress }) {
  const m = getMaterials();
  const pivot = useRef();
  const hx = INNER.half;
  useFrame(() => {
    pivot.current.rotation.y = (mirror ? -1 : 1) * OPEN * progress();
  });
  return (
    <group ref={pivot} position={[mirror ? hx : -hx, 0, DOOR_Z]}>
      <group scale={[mirror ? -1 : 1, 1, 1]}>
        <mesh geometry={geo} material={m.wood} castShadow receiveShadow />
        <Panel x={hx / 2} y={1.25} w={hx - 0.5} h={1.5} />
        <Panel x={hx / 2} y={3.2} w={hx - 0.5} h={1.8} />
        <mesh position={[hx / 2, 5.3, 0.2]} material={m.door}>
          <circleGeometry args={[0.3, 48]} />
        </mesh>
        <mesh position={[hx / 2, 5.3, 0.2]} material={m.gold}>
          <torusGeometry args={[0.32, 0.04, 12, 64]} />
        </mesh>
        <mesh position={[hx - 0.3, 2.65, 0.24]} material={m.gold} castShadow>
          <torusGeometry args={[0.15, 0.025, 12, 40]} />
        </mesh>
        <mesh position={[hx - 0.3, 2.8, 0.22]} material={m.gold}>
          <cylinderGeometry args={[0.06, 0.06, 0.05, 24]} />
        </mesh>
        <Studs />
      </group>
    </group>
  );
}

const introDoors = () => experience.intro.doors;

export function Doors({ progress = introDoors }) {
  const geo = useMemo(leafGeometry, []);
  const m = getMaterials();
  const seam = useRef();
  useFrame(() => {
    seam.current.material.opacity = 0.9 * (1 - progress());
  });
  return (
    <group>
      <Leaf geo={geo} progress={progress} />
      <Leaf geo={geo} mirror progress={progress} />
      <mesh ref={seam} position={[0, (INNER.spring + INNER.rise) / 2, DOOR_Z - 0.12]}>
        <planeGeometry args={[0.12, INNER.spring + INNER.rise]} />
        <meshBasicMaterial map={m.glow} color="#ffcf7a" transparent opacity={0} toneMapped={false} depthWrite={false} />
      </mesh>
    </group>
  );
}
