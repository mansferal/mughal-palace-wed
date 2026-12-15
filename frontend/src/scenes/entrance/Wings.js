import { useMemo } from "react";
import * as THREE from "three";
import { archHole, archTube, onionDome, flutedColumn, balusterBase } from "@/three/geometry";
import { getMaterials } from "@/three/materials";
import { ARCH, Parapet } from "./Facade";

const WING = { W: 7, H: 9, depth: 0.9 };
const LOW = { y0: 0.7, half: 1.7, springH: 2.6, rise: 2.0 };
const UP = { y0: 5.9, half: 1.2, springH: 1.0, rise: 1.45 };

function Jharokha() {
  const m = getMaterials();
  const y = UP.y0;
  const h = UP.springH + UP.rise;
  return (
    <group position={[0, y, 0]}>
      <mesh position={[0, -0.07, 0.42]} material={m.marble}>
        <boxGeometry args={[3.1, 0.14, 0.95]} />
      </mesh>
      {[-1, 0, 1].map((k) => (
        <mesh key={k} position={[k * 1.1, -0.35, 0.3]} rotation={[Math.PI, 0, 0]} material={m.marble}>
          <coneGeometry args={[0.16, 0.5, 4]} />
        </mesh>
      ))}
      <mesh position={[0, 0.22, 0.86]} material={m.door}>
        <boxGeometry args={[3.0, 0.42, 0.05]} />
      </mesh>
      {[-1.4, -0.47, 0.47, 1.4].map((x) => (
        <mesh key={x} position={[x, h / 2, 0.8]} material={m.marble}>
          <cylinderGeometry args={[0.05, 0.06, h, 6]} />
        </mesh>
      ))}
      <mesh position={[0, h + 0.05, 0.45]} rotation={[0, 0, Math.PI / 2]} scale={[0.55, 1, 1]} material={m.marble}>
        <cylinderGeometry args={[0.55, 0.55, 3.2, 14, 1, false, 0, Math.PI]} />
      </mesh>
      <mesh position={[0, h + 0.06, 0.45]} rotation={[0, 0, Math.PI / 2]} scale={[0.58, 1, 1]} material={m.gold}>
        <cylinderGeometry args={[0.56, 0.56, 0.06, 14, 1, true, 0, Math.PI]} />
      </mesh>
    </group>
  );
}

function Wing({ side }) {
  const m = getMaterials();
  const g = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(-WING.W / 2, 0);
    s.lineTo(WING.W / 2, 0);
    s.lineTo(WING.W / 2, WING.H);
    s.lineTo(-WING.W / 2, WING.H);
    s.closePath();
    s.holes.push(archHole(0, LOW.y0, LOW.half, LOW.springH, LOW.rise, 5, 0.15));
    s.holes.push(archHole(0, UP.y0, UP.half, UP.springH, UP.rise, 5, 0.1));
    return {
      wall: new THREE.ExtrudeGeometry(s, { depth: WING.depth, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.03, bevelSegments: 1 }),
      t1: archTube(LOW.half + 0.18, LOW.y0 + LOW.springH, LOW.rise + 0.18, { radius: 0.035, z: 0.04, y0: LOW.y0 }),
      t2: archTube(UP.half + 0.15, UP.y0 + UP.springH, UP.rise + 0.15, { radius: 0.03, z: 0.04, y0: UP.y0 }),
    };
  }, []);
  const x = side * (ARCH.W / 2 + WING.W / 2);
  return (
    <group position={[x, 0, -0.6]}>
      <mesh geometry={g.wall} material={m.marble} position={[0, 0, -WING.depth]} />
      <mesh geometry={g.t1} material={m.gold} />
      <mesh geometry={g.t2} material={m.gold} />
      <mesh position={[0, 4.5, -WING.depth - 0.05]} material={m.marbleDeep}>
        <planeGeometry args={[WING.W - 1, WING.H - 0.6]} />
      </mesh>
      <sprite position={[0, LOW.y0 + 0.5, -0.6]} scale={[1.4, 1.4, 1]}>
        <spriteMaterial map={m.glow} color="#ffb04a" transparent opacity={0.55} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
      </sprite>
      <mesh position={[0, LOW.y0 + 0.25, -0.6]} material={m.flame}>
        <sphereGeometry args={[0.07, 8, 6]} />
      </mesh>
      <mesh position={[0, WING.H - 0.1, 0.05]} material={m.marble}>
        <boxGeometry args={[WING.W + 0.2, 0.22, 0.4]} />
      </mesh>
      <Parapet width={WING.W} y={WING.H} z={0.05} />
      <Jharokha />
    </group>
  );
}

export function Minaret({ x, z, h }) {
  const m = getMaterials();
  const dome = useMemo(() => onionDome(0.56, 40), []);
  const shaft = useMemo(() => flutedColumn(0.42, 0.5, h, 12), [h]);
  const base = useMemo(() => balusterBase(0.75, 12), []);
  const rings = [];
  for (let y = 1.6; y < h - 0.5; y += 2.6) rings.push(y);
  return (
    <group position={[x, 0, z]}>
      <mesh position={[0, 0.6, 0]} material={m.marble}>
        <boxGeometry args={[1.35, 1.2, 1.35]} />
      </mesh>
      <mesh geometry={base} position={[0, 1.2, 0]} material={m.marble} />
      <mesh geometry={shaft} position={[0, h / 2 + 0.6, 0]} material={m.marble} />
      {rings.map((y) => (
        <mesh key={y} position={[0, y, 0]} material={m.gold}>
          <cylinderGeometry args={[0.52, 0.52, 0.08, 8]} />
        </mesh>
      ))}
      <mesh position={[0, h, 0]} material={m.marble}>
        <cylinderGeometry args={[0.78, 0.6, 0.22, 8]} />
      </mesh>
      {[0, 1, 2, 3, 4, 5].map((i) => {
        const a = (i / 6) * Math.PI * 2;
        return (
          <mesh key={i} position={[Math.cos(a) * 0.48, h + 0.55, Math.sin(a) * 0.48]} material={m.marble}>
            <cylinderGeometry args={[0.045, 0.045, 0.9, 5]} />
          </mesh>
        );
      })}
      <mesh position={[0, h + 1.02, 0]} material={m.marble}>
        <cylinderGeometry args={[0.66, 0.66, 0.08, 8]} />
      </mesh>
      <mesh geometry={dome} position={[0, h + 1.05, 0]} material={m.marble} />
      <mesh position={[0, h + 2.2, 0]} material={m.gold}>
        <cylinderGeometry args={[0.025, 0.04, 0.5, 6]} />
      </mesh>
      <mesh position={[0, h + 2.05, 0]} material={m.gold}>
        <sphereGeometry args={[0.07, 10, 8]} />
      </mesh>
    </group>
  );
}

export function Dome() {
  const m = getMaterials();
  const dome = useMemo(() => onionDome(3.4, 72), []);
  return (
    <group position={[0, ARCH.H, -7.5]}>
      <mesh position={[0, 1, 0]} material={m.marbleDeep}>
        <cylinderGeometry args={[3.1, 3.2, 2, 24]} />
      </mesh>
      <mesh position={[0, 2.02, 0]} material={m.gold}>
        <cylinderGeometry args={[3.18, 3.18, 0.1, 24]} />
      </mesh>
      <mesh geometry={dome} position={[0, 2, 0]} material={m.marble} />
      <group position={[0, 2 + 3.4 * 1.75, 0]}>
        <mesh position={[0, 0.5, 0]} material={m.gold}>
          <cylinderGeometry args={[0.05, 0.1, 1.2, 8]} />
        </mesh>
        <mesh position={[0, 0.35, 0]} material={m.gold}>
          <sphereGeometry args={[0.18, 12, 10]} />
        </mesh>
        <mesh position={[0, 0.75, 0]} material={m.gold}>
          <sphereGeometry args={[0.13, 12, 10]} />
        </mesh>
        <mesh position={[0, 1.35, 0]} rotation={[0, 0, -Math.PI * 0.2]} material={m.gold}>
          <torusGeometry args={[0.3, 0.05, 6, 20, Math.PI * 1.4]} />
        </mesh>
      </group>
    </group>
  );
}

export function Wings() {
  const edge = ARCH.W / 2 + WING.W;
  return (
    <group>
      <Wing side={-1} />
      <Wing side={1} />
      <Minaret x={-(ARCH.W / 2 + 0.25)} z={0.3} h={12.6} />
      <Minaret x={ARCH.W / 2 + 0.25} z={0.3} h={12.6} />
      <Minaret x={-(edge + 0.2)} z={-0.4} h={10.6} />
      <Minaret x={edge + 0.2} z={-0.4} h={10.6} />
    </group>
  );
}
