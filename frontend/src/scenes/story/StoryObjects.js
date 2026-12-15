import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { frameShape, archTube, balusterBase, flutedColumn } from "@/three/geometry";
import { getMaterials } from "@/three/materials";
import { malachiteTexture } from "@/three/textures";
import { experience } from "@/experience/store";
import { Lantern } from "@/scenes/entrance/Lanterns";

function parchmentTexture() {
  const w = 768, h = 540, c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const draw = () => {
    const g = c.getContext("2d");
    const gr = g.createRadialGradient(w / 2, h / 2, 40, w / 2, h / 2, w * 0.7);
    gr.addColorStop(0, "#fbf3df");
    gr.addColorStop(1, "#e6d3a8");
    g.fillStyle = gr;
    g.fillRect(0, 0, w, h);
    g.strokeStyle = "#a8843a";
    g.lineWidth = 6;
    g.strokeRect(26, 26, w - 52, h - 52);
    g.lineWidth = 2;
    g.strokeRect(42, 42, w - 84, h - 84);
    g.fillStyle = "#6b5220";
    g.textAlign = "center";
    g.font = '600 92px "Cinzel", serif';
    g.fillText("NIKAH", w / 2, 230);
    g.font = 'italic 44px "Cormorant Garamond", serif';
    g.fillText("a sacred covenant", w / 2, 300);
    g.font = '500 30px "Cinzel", serif';
    g.fillText("SHAHROZ  ·  AFREEN", w / 2, 380);
  };
  draw();
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  document.fonts?.ready.then(() => {
    draw();
    t.needsUpdate = true;
  });
  return t;
}

// Scene 5: ivory parchment on an ornate gold stand, flanked by two golden seals.
export function Covenant({ position }) {
  const m = getMaterials();
  const g = useMemo(() => ({ base: balusterBase(0.45, 24), col: flutedColumn(0.07, 0.09, 1.05, 10), tex: parchmentTexture() }), []);
  const glows = useRef([]);
  const sealMat = useMemo(() => m.gold.clone(), [m]);
  useFrame(() => {
    const v = experience.story.covenant;
    glows.current.forEach((s) => s && (s.material.opacity = 0.75 * v));
    sealMat.emissive.set("#7a5414").multiplyScalar(v * 0.9);
  });
  return (
    <group position={position}>
      <mesh geometry={g.base} material={m.goldAntique} />
      <mesh geometry={g.col} position={[0, 0.88, 0]} material={m.gold} />
      <group position={[0, 1.42, 0]} rotation={[0.55, 0, 0]}>
        <mesh material={m.gold}>
          <boxGeometry args={[1.32, 0.04, 0.96]} />
        </mesh>
        <mesh position={[0, 0.025, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[1.16, 0.82]} />
          <meshStandardMaterial map={g.tex} roughness={0.85} />
        </mesh>
        {[-1, 1].map((s, i) => (
          <group key={s} position={[s * 0.48, 0.05, 0.38]}>
            <mesh material={sealMat}>
              <cylinderGeometry args={[0.11, 0.11, 0.035, 28]} />
            </mesh>
            <mesh position={[0, 0.02, 0]} material={m.emerald}>
              <cylinderGeometry args={[0.06, 0.06, 0.02, 20]} />
            </mesh>
            <sprite ref={(el) => (glows.current[i] = el)} position={[0, 0.1, 0]} scale={[0.9, 0.9, 1]}>
              <spriteMaterial map={m.glow} color="#ffd27a" transparent opacity={0} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
            </sprite>
          </group>
        ))}
      </group>
    </group>
  );
}

// Scene 7: a magnificent golden arch framing the emerald invitation panel.
export function InvitationArch({ position }) {
  const m = getMaterials();
  const g = useMemo(() => {
    const tex = malachiteTexture(512);
    tex.repeat.set(1, 1);
    return {
      frame: new THREE.ExtrudeGeometry(frameShape(8.4, 8.6, 2.8, 3.6, 3.6, 9, 0.22), { depth: 0.5, bevelEnabled: true, bevelThickness: 0.05, bevelSize: 0.05, bevelSegments: 2 }),
      trim: archTube(2.78, 3.6, 3.6, { cusps: 9, depth: 0.22, radius: 0.06, z: 0.58 }),
      trim2: archTube(3.2, 3.6, 4.1, { radius: 0.045, z: 0.58 }),
      panel: new THREE.MeshStandardMaterial({ map: tex, color: "#3f8a68", roughness: 0.3, metalness: 0.1 }),
    };
  }, []);
  const glow = useRef();
  useFrame(() => {
    glow.current.material.opacity = 0.45 * experience.story.invite;
  });
  return (
    <group position={position}>
      <mesh geometry={g.frame} material={m.gold} />
      <mesh geometry={g.trim} material={m.goldAntique} />
      <mesh geometry={g.trim2} material={m.goldAntique} />
      <mesh position={[0, 3.6, -0.2]} material={g.panel}>
        <planeGeometry args={[5.8, 7.4]} />
      </mesh>
      <sprite ref={glow} position={[0, 3.8, 0.3]} scale={[9, 9, 1]}>
        <spriteMaterial map={m.glow} color="#ffcf7a" transparent opacity={0} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
      </sprite>
      <Lantern position={[-3.75, 7.2, 0.3]} hang={1.2} arm={-1} seed={3} on={["invite", 0]} />
      <Lantern position={[3.75, 7.2, 0.3]} hang={1.2} arm={1} seed={4} on={["invite", 0]} />
    </group>
  );
}
