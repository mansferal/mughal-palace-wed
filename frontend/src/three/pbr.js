import * as THREE from "three";
import { isOlderDevice } from "@/experience/device";

// Older devices: sample only the dominant projection (1 fetch instead of 3) and skip macro weathering.
const FAST = isOlderDevice();

// Photographic CC0 scans (Poly Haven) live in /public/tex. Loaded once, shared everywhere.
const loader = new THREE.TextureLoader();
const cache = {};

export function scan(name, { color = false, repeat, key = name } = {}) {
  if (cache[key]) return cache[key];
  const t = loader.load(`${process.env.PUBLIC_URL || ""}/tex/${name}.jpg`);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = 4;
  if (repeat) t.repeat.set(...repeat);
  if (color) t.colorSpace = THREE.SRGBColorSpace;
  cache[key] = t;
  return t;
}

const VERT_HEAD = /* glsl */ `
varying vec3 vTriPos;
varying vec3 vTriNrm;
`;
const VERT_BODY = /* glsl */ `
#include <worldpos_vertex>
{
  mat4 triModel = modelMatrix;
  #ifdef USE_INSTANCING
    triModel = modelMatrix * instanceMatrix;
  #endif
  vTriPos = (triModel * vec4(transformed, 1.0)).xyz;
  // Not normalised here: a zero-length normal (degenerate / sub-pixel triangles) would yield NaN.
  // The fragment stage normalises safely via triN().
  vTriNrm = mat3(triModel) * objectNormal;
}
`;

const FRAG_HEAD = /* glsl */ `
varying vec3 vTriPos;
varying vec3 vTriNrm;
uniform float triScale;
uniform float triNormal;
uniform float triVein;
uniform sampler2D triMap;
uniform sampler2D triNrmMap;
uniform sampler2D triRoughMap;
// NaN-safe world normal. normalize(0) and w / 0 produce NaN; a single NaN pixel is then smeared
// across the entire frame by the bloom mip-chain, making the whole palace vanish for that frame.
vec3 triN() {
  float l = dot(vTriNrm, vTriNrm);
  return l > 1e-12 ? vTriNrm * inversesqrt(l) : vec3(0.0, 1.0, 0.0);
}
vec3 triW() {
  vec3 w = pow(abs(triN()), vec3(4.0));
  return w / max(w.x + w.y + w.z, 1e-4);
}
vec4 tri(sampler2D t) {
  vec3 w = triW();
  vec3 p = vTriPos * triScale;
  #ifdef TRI_FAST
    if (w.x > w.y && w.x > w.z) return texture2D(t, p.zy);
    if (w.y > w.z) return texture2D(t, p.xz + 0.37);
    return texture2D(t, p.xy + 0.71);
  #else
  return texture2D(t, p.zy) * w.x + texture2D(t, p.xz + 0.37) * w.y + texture2D(t, p.xy + 0.71) * w.z;
  #endif
}
`;

const FRAG_MAP = /* glsl */ `
#ifdef TRI_MAP
  vec4 triC = tri(triMap);
  #ifdef TRI_MONO
    float triL = dot(triC.rgb, vec3(0.299, 0.587, 0.114)) / 0.63;
    #ifdef TRI_POLISH
      // warm ivory body, veins drifting from soft beige to a cool natural grey
      float vein = 1.0 - pow(clamp(triL, 0.0, 1.0), 1.35);
      vec3 veinTint = mix(vec3(0.8, 0.9, 1.15), vec3(1.0, 0.98, 0.93), smoothstep(0.1, 0.45, vein));
      diffuseColor.rgb *= clamp(1.0 - triVein * vein * veinTint, 0.0, 1.0);
    #else
      diffuseColor.rgb *= mix(1.0, pow(triL, 1.35), triVein);
    #endif
  #else
    diffuseColor.rgb *= mix(vec3(1.0), triC.rgb * 1.08, triVein);
  #endif
  {
    // weathering: large-scale tonal drift between blocks, rising damp near the ground,
    // and darker grime collecting on down-facing surfaces
    vec3 wp = vTriPos * triScale * 0.11;
    #ifdef TRI_FAST
    float macro = 0.5 + 0.5 * sin(wp.x * 7.0 + wp.z * 5.0) * sin(wp.y * 6.0 + wp.x * 3.0);
    #else
    float macro = texture2D(triMap, wp.xz + wp.y * 0.6).g * 0.6 + texture2D(triMap, wp.zy * 0.7 + 0.5).g * 0.4;
    #endif
    #ifdef TRI_POLISH
    // polished palace-interior marble: only gentle slab-to-slab tone variation, no weathering
    diffuseColor.rgb *= 0.95 + 0.09 * macro;
    #else
    diffuseColor.rgb *= 0.86 + 0.26 * macro;
    float damp = 1.0 - smoothstep(0.0, 1.4, vTriPos.y);
    diffuseColor.rgb *= 1.0 - 0.22 * damp;
    float under = clamp(-triN().y, 0.0, 1.0);
    diffuseColor.rgb *= 1.0 - 0.18 * under;
    #endif
  }
#endif
`;
const FRAG_ROUGH = /* glsl */ `
float roughnessFactor = roughness;
#ifdef TRI_ROUGH
  roughnessFactor *= 0.55 + 0.9 * tri(triRoughMap).g;
  #ifndef TRI_FAST
  {
    vec3 wq = vTriPos * triScale * 0.17;
    roughnessFactor *= 0.85 + 0.35 * texture2D(triRoughMap, wq.xz + wq.y).g;
  }
  #endif
#endif
`;
// Whiteout-blended triplanar normal mapping, converted to view space.
const FRAG_NORMAL = /* glsl */ `
#ifdef TRI_NRM
{
  vec3 n = triN();
  vec3 w = triW();
  vec3 p = vTriPos * triScale;
  #ifdef TRI_FAST
  vec3 tx = vec3(0.0, 0.0, 1.0), ty = tx, tz = tx;
  if (w.x > w.y && w.x > w.z) tx = texture2D(triNrmMap, p.zy).xyz * 2.0 - 1.0;
  else if (w.y > w.z) ty = texture2D(triNrmMap, p.xz + 0.37).xyz * 2.0 - 1.0;
  else tz = texture2D(triNrmMap, p.xy + 0.71).xyz * 2.0 - 1.0;
  #else
  vec3 tx = texture2D(triNrmMap, p.zy).xyz * 2.0 - 1.0;
  vec3 ty = texture2D(triNrmMap, p.xz + 0.37).xyz * 2.0 - 1.0;
  vec3 tz = texture2D(triNrmMap, p.xy + 0.71).xyz * 2.0 - 1.0;
  #endif
  tx.xy *= triNormal; ty.xy *= triNormal; tz.xy *= triNormal;
  tx = vec3(tx.xy + n.zy, abs(tx.z) * n.x);
  ty = vec3(ty.xy + n.xz, abs(ty.z) * n.y);
  tz = vec3(tz.xy + n.xy, abs(tz.z) * n.z);
  vec3 wsum = tx.zyx * w.x + ty.xzy * w.y + tz.xyz * w.z;
  float wl = dot(wsum, wsum);
  vec3 wn = wl > 1e-12 ? wsum * inversesqrt(wl) : n;
  vec3 vn = normalize((viewMatrix * vec4(wn, 0.0)).xyz);
  normal = gl_FrontFacing ? vn : -vn;
}
#endif
`;

// MeshStandardMaterial that maps scanned textures in world space (no UV stretching on any shape).
export function triplanar({ map, normalMap, roughMap, scale = 0.25, normal = 1, vein = 1, mono = false, polish = false, ...params }) {
  const mat = new THREE.MeshStandardMaterial(params);
  mat.defines = { ...(FAST && { TRI_FAST: "" }), ...(map && { TRI_MAP: "" }), ...(mono && { TRI_MONO: "" }), ...(polish && { TRI_POLISH: "" }), ...(normalMap && { TRI_NRM: "" }), ...(roughMap && { TRI_ROUGH: "" }) };
  const uniforms = {
    triScale: { value: scale },
    triNormal: { value: normal },
    triVein: { value: vein },
    triMap: { value: map || null },
    triNrmMap: { value: normalMap || null },
    triRoughMap: { value: roughMap || null },
  };
  mat.userData.tri = uniforms;
  mat.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, uniforms);
    s.vertexShader = s.vertexShader
      .replace("#include <common>", `#include <common>\n${VERT_HEAD}`)
      .replace("#include <worldpos_vertex>", VERT_BODY);
    s.fragmentShader = s.fragmentShader
      .replace("#include <common>", `#include <common>\n${FRAG_HEAD}`)
      .replace("#include <map_fragment>", `#include <map_fragment>\n${FRAG_MAP}`)
      .replace("#include <roughnessmap_fragment>", FRAG_ROUGH)
      .replace("#include <normal_fragment_maps>", `#include <normal_fragment_maps>\n${FRAG_NORMAL}`);
  };
  mat.customProgramCacheKey = () => `tri-${Object.keys(mat.defines).join("")}`;
  return mat;
}

// Real water: two scrolling ripple normal maps, sharp env/light reflections, depth-tinted colour.
export function waterMaterial({ color = "#0b2430", scale = 0.35, speed = 1, strength = 0.55, flow = [0.02, 0.012] } = {}) {
  const n1 = scan("water_normal");
  const n2 = scan("water_normal2");
  const mat = new THREE.MeshStandardMaterial({ color, roughness: 0.035, metalness: 0.0, envMapIntensity: 1.6 });
  const uniforms = {
    wTime: { value: 0 },
    wN1: { value: n1 },
    wN2: { value: n2 },
    wScale: { value: scale },
    wStrength: { value: strength },
    wFlow: { value: new THREE.Vector2(...flow) },
  };
  mat.userData.water = uniforms;
  mat.userData.speed = speed;
  mat.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, uniforms);
    s.vertexShader = s.vertexShader
      .replace("#include <common>", `#include <common>\n${VERT_HEAD}`)
      .replace("#include <worldpos_vertex>", VERT_BODY);
    s.fragmentShader = s.fragmentShader
      .replace(
        "#include <common>",
        `#include <common>\n${VERT_HEAD}\nuniform float wTime; uniform sampler2D wN1; uniform sampler2D wN2; uniform float wScale; uniform float wStrength; uniform vec2 wFlow;`
      )
      .replace(
        "#include <normal_fragment_maps>",
        `#include <normal_fragment_maps>
        {
          vec2 uv = vTriPos.xz * wScale;
          vec3 a = texture2D(wN1, uv + wFlow * wTime).xyz * 2.0 - 1.0;
          vec3 b = texture2D(wN2, uv * 1.7 - wFlow.yx * wTime * 1.3).xyz * 2.0 - 1.0;
          vec2 d = (a.xy + b.xy) * wStrength;
          vec3 wn = normalize(vec3(d.x, 1.0, d.y));
          vec3 vn = normalize((viewMatrix * vec4(wn, 0.0)).xyz);
          normal = vn;
        }`
      )
      .replace(
        "#include <dithering_fragment>",
        `#include <dithering_fragment>
        {
          float fres = pow(1.0 - clamp(dot(normalize(vViewPosition), -normal), 0.0, 1.0), 3.0);
          gl_FragColor.rgb += vec3(0.02, 0.05, 0.08) * fres;
        }`
      );
  };
  mat.customProgramCacheKey = () => "water-pbr";
  return mat;
}

// Falling water sheet: streaking, flickering translucent curtain.
export function fallingWaterMaterial() {
  const mat = new THREE.MeshStandardMaterial({
    color: "#dbefff", transparent: true, opacity: 0.38, roughness: 0.05, metalness: 0, depthWrite: false, side: THREE.DoubleSide, envMapIntensity: 1.4,
  });
  const uniforms = { wTime: { value: 0 } };
  mat.userData.water = uniforms;
  mat.userData.speed = 1;
  mat.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, uniforms);
    s.vertexShader = s.vertexShader
      .replace("#include <common>", "#include <common>\nvarying vec2 vFallUv;")
      .replace("#include <uv_vertex>", "#include <uv_vertex>\nvFallUv = uv;");
    s.fragmentShader = s.fragmentShader
      .replace("#include <common>", "#include <common>\nuniform float wTime; varying vec2 vFallUv;\nfloat h1(float n){return fract(sin(n)*43758.5453);}")
      .replace(
        "#include <alphamap_fragment>",
        `#include <alphamap_fragment>
        {
          vec2 u = vFallUv;
          float n = sin(u.x * 260.0 + sin(u.x * 41.0) * 3.0) * 0.5 + 0.5;
          float n2 = sin(u.x * 97.0 + 1.7) * 0.5 + 0.5;
          float streak = fract(u.y * 2.2 + wTime * (1.3 + n2 * 0.6) + n * 0.7);
          float s = smoothstep(0.0, 0.35, streak) * (1.0 - smoothstep(0.45, 1.0, streak));
          float glint = pow(n, 6.0) * s;
          diffuseColor.a *= 0.3 + 0.45 * s * (0.55 + 0.45 * n) + 0.35 * glint;
          diffuseColor.rgb += vec3(0.25) * glint;
          diffuseColor.a *= smoothstep(0.0, 0.1, u.y) * smoothstep(1.0, 0.88, u.y) * 0.85 + 0.15;
        }`
      );
  };
  mat.customProgramCacheKey = () => "water-fall";
  return mat;
}

const animated = new Set();
export function registerWater(mat) {
  animated.add(mat);
  return mat;
}
export function tickWater(t) {
  animated.forEach((m) => {
    m.userData.water.wTime.value = t * (m.userData.speed || 1);
  });
}
