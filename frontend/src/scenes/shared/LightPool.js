import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { experience, gateValue } from "@/experience/store";

const dir = new THREE.Vector3();
const focus = new THREE.Vector3();
const byDistance = (a, b) => a.d - b.d;
// Metres over which a lamp's light fades out before its slot is handed to the next-nearest lamp.
const HANDOFF = 3;

// A fixed number of point lights that follow the lamps nearest to the camera.
// Keeps shader cost constant no matter how many lanterns the palace has.
// Each lamp's light fades to zero as it approaches the cut-off distance (the nearest lamp that does
// NOT get a light), so re-assigning a light from one lamp to another is seamless instead of popping
// the illumination on the surrounding architecture on and off.
export function LightPool({ spots, count, offsetY = 0 }) {
  const refs = useRef([]);
  const data = useMemo(
    () => spots.map((s, idx) => ({ idx, p: new THREE.Vector3(...s.p), c: new THREE.Color(s.c), i: s.i, on: s.on, d: 0, g: 1 })),
    [spots]
  );
  const order = useMemo(() => [...data], [data]);
  useFrame(({ camera, clock }) => {
    const t = clock.elapsedTime;
    const L = experience.intro.light;
    camera.getWorldDirection(dir);
    focus.copy(camera.position).addScaledVector(dir, 5);
    focus.y -= offsetY;
    for (const s of data) {
      s.g = gateValue(s.on);
      s.d = s.p.distanceTo(focus) + (s.g < 0.01 ? 1000 : 0);
    }
    order.sort(byDistance);
    const cut = order[count] ? order[count].d : Infinity;
    refs.current.forEach((light, k) => {
      const s = order[k];
      if (!light || !s) return;
      light.position.copy(s.p);
      light.color.copy(s.c);
      const fall = Math.max(0, 1 - s.d / 26);
      const hand = Math.min(1, Math.max(0, (cut - s.d) / HANDOFF));
      // phase is tied to the lamp (not the light slot) so it stays continuous across hand-offs
      const flicker = 0.9 + 0.1 * Math.sin(t * 7 + s.idx * 1.7) * Math.sin(t * 3.3 + s.idx);
      light.intensity = s.i * L * flicker * fall * s.g * hand;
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
