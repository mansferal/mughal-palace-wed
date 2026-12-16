import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Environment, Lightformer } from "@react-three/drei";
import { Sparkles } from "@/scenes/shared/Sparkles";
import * as THREE from "three";
import { experience } from "@/experience/store";
import { getMaterials } from "@/three/materials";
import { tickWater } from "@/three/pbr";
import { MOON_LIGHT_POS } from "@/scenes/shared/Sky";

const HDRI = `${process.env.PUBLIC_URL || ""}/tex/moonlit_golf_1k.hdr`;

const warm = new THREE.Color("#6b4a22");
const cool = new THREE.Color("#2a3d66");
const moonOffset = MOON_LIGHT_POS.clone().normalize().multiplyScalar(90);
// Light-space basis of the moon shadow camera (same as Object3D.lookAt builds it), used to snap the
// moving shadow frustum to whole shadow-map texels. Without snapping, every sub-texel camera move
// re-rasterises the shadow map differently and shadow edges crawl/shimmer across the palace.
const SHADOW_SPAN = 80;
const SHADOW_MAP = 2048;
const TEXEL = SHADOW_SPAN / SHADOW_MAP;
const lz = moonOffset.clone().normalize();
const lx = new THREE.Vector3().crossVectors(new THREE.Vector3(0, 1, 0), lz).normalize();
const ly = new THREE.Vector3().crossVectors(lz, lx);
const center = new THREE.Vector3();
const snapped = new THREE.Vector3();
const snap = (v) => Math.round(v / TEXEL) * TEXEL;
const smooth = (a, b, x) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

export function Atmosphere({ quality, envKey = 0 }) {
  const hi = quality === "high";
  const amb = useRef(), key = useRef(), rim = useRef(), hemi = useRef(), spill = useRef();
  const m = getMaterials();
  const target = useMemo(() => {
    const o = new THREE.Object3D();
    o.position.set(0, 4, -2);
    return o;
  }, []);
  useFrame(({ gl, scene, camera, clock }) => {
    tickWater(clock.elapsedTime);
    center.set(camera.position.x, 0, camera.position.z - 18);
    snapped
      .copy(lx).multiplyScalar(snap(center.dot(lx)))
      .addScaledVector(ly, snap(center.dot(ly)))
      .addScaledVector(lz, center.dot(lz));
    rim.current.target.position.copy(snapped);
    rim.current.position.copy(snapped).add(moonOffset);
    rim.current.target.updateMatrixWorld();
    const L = experience.intro.light, D = experience.intro.doors;
    const z = camera.position.z;
    const hall = smooth(-84, -92, z);
    const aw = experience.story.awaken;
    amb.current.color.copy(cool).lerp(warm, hall * 0.8 + aw * 0.25);
    amb.current.intensity = 0.12 + 0.1 * L + hall * 0.4 + aw * 0.08;
    hemi.current.intensity = (0.62 + 0.15 * L + aw * 0.2) * (1 - hall * 0.55);
    key.current.intensity = 2.0 * L * (1 - smooth(-4, -14, z));
    rim.current.intensity = 0.85 * (1 - hall * 0.6);
    spill.current.material.opacity = 0.6 * D * (1 - smooth(4, -2, z));
    scene.environmentIntensity = 0.22 + 0.4 * L + hall * 0.2;
    scene.fog.near = 34 - hall * 12;
    scene.fog.far = 130 - hall * 50;
    gl.toneMappingExposure = 0.78 + 0.3 * L + hall * 0.08;
  });
  return (
    <>
      <color attach="background" args={["#0b1834"]} />
      <fog attach="fog" args={["#101d38", 34, 130]} />
      <ambientLight ref={amb} color="#2a3d66" />
      <hemisphereLight ref={hemi} args={["#6a86c4", "#2a1d10"]} />
      <directionalLight color="#9fb4e0" intensity={0.42} position={[-40, 35, 70]} />
      <primitive object={target} />
      <spotLight
        ref={key}
        color="#ffd59a"
        position={[3, 12, 16]}
        angle={0.6}
        penumbra={0.75}
        decay={0}
        target={target}
        castShadow={hi}
        shadow-mapSize={[1024, 1024]}
        shadow-bias={-0.0004}
        shadow-normalBias={0.04}
        shadow-camera-near={6}
        shadow-camera-far={48}
      />
      <directionalLight
        ref={rim}
        color="#9db7e6"
        position={MOON_LIGHT_POS.toArray()}
        castShadow={hi}
        shadow-mapSize={[SHADOW_MAP, SHADOW_MAP]}
        shadow-bias={-0.0003}
        shadow-normalBias={0.05}
        shadow-radius={6}
        shadow-camera-left={-SHADOW_SPAN / 2}
        shadow-camera-right={SHADOW_SPAN / 2}
        shadow-camera-top={SHADOW_SPAN / 2}
        shadow-camera-bottom={-SHADOW_SPAN / 2}
        shadow-camera-near={1}
        shadow-camera-far={260}
      />
      {/* Rendered once; re-keyed only after a real WebGL context restore (GPU copy is lost then). */}
      <Environment key={envKey} resolution={hi ? 256 : 128} frames={1} files={HDRI}>
        <Lightformer form="rect" intensity={1.2} color="#ffc677" position={[0, 6, 10]} scale={[14, 5, 1]} />
        <Lightformer form="rect" intensity={0.7} color="#2a4a86" position={[-10, 4, 0]} rotation-y={Math.PI / 2} scale={[12, 8, 1]} />
        <Lightformer form="rect" intensity={0.7} color="#2a4a86" position={[10, 4, 0]} rotation-y={-Math.PI / 2} scale={[12, 8, 1]} />
        <Lightformer form="rect" intensity={0.5} color="#1f6b4a" position={[0, 8, -10]} scale={[16, 6, 1]} />
        <Lightformer form="ring" intensity={1.3} color="#ffe2a8" position={[0, 10, -6]} scale={4} />
      </Environment>
      <mesh ref={spill} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.47, 0.6]}>
        <planeGeometry args={[6.5, 7]} />
        <meshBasicMaterial map={m.glow} color="#ffbe5c" transparent opacity={0} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
      </mesh>
      <Sparkles count={hi ? 180 : 80} scale={[18, 10, 14]} position={[0, 5.5, 4]} size={hi ? 2.6 : 3.4} speed={0.2} color="#f2de9c" opacity={0.7} noise={0.6} />
      <Sparkles count={hi ? 120 : 50} scale={[14, 6, 30]} position={[0, 3.8, -19]} size={hi ? 2.6 : 3.4} speed={0.25} color="#ffd58a" opacity={0.7} />
      <Sparkles count={hi ? 140 : 60} scale={[28, 8, 48]} position={[0, 4.5, -61]} size={hi ? 2.8 : 3.8} speed={0.2} color="#f2de9c" opacity={0.65} />
      <Sparkles count={hi ? 120 : 50} scale={[7, 6, 32]} position={[0, 4, -105]} size={hi ? 2.8 : 3.8} speed={0.25} color="#ffd58a" opacity={0.75} />
    </>
  );
}
