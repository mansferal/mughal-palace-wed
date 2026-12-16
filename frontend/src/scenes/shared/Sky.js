import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Stars } from "@react-three/drei";
import * as THREE from "three";
import { getMaterials } from "@/three/materials";

const MOON_DIR = new THREE.Vector3(0.2, 0.33, -0.92).normalize();
export const MOON_LIGHT_POS = MOON_DIR.clone().multiplyScalar(80);

function crescentTexture() {
  const s = 256, c = document.createElement("canvas");
  c.width = c.height = s;
  const g = c.getContext("2d");
  const gr = g.createRadialGradient(s / 2, s / 2, 70, s / 2, s / 2, 128);
  gr.addColorStop(0, "rgba(246,239,216,0.25)");
  gr.addColorStop(1, "rgba(246,239,216,0)");
  g.fillStyle = gr;
  g.fillRect(0, 0, s, s);
  g.fillStyle = "#f8f1dc";
  g.beginPath();
  g.arc(s / 2, s / 2, 62, 0, Math.PI * 2);
  g.fill();
  g.globalCompositeOperation = "destination-out";
  g.beginPath();
  g.arc(s / 2 + 26, s / 2 - 12, 58, 0, Math.PI * 2);
  g.fill();
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

const skyVert = `varying vec3 vDir;
void main(){ vDir = normalize(position); vec4 p = projectionMatrix * modelViewMatrix * vec4(position,1.0); gl_Position = p.xyww; }`;
const skyFrag = `varying vec3 vDir;
void main(){
  float h = vDir.y;
  vec3 haze = vec3(0.020, 0.040, 0.105);
  vec3 low = vec3(0.007, 0.032, 0.115);
  vec3 top = vec3(0.0012, 0.0045, 0.026);
  vec3 c = mix(haze, low, smoothstep(-0.02, 0.16, h));
  c = mix(c, top, smoothstep(0.16, 0.85, h));
  c += vec3(0.035, 0.035, 0.05) * exp(-abs(h) * 18.0);
  gl_FragColor = vec4(c, 1.0);
  #include <colorspace_fragment>
}`;

// Indigo night sky, crescent moon and stars that stay at "infinity" around the camera.
export function Sky({ quality }) {
  const group = useRef();
  const m = getMaterials();
  const { skyMat, moonTex } = useMemo(
    () => ({
      skyMat: new THREE.ShaderMaterial({ vertexShader: skyVert, fragmentShader: skyFrag, side: THREE.BackSide, depthWrite: false, fog: false }),
      moonTex: crescentTexture(),
    }),
    []
  );
  useFrame(({ camera }) => {
    group.current.position.copy(camera.position);
  });
  const moonPos = MOON_DIR.clone().multiplyScalar(150);
  return (
    <group ref={group}>
      <mesh material={skyMat} renderOrder={-10} userData={{ noCast: true, noReceive: true }}>
        <sphereGeometry args={[190, 32, 16]} />
      </mesh>
      <Stars radius={160} depth={20} count={quality === "high" ? 2200 : 900} factor={4.2} saturation={0} fade speed={0.3} />
      <mesh position={moonPos} onUpdate={(o) => o.lookAt(0, 0, 0)}>
        <planeGeometry args={[11, 11]} />
        <meshBasicMaterial map={moonTex} transparent depthWrite={false} fog={false} toneMapped={false} />
      </mesh>
      <sprite position={moonPos.clone().multiplyScalar(0.99)} scale={[46, 46, 1]}>
        <spriteMaterial map={m.glow} color="#8fa6d6" transparent opacity={0.18} depthWrite={false} fog={false} toneMapped={false} />
      </sprite>
    </group>
  );
}
