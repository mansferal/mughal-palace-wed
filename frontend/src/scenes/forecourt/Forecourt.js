import { useLayoutEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { MeshReflectorMaterial } from "@react-three/drei";
import { Lawn } from "@/scenes/shared/Lawn";
import { Fireflies } from "@/scenes/shared/Fireflies";
import { RoundedBoxGeometry } from "three-stdlib";
import { Sparkles } from "@/scenes/shared/Sparkles";
import * as THREE from "three";
import { fountainPedestal } from "@/three/geometry";
import { getMaterials } from "@/three/materials";
import { floorTexture } from "@/three/textures";
import { experience } from "@/experience/store";
import { ArcadeWall } from "@/scenes/shared/Arcade";
import { Chhatri, Instanced } from "@/scenes/shared/Ornaments";
import { SuppliedTree } from "@/scenes/shared/Models";
import { isOlderDevice } from "@/experience/device";
import { Lantern } from "@/scenes/entrance/Lanterns";
import { CenterFacade, DOOR_Z } from "@/scenes/entrance/Facade";
import { Doors } from "@/scenes/entrance/Doors";
import { Dome, Minaret } from "@/scenes/entrance/Wings";

const GAL = { z0: -4, len: 30, inner: 7, outer: 11.5, height: 6.5, bays: 6 };
const BAY_Z = Array.from({ length: GAL.bays }, (_, i) => GAL.z0 - (GAL.len / GAL.bays) * (i + 0.5));
const PATH_COLORS = { [-1]: "#ffa63a", 1: "#ffd9a0" };
export const GATE2_Z = -36;

export const FORECOURT_LIGHTS = [
  ...BAY_Z.flatMap((z) => [-1, 1].map((s) => ({ p: [s * 9.25, 4.9, z], c: PATH_COLORS[s], i: 12, on: ["paths", s < 0 ? 0 : 0.25] }))),
  { p: [0, 3.2, -33.4], c: "#ffd27a", i: 10 },
];

// Lamp-lined stone approach before the gateway (ground level, outside the plinth).
export function Approach({ quality }) {
  const m = getMaterials();
  const tex = useMemo(() => {
    const t = floorTexture(quality === "high" ? 512 : 256);
    t.repeat.set(2, 30);
    return t;
  }, [quality]);
  const lamps = useMemo(() => {
    const pts = [];
    for (let z = 4; z <= 50; z += 2) pts.push(-2.3, 0.18, z, 2.3, 0.18, z);
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pts, 3));
    return g;
  }, []);
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 27]}>
        <planeGeometry args={[3.6, 48]} />
        <meshStandardMaterial map={tex} roughness={0.35} color="#d8cdb6" />
      </mesh>
      {[-1, 1].map((s) => (
        <mesh key={s} rotation={[-Math.PI / 2, 0, 0]} position={[s * 10, 0.008, 27]} material={m.grass}>
          <planeGeometry args={[16, 48]} />
        </mesh>
      ))}
      <points geometry={lamps}>
        <pointsMaterial map={m.glow} color="#ffae48" size={0.9} transparent opacity={0.95} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
      </points>
    </group>
  );
}

function Pool({ quality }) {
  const m = getMaterials();
  const len = 27;
  useFrame((_, dt) => {
    if (quality === "high") {
      m.waterNrm.offset.y = (m.waterNrm.offset.y + dt * 0.035) % 1;
      m.waterNrm.offset.x = (m.waterNrm.offset.x + dt * 0.012) % 1;
    }
  });
  return (
    <group position={[0, 0, -18.5]}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, 0]} userData={{ noCast: true, noReceive: true }}>
        <planeGeometry args={[2.4, len]} />
        {quality === "high" ? (
          <MeshReflectorMaterial
            resolution={1024}
            mirror={0.75}
            mixBlur={0.4}
            mixStrength={3}
            blur={[60, 20]}
            roughness={0.06}
            metalness={0.2}
            color="#0d2a33"
            distortionMap={m.waterNrm}
            distortion={0.12}
            depthScale={0}
          />
        ) : (
          <primitive object={m.water} attach="material" />
        )}
      </mesh>
      {[-1, 1].map((s) => (
        <group key={s}>
          <mesh position={[s * 1.32, 0.12, 0]} material={m.marble} castShadow receiveShadow>
            <boxGeometry args={[0.26, 0.24, len + 0.5]} />
          </mesh>
          <mesh position={[s * 1.75, 0.04, 0]} material={m.marbleIvory} receiveShadow>
            <boxGeometry args={[0.6, 0.08, len + 0.5]} />
          </mesh>
        </group>
      ))}
      {[-1, 1].map((s) => (
        <mesh key={`e${s}`} position={[0, 0.12, s * (len / 2 + 0.13)]} material={m.marble} castShadow>
          <boxGeometry args={[2.9, 0.24, 0.26]} />
        </mesh>
      ))}
      {[-9, -3, 3, 9].map((z) => (
        <group key={z} position={[0, 0, z]}>
          <mesh position={[0, 0.5, 0]} material={m.waterSheet}>
            <cylinderGeometry args={[0.025, 0.07, 0.95, 16, 1, true]} />
          </mesh>
          <Sparkles count={14} scale={[0.4, 1.2, 0.4]} position={[0, 0.9, 0]} size={2} speed={0.8} color="#e6f5ff" opacity={0.75} />
        </group>
      ))}
    </group>
  );
}

function Galleries() {
  const m = getMaterials();
  const { z0, len, inner, outer, height, bays } = GAL;
  return (
    <group>
      {[-1, 1].map((s) => (
        <group key={s}>
          <ArcadeWall length={len} bays={bays} height={height} open stone="ivory" piers="none" position={s < 0 ? [-inner - 0.6, 0, z0] : [inner + 0.6, 0, z0 - len]} rotationY={s < 0 ? Math.PI / 2 : -Math.PI / 2} />
          <ArcadeWall
            length={len}
            bays={bays}
            height={height}
            stone="ivory"
            lampColor={PATH_COLORS[s]}
            on={["paths", s < 0 ? 0 : 0.25]}
            position={s < 0 ? [-outer - 0.6, 0, z0] : [outer + 0.6, 0, z0 - len]}
            rotationY={s < 0 ? Math.PI / 2 : -Math.PI / 2}
          />
          <mesh position={[s * (inner + outer) / 2, height, z0 - len / 2]} rotation={[Math.PI / 2, 0, 0]} material={m.ceiling}>
            <planeGeometry args={[outer - inner, len]} />
          </mesh>
          {BAY_Z.map((z, i) => (
            <Lantern key={z} position={[s * 9.25, 5.4, z]} hang={height - 5.4} seed={i + s} color={PATH_COLORS[s]} on={["paths", (s < 0 ? 0 : 0.25) + i * 0.09]} />
          ))}
          <Chhatri position={[s * 9.25, height + 0.15, z0 - 0.8]} />
          <Chhatri position={[s * 9.25, height + 0.15, z0 - len + 0.8]} />
        </group>
      ))}
    </group>
  );
}

function keyGeometry() {
  const parts = [];
  const bow = new THREE.TorusGeometry(0.16, 0.028, 10, 40);
  parts.push(bow);
  [0, 1, 2, 3].forEach((k) => {
    const a = (k / 4) * Math.PI * 2 + Math.PI / 4;
    const t = new THREE.TorusGeometry(0.06, 0.014, 8, 20);
    t.translate(Math.cos(a) * 0.16, Math.sin(a) * 0.16, 0);
    parts.push(t);
  });
  const shaft = new THREE.CylinderGeometry(0.025, 0.025, 0.72, 12);
  shaft.rotateX(Math.PI / 2);
  shaft.translate(0, 0, -0.52);
  parts.push(shaft);
  [[0.07, -0.78], [0.05, -0.68]].forEach(([h, z]) => {
    const b = new THREE.BoxGeometry(0.02, h * 2, 0.06);
    b.translate(0, -h, z);
    parts.push(b);
  });
  return parts;
}

// Scene 3: the golden key floats above its pedestal, travels to the carved door and turns.
function GoldenKey() {
  const m = getMaterials();
  const parts = useMemo(keyGeometry, []);
  const key = useRef();
  const glow = useRef();
  const pedestal = useMemo(() => fountainPedestal(), []);
  const from = useMemo(() => new THREE.Vector3(0, 2.7, -33.4), []);
  const to = useMemo(() => new THREE.Vector3(0, 2.45, GATE2_Z + DOOR_Z + 0.95), []);
  useFrame(({ clock }) => {
    const { key: k, door2 } = experience.story;
    const t = clock.elapsedTime;
    key.current.position.lerpVectors(from, to, k);
    key.current.position.y += Math.sin(t * 1.4) * 0.06 * (1 - k);
    key.current.rotation.set(0, (1 - k) * t * 0.5, Math.min(1, door2 * 3) * (Math.PI / 2));
    key.current.visible = door2 < 0.85;
    glow.current.material.opacity = (0.35 + 0.4 * k) * (1 - door2) * experience.intro.light;
  });
  return (
    <group>
      <group position={[0, 0, -33.4]} scale={[0.8, 0.9, 0.8]}>
        <mesh geometry={pedestal} material={m.marble} />
        <mesh position={[0, 1.62, 0]} material={m.gold}>
          <cylinderGeometry args={[0.42, 0.42, 0.05, 24]} />
        </mesh>
      </group>
      <group ref={key}>
        {parts.map((g, i) => (
          <mesh key={i} geometry={g} material={m.gold} />
        ))}
        <sprite ref={glow} scale={[1.4, 1.4, 1]}>
          <spriteMaterial map={m.glow} color="#ffd27a" transparent opacity={0} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
        </sprite>
      </group>
    </group>
  );
}

const door2 = () => experience.story.door2;

function InnerGate() {
  const m = getMaterials();
  return (
    <group position={[0, 0, GATE2_Z]}>
      <CenterFacade />
      <Doors progress={door2} />
      <mesh position={[0, 2.45, DOOR_Z + 0.22]} material={m.gold}>
        <cylinderGeometry args={[0.09, 0.09, 0.03, 20]} />
      </mesh>
      <ArcadeWall length={9} bays={2} height={9} stone="ivory" position={[-15, 0, -0.6]} />
      <ArcadeWall length={9} bays={2} height={9} stone="ivory" position={[6, 0, -0.6]} />
    </group>
  );
}

// Supplied tree_small_02 in the gardens flanking the reflecting pool (clear of the central walk).
const POOL_TREES = [
  { p: [-5.3, 0, -12.6], r: 0.7, s: 0.9 }, { p: [5.5, 0, -13.1], r: 3.6, s: 0.86 },
  { p: [-5.6, 0, -25.9], r: 2.2, s: 0.96 }, { p: [5.3, 0, -25.4], r: 5.0, s: 0.92 },
];
const OLDER = isOlderDevice();

// Open forecourt floor either side of the pool walk = living grass & moss lawn (not marble).
const LAWN_RECTS = [-1, 1].map((s) => (s > 0 ? { x0: 2.1, x1: 6.95, z0: -33.7, z1: -4.3 } : { x0: -6.95, x1: -2.1, z0: -33.7, z1: -4.3 }));
// A slim white-marble stepping path across each lawn, from the pool walk to the arcade.
const STONES = [-1, 1].flatMap((s) =>
  Array.from({ length: 8 }, (_, i) => {
    const j = Math.sin((i + 1) * (s + 3) * 12.9898) * 0.5;
    return new THREE.Matrix4().compose(
      new THREE.Vector3(s * (2.45 + i * 0.6), 0.045, -18.5 + j * 0.06),
      new THREE.Quaternion().setFromEuler(new THREE.Euler(0, j * 0.18, 0)),
      new THREE.Vector3(0.34 + j * 0.04, 0.06, 0.5 + j * 0.06)
    );
  })
);
const stoneGeo = new RoundedBoxGeometry(1, 1, 1, 2, 0.18);
const LAWN_AVOID = [
  ...POOL_TREES.map((t) => [t.p[0] - 0.35, t.p[0] + 0.35, t.p[2] - 0.35, t.p[2] + 0.35]),
  ...STONES.map((mx) => [mx.elements[12] - 0.3, mx.elements[12] + 0.3, mx.elements[14] - 0.35, mx.elements[14] + 0.35]),
];

export function Forecourt({ quality }) {
  return (
    <group>
      <Pool quality={quality} />
      <Lawn rects={LAWN_RECTS} avoid={LAWN_AVOID} seed={5} />
      <Instanced geo={stoneGeo} material={getMaterials().marbleIvory} matrices={STONES} />
      <Fireflies rects={LAWN_RECTS} count={50} seed={4} />
      <Galleries />
      <GoldenKey />
      <InnerGate />
      {POOL_TREES.map((t, i) => (
        <SuppliedTree key={i} position={t.p} rotation={t.r} scale={t.s} detailed={!OLDER} />
      ))}
    </group>
  );
}

// Distant domes, minarets and chhatris that frame the opening view.
export function Skyline() {
  return (
    <group>
      <group position={[0, 0, -96]}>
        <Dome />
      </group>
      {[-1, 1].map((s) => (
        <group key={s}>
          <group position={[s * 21, -2, -54]} scale={0.65}>
            <Dome />
          </group>
          <Minaret x={s * 15.8} z={-36.4} h={14} />
          <Minaret x={s * 15.8} z={-86.4} h={14} />
        </group>
      ))}
    </group>
  );
}
