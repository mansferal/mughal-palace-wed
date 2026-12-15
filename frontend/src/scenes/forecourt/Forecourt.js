import { useLayoutEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { MeshReflectorMaterial, Sparkles } from "@react-three/drei";
import * as THREE from "three";
import { onionDome, fountainPedestal } from "@/three/geometry";
import { getMaterials } from "@/three/materials";
import { floorTexture } from "@/three/textures";
import { experience } from "@/experience/store";
import { ArcadeWall } from "@/scenes/shared/Arcade";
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

function Chhatri({ position, scale = 1 }) {
  const m = getMaterials();
  const dome = useMemo(() => onionDome(0.8, 40), []);
  return (
    <group position={position} scale={scale}>
      <mesh position={[0, 0.1, 0]} material={m.marble}>
        <cylinderGeometry args={[1.05, 1.1, 0.2, 24]} />
      </mesh>
      {[0, 1, 2, 3, 4, 5].map((i) => {
        const a = (i / 6) * Math.PI * 2;
        return (
          <mesh key={i} position={[Math.cos(a) * 0.82, 0.8, Math.sin(a) * 0.82]} material={m.marble}>
            <cylinderGeometry args={[0.06, 0.07, 1.2, 10]} />
          </mesh>
        );
      })}
      <mesh position={[0, 1.45, 0]} material={m.marble}>
        <cylinderGeometry args={[1.05, 0.95, 0.12, 24]} />
      </mesh>
      <mesh geometry={dome} position={[0, 1.5, 0]} material={m.marble} />
      <mesh position={[0, 1.5 + 0.8 * 1.75 + 0.15, 0]} material={m.gold}>
        <cylinderGeometry args={[0.02, 0.04, 0.4, 8]} />
      </mesh>
    </group>
  );
}

function Pool({ quality }) {
  const m = getMaterials();
  const len = 27;
  return (
    <group position={[0, 0, -18.5]}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, 0]} userData={{ noCast: true }}>
        <planeGeometry args={[2.4, len]} />
        {quality === "high" ? (
          <MeshReflectorMaterial
            resolution={512}
            mirror={0.55}
            mixBlur={0.8}
            mixStrength={2.2}
            blur={[120, 40]}
            roughness={0.15}
            metalness={0.4}
            color="#20584a"
            distortionMap={m.waterTex}
            distortion={0.25}
            depthScale={0}
          />
        ) : (
          <primitive object={m.water} attach="material" />
        )}
      </mesh>
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * 1.3, 0.1, 0]} material={m.marble}>
          <boxGeometry args={[0.22, 0.2, len]} />
        </mesh>
      ))}
      {[-1, 1].map((s) => (
        <mesh key={`g${s}`} position={[s * 4.2, 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]} material={m.grass}>
          <planeGeometry args={[5, len]} />
        </mesh>
      ))}
      {[-9, -3, 3, 9].slice(0, quality === "high" ? 4 : 2).map((z) => (
        <group key={z} position={[0, 0, z]}>
          <mesh position={[0, 0.5, 0]} material={m.waterSheet}>
            <cylinderGeometry args={[0.03, 0.08, 0.95, 10, 1, true]} />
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
          <ArcadeWall length={len} bays={bays} height={height} open position={s < 0 ? [-inner - 0.6, 0, z0] : [inner + 0.6, 0, z0 - len]} rotationY={s < 0 ? Math.PI / 2 : -Math.PI / 2} />
          <ArcadeWall
            length={len}
            bays={bays}
            height={height}
            lampColor={PATH_COLORS[s]}
            on={["paths", s < 0 ? 0 : 0.25]}
            position={s < 0 ? [-outer - 0.6, 0, z0] : [outer + 0.6, 0, z0 - len]}
            rotationY={s < 0 ? Math.PI / 2 : -Math.PI / 2}
          />
          <mesh position={[s * (inner + outer) / 2, height, z0 - len / 2]} rotation={[Math.PI / 2, 0, 0]} material={m.ceiling}>
            <planeGeometry args={[outer - inner, len]} />
          </mesh>
          {BAY_Z.map((z, i) => (
            <Lantern key={z} position={[s * 9.25, 5.4, z]} hang={1.1} seed={i + s} color={PATH_COLORS[s]} on={["paths", (s < 0 ? 0 : 0.25) + i * 0.09]} />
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
      <ArcadeWall length={9} bays={2} height={9} position={[-15, 0, -0.6]} />
      <ArcadeWall length={9} bays={2} height={9} position={[6, 0, -0.6]} />
    </group>
  );
}

export function Forecourt({ quality }) {
  return (
    <group>
      <Pool quality={quality} />
      <Galleries />
      <GoldenKey />
      <InnerGate />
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

export function CypressRow({ spots }) {
  const m = getMaterials();
  const ref = useRef();
  const geo = useMemo(() => {
    const g = new THREE.CylinderGeometry(0.05, 0.6, 3.8, 18, 6);
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const y = p.getY(i) / 3.8 + 0.5;
      const k = Math.sin(Math.min(1, y * 1.15) * Math.PI * 0.9 + 0.25) / Math.sin(0.25 + Math.PI * 0.45);
      p.setX(i, p.getX(i) * k * 0.9);
      p.setZ(i, p.getZ(i) * k * 0.9);
    }
    g.translate(0, 2.1, 0);
    g.computeVertexNormals();
    return g;
  }, []);
  useLayoutEffect(() => {
    const o = new THREE.Object3D();
    spots.forEach(([x, z], i) => {
      o.position.set(x, 0, z);
      o.updateMatrix();
      ref.current.setMatrixAt(i, o.matrix);
    });
    ref.current.instanceMatrix.needsUpdate = true;
  }, [spots]);
  return <instancedMesh ref={ref} args={[geo, m.cypress, spots.length]} />;
}
