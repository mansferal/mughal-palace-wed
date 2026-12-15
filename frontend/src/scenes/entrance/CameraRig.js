import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { experience } from "@/experience/store";
import { camCurve, lookCurve, focusTarget } from "@/experience/journey";

const { damp, lerp } = THREE.MathUtils;
const goal = new THREE.Vector3();
const lookGoal = new THREE.Vector3();
const smooth = (a, b, x) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

export function CameraRig() {
  const look = useRef(new THREE.Vector3(0, 16, -40));
  const first = useRef(true);
  useFrame(({ camera, size, pointer }, delta) => {
    const dt = Math.min(delta, 0.05);
    const aspect = size.width / size.height;
    const portrait = aspect < 1;
    const fov = portrait ? 58 : 42;
    if (Math.abs(camera.fov - fov) > 0.01) {
      camera.fov = fov;
      camera.updateProjectionMatrix();
    }
    const { dolly } = experience.intro;
    const s = experience.scroll;
    const t = camCurve.getUtoTmapping(s);
    camCurve.getPoint(t, goal);
    lookCurve.getPoint(t, lookGoal);
    goal.z += (1 - dolly) * 10 + (portrait ? 3.5 * smooth(0.9, 1, s) : 0);
    goal.y += (1 - dolly) * 1.2;
    lookGoal.y += (1 - dolly) * 1.5;
    const amp = lerp(portrait ? 0.6 : 1.1, 0.4, smooth(0.15, 0.3, s));
    goal.x += pointer.x * amp;
    goal.y += pointer.y * amp * 0.4;
    lookGoal.x += pointer.x * amp * 0.25;
    if (first.current) {
      camera.position.copy(goal);
      look.current.copy(lookGoal);
      first.current = false;
    }
    camera.position.x = damp(camera.position.x, goal.x, 2.6, dt);
    camera.position.y = damp(camera.position.y, goal.y, 2.6, dt);
    camera.position.z = damp(camera.position.z, goal.z, 3, dt);
    look.current.x = damp(look.current.x, lookGoal.x, 2.4, dt);
    look.current.y = damp(look.current.y, lookGoal.y, 2.4, dt);
    look.current.z = damp(look.current.z, lookGoal.z, 3, dt);
    camera.lookAt(look.current);
    focusTarget.copy(look.current);
  });
  return null;
}
