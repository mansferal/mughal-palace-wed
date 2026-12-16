import { useFrame } from "@react-three/fiber";

// One night breeze for the whole palace garden. A single clock (advanced by <Wind/>, delta-time based)
// drives a GPU vertex sway shared by the 3D grass and the tree leaves, so nothing is animated on the
// CPU and no geometry is touched. Sway grows with height above each plant's root (roots stay planted),
// phase travels across the courtyard in world space, and slow gusts swell and settle.
export const WIND = { time: { value: 0 } };

export function Wind() {
  useFrame((_, dt) => {
    WIND.time.value += Math.min(dt, 0.05);
  });
  return null;
}

const SWAY = /* glsl */ `
#include <begin_vertex>
{
  #ifdef USE_INSTANCING
    mat4 wM = modelMatrix * instanceMatrix;
  #else
    mat4 wM = modelMatrix;
  #endif
  vec3 wp = (wM * vec4(transformed, 1.0)).xyz;
  float h = max(wp.y - wM[3].y - uWindBase, 0.0);
  float ph = dot(wp.xz, vec2(0.21, 0.17)) + uWindTime * uWindSpeed;
  float gust = 0.55 + 0.45 * sin(uWindTime * 0.31 + wp.x * 0.045 + wp.z * 0.03);
  float s = (sin(ph) + 0.35 * sin(ph * 2.7 + 1.3)) * gust;
  vec3 off = vec3(0.8, 0.0, 0.6) * (s * uWindAmp * h * h);
  off += vec3(sin(uWindTime * 6.3 + wp.x * 9.1 + wp.z * 7.3), 0.0, cos(uWindTime * 5.7 + wp.z * 8.3)) * (uWindFlutter * h * gust);
  transformed += inverse(mat3(wM)) * off;
}
`;

// amp: sway per metre^2 of height; base: rigid height (trunks); flutter: fast leaf tremble per metre.
export function addWind(mat, { amp = 0.4, base = 0, speed = 1.1, flutter = 0 } = {}) {
  if (!mat || mat.userData.wind) return mat;
  mat.userData.wind = true;
  const prev = mat.onBeforeCompile;
  mat.onBeforeCompile = (shader, renderer) => {
    prev?.call(mat, shader, renderer);
    shader.uniforms.uWindTime = WIND.time;
    shader.uniforms.uWindAmp = { value: amp };
    shader.uniforms.uWindBase = { value: base };
    shader.uniforms.uWindSpeed = { value: speed };
    shader.uniforms.uWindFlutter = { value: flutter };
    shader.vertexShader = shader.vertexShader
      .replace("void main() {", "uniform float uWindTime, uWindAmp, uWindBase, uWindSpeed, uWindFlutter;\nvoid main() {")
      .replace("#include <begin_vertex>", SWAY);
  };
  const key = mat.customProgramCacheKey?.bind(mat);
  mat.customProgramCacheKey = () => `${key ? key() : ""}|wind`;
  mat.needsUpdate = true;
  return mat;
}
