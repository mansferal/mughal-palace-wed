import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { experience, gateValue } from "@/experience/store";

const dir = new THREE.Vector3();
const focus = new THREE.Vector3();

// A fixed number of point lights that follow the lamps nearest to the camera.
// Keeps shader cost constant no matter how many lanterns the palace has.
export function LightPool({ spots, count, offsetY = 0 }) {
  const refs = useRef([]);
  const data = useMemo(() => spots.map((s) => ({ p: new THREE.Vector3(...s.p), c: new THREE.Color(s.c), i: s.i, on: s.on, d: 0 })), [spots]);
  useFrame(({ camera, clock }) => {
    const t = clock.elapsedTime;
    const L = experience.intro.light;
    camera.getWorldDirection(dir);
    focus.copy(camera.position).addScaledVector(dir, 5);
    focus.y -= offsetY;
    data.forEach((s) => {
      s.d = s.p.distanceTo(focus) + (gateValue(s.on) < 0.05 ? 1000 : 0);
    });
    const sorted = [...data].sort((a, b) => a.d - b.d);
    refs.current.forEach((light, k) => {
      const s = sorted[k];
      if (!light || !s) return;
      light.position.copy(s.p);
      light.color.copy(s.c);
      const fall = Math.max(0, 1 - s.d / 26);
      const flicker = 0.9 + 0.1 * Math.sin(t * 7 + k * 1.7) * Math.sin(t * 3.3 + k);
      light.intensity = s.i * L * flicker * fall * gateValue(s.on);
    });
  });
  return (
    <>
      {Array.from({ length: count }).map((_, k) => (
        <pointLight key={k} ref={(el) => (refs.current[k] = el)} distance={12} decay={2} intensity={0} />
      ))}
    </>
  );
}
