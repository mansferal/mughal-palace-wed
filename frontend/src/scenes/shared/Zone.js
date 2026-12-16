import { useEffect, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";

// Metres of hysteresis: a visible zone stays visible until the camera is clearly past its edge,
// so a camera hovering at a boundary (scroll jitter, touch momentum) cannot toggle it every frame.
const HYST = 0.75;

// Hides a region when the camera is outside [minZ, maxZ] to save GPU on phones.
// This is the only writer of the group's visibility.
export function Zone({ minZ = -Infinity, maxZ = Infinity, children }) {
  const g = useRef();
  useFrame(({ camera }) => {
    const z = camera.position.z;
    const pad = g.current.visible ? HYST : 0;
    g.current.visible = z >= minZ - pad && z <= maxZ + pad;
  });
  return <group ref={g}>{children}</group>;
}

// Pre-compiles shaders, enables shadows on the high tier, then reports ready.
export function SceneReady({ onReady, shadows }) {
  const { gl, scene, camera } = useThree();
  useEffect(() => {
    if (shadows) {
      scene.traverse((o) => {
        if (o.isMesh && !o.material?.transparent) {
          o.castShadow = !o.userData.noCast;
          o.receiveShadow = !o.userData.noReceive;
        }
      });
    }
    try {
      gl.compile(scene, camera);
    } catch (e) {
      console.warn(e);
    }
    let r2;
    const r1 = requestAnimationFrame(() => {
      r2 = requestAnimationFrame(() => onReady?.());
    });
    return () => {
      cancelAnimationFrame(r1);
      cancelAnimationFrame(r2);
    };
  }, [gl, scene, camera, onReady, shadows]);
  return null;
}
