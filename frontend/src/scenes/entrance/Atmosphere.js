import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Environment, Lightformer, Sparkles, Stars } from "@react-three/drei";
import * as THREE from "three";
import { experience } from "@/experience/store";
import { getMaterials } from "@/three/materials";

export function Atmosphere({ quality }) {
  const hi = quality === "high";
  const amb = useRef(), key = useRef(), rim = useRef(), hemi = useRef(), spill = useRef();
  const m = getMaterials();
  useFrame(({ gl, scene }) => {
    const L = experience.intro.light, D = experience.intro.doors;
    amb.current.intensity = 0.05 + 0.15 * L;
    hemi.current.intensity = 0.06 + 0.22 * L;
    key.current.intensity = 0.85 * L;
    rim.current.intensity = 0.2 + 0.5 * L;
    spill.current.material.opacity = 0.75 * D;
    scene.environmentIntensity = 0.1 + 0.55 * L;
    gl.toneMappingExposure = 0.45 + 0.5 * L;
  });
  return (
    <>
      <color attach="background" args={["#03140E"]} />
      <fog attach="fog" args={["#03140E", 20, 52]} />
      <ambientLight ref={amb} color="#2b5a44" />
      <hemisphereLight ref={hemi} args={["#3d6e57", "#2a1a08"]} />
      <directionalLight ref={key} color="#ffd59a" position={[4, 10, 16]} />
      <directionalLight ref={rim} color="#86b8a0" position={[-10, 14, -8]} />
      <Environment resolution={hi ? 128 : 64} frames={1}>
        <Lightformer form="rect" intensity={2.2} color="#ffc677" position={[0, 6, 10]} scale={[14, 5, 1]} />
        <Lightformer form="rect" intensity={1.2} color="#1f6b4a" position={[-10, 4, 0]} rotation-y={Math.PI / 2} scale={[12, 8, 1]} />
        <Lightformer form="rect" intensity={1.2} color="#1f6b4a" position={[10, 4, 0]} rotation-y={-Math.PI / 2} scale={[12, 8, 1]} />
        <Lightformer form="ring" intensity={3} color="#ffe2a8" position={[0, 10, -6]} scale={4} />
      </Environment>
      <mesh ref={spill} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.47, 0.6]}>
        <planeGeometry args={[6.5, 7]} />
        <meshBasicMaterial map={m.glow} color="#ffbe5c" transparent opacity={0} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
      </mesh>
      <Sparkles count={hi ? 260 : 110} scale={[18, 11, 12]} position={[0, 5.5, 3]} size={hi ? 3.2 : 4} speed={0.25} color="#f2de9c" opacity={0.85} noise={0.6} />
      <Sparkles count={hi ? 90 : 40} scale={[4.5, 7, 5]} position={[0, 3.8, -1.5]} size={hi ? 4 : 5} speed={0.4} color="#ffd58a" opacity={0.9} />
      <Stars radius={70} depth={25} count={hi ? 1600 : 600} factor={3} saturation={0} fade speed={0.4} />
    </>
  );
}
