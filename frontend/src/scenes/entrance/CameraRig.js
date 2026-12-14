import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { experience } from "@/experience/store";

const { damp, lerp, degToRad } = THREE.MathUtils;
const goal = new THREE.Vector3();
const lookGoal = new THREE.Vector3();

// Intro dolly + scroll travel through the doorway + pointer/touch parallax.
export function CameraRig() {
  const look = useRef(new THREE.Vector3(0, 4.6, -6));
  const first = useRef(true);
  useFrame(({ camera, size, pointer }, delta) => {
    const dt = Math.min(delta, 0.05);
    const aspect = size.width / size.height;
    const portrait = aspect < 1;
    const fov = portrait ? 56 : 40;
    if (Math.abs(camera.fov - fov) > 0.01) {
      camera.fov = fov;
      camera.updateProjectionMatrix();
    }
    const hTan = Math.tan(degToRad(fov / 2)) * aspect;
    const fitZ = Math.max(portrait ? 13 : 18, (portrait ? 4.6 : 7.4) / hTan);
    const { dolly } = experience.intro;
    const s = experience.scroll;
    const e = s * s * (3 - 2 * s);
    const introZ = fitZ + 11 - 11 * dolly;
    const par = 1 - e;
    const y = lerp(lerp(4.2, 2.7, dolly), 2.6, e);
    goal.set(pointer.x * (portrait ? 0.7 : 1.3) * par, y + pointer.y * 0.5 * par, lerp(introZ, -7.5, e));
    lookGoal.set(pointer.x * 0.3 * par, lerp(lerp(6, 5.2, dolly), 3.4, e), -6);
    if (first.current) {
      camera.position.copy(goal);
      look.current.copy(lookGoal);
      first.current = false;
    }
    camera.position.x = damp(camera.position.x, goal.x, 2.4, dt);
    camera.position.y = damp(camera.position.y, goal.y, 2.4, dt);
    camera.position.z = damp(camera.position.z, goal.z, 3.2, dt);
    look.current.x = damp(look.current.x, lookGoal.x, 2.4, dt);
    look.current.y = damp(look.current.y, lookGoal.y, 2.4, dt);
    look.current.z = lookGoal.z;
    camera.lookAt(look.current);
  });
  return null;
}
