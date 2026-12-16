import { useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { WIND } from "@/three/wind";
import { gateValue } from "@/experience/store";
import { getQuality } from "@/experience/device";

const LOW = getQuality() === "low";

// Softly blinking fireflies drifting low over the lawns. Motion and blinking run entirely in the
// shader from the shared breeze clock; the soft disc is finite everywhere (no divide-by-zero), so it
// is safe for the HDR bloom pipeline. They appear once the palace awakens (single writer: useFrame).
const vert = /* glsl */ `
attribute vec3 aSeed;
uniform float uTime, uSize, uPR;
varying float vBlink;
void main() {
  float t = uTime;
  vec3 p = position + vec3(
    sin(t * (0.21 + aSeed.x * 0.22) + aSeed.y * 6.283) * 0.9,
    sin(t * (0.33 + aSeed.y * 0.25) + aSeed.z * 6.283) * 0.32,
    cos(t * (0.19 + aSeed.z * 0.2) + aSeed.x * 6.283) * 0.9);
  float b = max(0.0, sin(t * (0.55 + aSeed.x * 0.8) + aSeed.y * 19.0));
  vBlink = 0.18 + 0.82 * smoothstep(0.15, 0.95, b);
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  gl_Position = projectionMatrix * mv;
  gl_PointSize = clamp(uSize * (0.7 + aSeed.z * 0.6) * uPR / max(-mv.z, 0.5), 1.0, 48.0);
}`;
const frag = /* glsl */ `
uniform float uOpacity;
varying float vBlink;
void main() {
  float d = length(gl_PointCoord - 0.5);
  float core = smoothstep(0.22, 0.0, d);
  float halo = smoothstep(0.5, 0.0, d);
  float a = clamp(core + 0.7 * halo * halo, 0.0, 1.0);
  gl_FragColor = vec4(vec3(1.0, 0.9, 0.5) * (1.2 + 1.6 * core), a * vBlink * uOpacity);
}`;

export function Fireflies({ rects, count, y = [0.25, 1.5], seed = 1, on = ["awaken", 0.3] }) {
  const ref = useRef();
  const dpr = useThree((s) => s.viewport.dpr);
  const n = LOW ? Math.round(count * 0.5) : count;
  const geo = useMemo(() => {
    let s = seed * 7919;
    const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    const area = rects.map((q) => (q.x1 - q.x0) * (q.z1 - q.z0));
    const total = area.reduce((a, b) => a + b, 0);
    const pos = new Float32Array(n * 3), sd = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      let k = r() * total, j = 0;
      while (k > area[j] && j < rects.length - 1) k -= area[j++];
      const q = rects[j];
      pos.set([q.x0 + r() * (q.x1 - q.x0), y[0] + r() * (y[1] - y[0]), q.z0 + r() * (q.z1 - q.z0)], i * 3);
      sd.set([r(), r(), r()], i * 3);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    g.setAttribute("aSeed", new THREE.BufferAttribute(sd, 3));
    g.boundingSphere = null;
    g.computeBoundingSphere();
    g.boundingSphere.radius += 1.5;
    return g;
  }, [rects, n, y, seed]);
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: vert,
        fragmentShader: frag,
        uniforms: { uTime: WIND.time, uSize: { value: 3.4 }, uPR: { value: 1 }, uOpacity: { value: 0 } },
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    []
  );
  useFrame(() => {
    mat.uniforms.uPR.value = dpr * 40;
    mat.uniforms.uOpacity.value = gateValue(on);
    ref.current.visible = mat.uniforms.uOpacity.value > 0.01;
  });
  return <points ref={ref} geometry={geo} material={mat} />;
}
