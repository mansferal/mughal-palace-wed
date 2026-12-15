import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Sparkles } from "@react-three/drei";
import * as THREE from "three";
import { lotusFinial } from "@/three/geometry";
import { getMaterials } from "@/three/materials";
import { experience, gateValue } from "@/experience/store";
import { ArcadeWall } from "@/scenes/shared/Arcade";
import { Fountain } from "@/scenes/shared/Fountain";
import { Chandelier } from "@/scenes/shared/Chandelier";
import { Lantern, Stand } from "@/scenes/entrance/Lanterns";
import { FloralSet } from "@/scenes/entrance/Florals";
import { CenterFacade } from "@/scenes/entrance/Facade";
import { CypressRow } from "@/scenes/forecourt/Forecourt";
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

const CYP = (() => {
  const out = [];
  for (let z = -40; z >= -66; z -= 4) if (Math.abs(z - FZ) > 6) out.push([-2.4, z], [2.4, z]);
  [-13, -10, 10, 13].forEach((x) => out.push([x, FZ - 2.4], [x, FZ + 2.4], [x, -74], [x, -80]));
  return out;
})();

const SIDE_FOUNTAINS = [[-7.6, -47], [7.6, -47], [-7.6, -71], [7.6, -71]];

function SideFountain({ position, delay }) {
  const m = getMaterials();
  const jet = useRef();
  useFrame(() => {
    const g = gateValue(["awaken", delay]);
    jet.current.visible = g > 0.02;
    jet.current.scale.set(1, Math.max(0.01, g), 1);
  });
  return (
    <group position={position}>
      <mesh position={[0, 0.2, 0]} material={m.marble}>
        <cylinderGeometry args={[1.1, 1.2, 0.4, 32]} />
      </mesh>
      <mesh position={[0, 0.41, 0]} rotation={[-Math.PI / 2, 0, 0]} material={m.water}>
        <circleGeometry args={[1.0, 32]} />
      </mesh>
      <group ref={jet}>
        <mesh position={[0, 0.95, 0]} material={m.waterSheet}>
          <cylinderGeometry args={[0.03, 0.09, 1.1, 10, 1, true]} />
        </mesh>
        <Sparkles count={16} scale={[0.6, 1.3, 0.6]} position={[0, 1.2, 0]} size={2} speed={0.8} color="#e6f5ff" opacity={0.75} />
      </group>
    </group>
  );
}

// Scene 4: two streams flow from opposite walls and meet at the central fountain.
function Streams() {
  const m = getMaterials();
  const g = useMemo(() => {
    const tex = m.waterTex.clone();
    tex.needsUpdate = true;
    tex.repeat.set(5, 1);
    const mat = m.water.clone();
    mat.bumpMap = tex;
    const mk = (dir) => {
      const p = new THREE.PlaneGeometry(10.1, 1.3);
      p.translate(dir * 5.05, 0, 0);
      return p;
    };
    const diyas = new THREE.BufferGeometry();
    diyas.setAttribute("position", new THREE.Float32BufferAttribute(new Float32Array(30), 3));
    return { tex, mat, left: mk(1), right: mk(-1), diyas, lotus: lotusFinial() };
  }, [m]);
  const refs = useRef({});
  useFrame((_, dt) => {
    const v = experience.story.streams;
    g.tex.offset.x -= dt * 0.2;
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
      <mesh ref={(el) => (refs.current.l = el)} geometry={g.left} material={g.mat} position={[-14, 0.035, FZ]} rotation={[-Math.PI / 2, 0, 0]} />
      <mesh ref={(el) => (refs.current.r = el)} geometry={g.right} material={g.mat} position={[14, 0.035, FZ]} rotation={[-Math.PI / 2, 0, 0]} />
      {[-1, 1].map((s) => (
        <group key={s} position={[s * 14.6, 1.5, FZ]}>
          <mesh geometry={g.lotus} rotation={[0, 0, s * Math.PI / 2]} material={m.gold} />
          <mesh ref={(el) => (refs.current[s < 0 ? "sl" : "sr"] = el)} position={[-s * 0.35, -0.75, 0]} material={m.waterSheet}>
            <boxGeometry args={[0.05, 1.5, 0.5]} />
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
          <mesh position={[s * 0.75, 0.09, zMid]} material={m.marble}>
            <boxGeometry args={[0.2, 0.18, len]} />
          </mesh>
          <mesh position={[0, 0.09, FZ + s * 0.75]} material={m.marble}>
            <boxGeometry args={[28, 0.18, 0.2]} />
          </mesh>
          {quads.map(([x, z, d]) => (
            <mesh key={z} position={[s * x, 0.04, z]} rotation={[-Math.PI / 2, 0, 0]} material={m.grass}>
              <planeGeometry args={[12.4, d]} />
            </mesh>
          ))}
        </group>
      ))}
    </group>
  );
}

export function Courtyard({ quality }) {
  const m = getMaterials();
  const { z0, z1, half, height } = COURT;
  const side = z0 - z1;
  const urns = useMemo(() => [[-6.2, FZ + 3], [6.2, FZ + 3], [-4.6, z1 + 2.2], [4.6, z1 + 2.2]], [z1]);
  return (
    <group>
      <ArcadeWall length={side} bays={9} height={height} upper={UPPER} on={["awaken", 0]} position={[-half - 0.6, 0, z0]} rotationY={Math.PI / 2} />
      <ArcadeWall length={side} bays={9} height={height} upper={UPPER} on={["awaken", 0.15]} position={[half + 0.6, 0, z1]} rotationY={-Math.PI / 2} />
      <ArcadeWall length={9} bays={2} height={height} upper={UPPER} on={["awaken", 0.3]} position={[-half, 0, z1 - 0.6]} />
      <ArcadeWall length={9} bays={2} height={height} upper={UPPER} on={["awaken", 0.3]} position={[6, 0, z1 - 0.6]} />
      <Gardens />
      <Streams />
      <CypressRow spots={CYP} />
      <Fountain position={[0, 0, FZ]} quality={quality} on={["streams", 0.82]} />
      {SIDE_FOUNTAINS.map((p, i) => (
        <SideFountain key={i} position={[p[0], 0, p[1]]} delay={0.2 + i * 0.1} />
      ))}
      {STANDS.map(([x, z], i) => (
        <Stand key={i} x={x} z={z} seed={i * 1.9} on={["awaken", 0.05 + i * 0.07]} />
      ))}
      <FloralSet urns={urns} perUrn={quality === "high" ? 110 : 70} seed={11} />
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
