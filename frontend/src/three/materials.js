import * as THREE from "three";
import {
  jaaliTexture, dadoTexture, glowTexture, interiorTexture, noiseTexture,
  malachiteTexture, waterTexture, ceilingTexture, rugTexture, grassTexture, reliefNormal, arabesqueCanvas,
} from "./textures";
import { scan, triplanar, waterMaterial, fallingWaterMaterial, registerWater } from "./pbr";

let cache;

// Hand-painted Mughal floral artwork (alpha-keyed) with a gold-leaf mask: pigments stay matte,
// the gilded outlines and vase are metallic and catch the lamp light like real gilding.
const paintLoader = new THREE.TextureLoader();
const paintTex = (file, srgb) => {
  const t = paintLoader.load(`${process.env.PUBLIC_URL || ""}/tex/${file}.webp`);
  t.anisotropy = 8;
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  return t;
};
function paintMaterial(name, { mirrorS = false } = {}) {
  const map = paintTex(`paint_${name}`, true);
  const metal = paintTex(`paint_${name}_metal`, false);
  if (mirrorS) map.wrapS = metal.wrapS = THREE.MirroredRepeatWrapping;
  return new THREE.MeshStandardMaterial({
    name: `paint_${name}`,
    map, metalnessMap: metal, metalness: 1, roughness: 0.36, envMapIntensity: 0.85,
    transparent: true, depthWrite: false,
    // painted onto the marble surface: always wins the depth test against it, never z-fights
    polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4,
  });
}
export const PAINT_ASPECT = { tall: 640 / 1070, wide: 1024 / 449, border: 1024 / 231, roundel: 1 };

// Shared material singletons: one GPU program per look, reused across the palace.
// Stone and metal use photographic PBR scans mapped in world space (triplanar), so every
// arch, dome and column gets consistent veining, grain and micro-roughness.
export function getMaterials() {
  if (cache) return cache;
  const marbleMap = scan("marble_01_diff", { color: true });
  const marbleNrm = scan("marble_01_nor");
  const marbleRough = scan("marble_01_rough");
  const sandMap = scan("red_sandstone_wall_diff", { color: true });
  const sandNrm = scan("red_sandstone_wall_nor");
  const sandRough = scan("red_sandstone_wall_rough");
  const metalNrm = scan("metal_plate_nor");
  const metalRough = scan("metal_plate_rough");
  const woodNrm = scan("dark_wood_nor");

  const doorBw = jaaliTexture(512, { cells: 6 });
  doorBw.repeat.set(0.55, 0.55);
  const doorCol = jaaliTexture(512, { bg: "#0e3a2a", line: "#c9a24e", cells: 6, srgb: true });
  doorCol.repeat.set(0.55, 0.55);
  const doorNrm = reliefNormal(doorBw.image, 3.2, 2);
  doorNrm.repeat.set(0.55, 0.55);
  const jaliBw = jaaliTexture(512, { cells: 5 });
  const jaliNrm = reliefNormal(jaliBw.image, 3, 2);
  const rough = noiseTexture(128, 70, 150);
  rough.repeat.set(2, 2);
  const waterTex = waterTexture(256);
  waterTex.repeat.set(3, 3);
  const ceiling = ceilingTexture(512);
  ceiling.repeat.set(2, 8);
  const ceilingNrm = reliefNormal(ceiling.image, 2, 1.5);
  ceilingNrm.repeat.set(2, 8);
  const rug = rugTexture();
  rug.repeat.set(1, 3);
  const grass = grassTexture(256);
  grass.repeat.set(5, 7);
  const dado = dadoTexture();
  const carvedNrm = reliefNormal(arabesqueCanvas(512), 3.4, 2.2);

  const marble = triplanar({
    map: marbleMap, normalMap: marbleNrm, roughMap: marbleRough, scale: 0.2, normal: 0.7, mono: true, vein: 0.85,
    color: "#f4efe6", roughness: 0.3, metalness: 0, envMapIntensity: 0.9,
  });
  const water = registerWater(waterMaterial());
  const marbleDS = triplanar({
    map: marbleMap, normalMap: marbleNrm, roughMap: marbleRough, scale: 0.2, normal: 0.7, mono: true, vein: 0.85,
    color: "#efe9df", roughness: 0.32, metalness: 0, envMapIntensity: 0.9, side: THREE.DoubleSide,
  });
  // Polished ivory palace-interior marble (hall, gateway passage, forecourt arcades).
  const ivory = { map: marbleMap, normalMap: marbleNrm, roughMap: marbleRough, scale: 0.17, normal: 0.32, mono: true, polish: true };
  cache = {
    marbleIvory: triplanar({ ...ivory, vein: 0.72, color: "#fffaf1", roughness: 0.14, metalness: 0, envMapIntensity: 1.2 }),
    marbleIvoryShade: triplanar({ ...ivory, vein: 0.7, color: "#f4ead9", roughness: 0.22, metalness: 0, envMapIntensity: 0.95 }),
    paint: {
      tall: paintMaterial("tall"),
      wide: paintMaterial("wide"),
      roundel: paintMaterial("roundel"),
      border: paintMaterial("border", { mirrorS: true }),
    },
    marbleDS,
    // Rambagh-style courtyard: warm lamp-lit rooms behind the arches and glowing jali screens.
    // Emissive intensity is driven by the courtyard's "awaken" progress (Courtyard.js is the only writer).
    nicheGlow: new THREE.MeshStandardMaterial({ color: "#f4dcb0", emissive: "#ffae52", emissiveIntensity: 0.2, roughness: 0.55 }),
    jaliGlow: new THREE.MeshStandardMaterial({
      color: "#f6e6c8", emissive: "#ffb257", emissiveIntensity: 0.2, alphaMap: jaliBw, alphaTest: 0.5, normalMap: jaliNrm, roughness: 0.4, side: THREE.DoubleSide,
    }),
    // Lawn soil/turf under the 3D grass & moss (Lawn.js); texture tiles in metres via the geometry UVs.
    lawnGround: (() => {
      const t = grass.clone();
      t.repeat.set(1, 1);
      t.needsUpdate = true;
      // sits on the plinth-top plane, which has its own polygon offset: out-rank it
      return new THREE.MeshStandardMaterial({ map: t, color: "#8fae6c", roughness: 0.97, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -8 });
    })(),
    // Rose beds (Courtyard.js): leafy bushes + dusty-pink / deep-red blooms (per-instance colour).
    roseLeaf: new THREE.MeshStandardMaterial({ map: grass, color: "#7fae68", roughness: 0.85 }),
    roseBloom: new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.55 }),
    // Clipped box-hedge parterres.
    hedge: (() => {
      const t = grass.clone();
      t.repeat.set(1.6, 0.8);
      t.needsUpdate = true;
      const n = reliefNormal(grass.image, 4, 1.6);
      n.repeat.copy(t.repeat);
      return new THREE.MeshStandardMaterial({ map: t, normalMap: n, normalScale: new THREE.Vector2(1.6, 1.6), color: "#a8d08a", roughness: 0.92 });
    })(),
    waterTex,
    water,
    stream: registerWater(waterMaterial({ flow: [-0.22, 0.03], strength: 0.7, scale: 0.5 })),
    streamR: registerWater(waterMaterial({ flow: [0.22, 0.03], strength: 0.7, scale: 0.5 })),
    waterSheet: registerWater(fallingWaterMaterial()),
    ceiling: new THREE.MeshStandardMaterial({ map: ceiling, normalMap: ceilingNrm, normalScale: new THREE.Vector2(0.8, 0.8), roughness: 0.42, metalness: 0.35 }),
    rug: new THREE.MeshStandardMaterial({ map: rug, roughness: 0.92 }),
    grass: new THREE.MeshStandardMaterial({ map: grass, color: "#c7dcc6", roughness: 0.95 }),
    glow: glowTexture(),
    interior: interiorTexture(512),
    marble,
    marbleDeep: triplanar({
      map: marbleMap, normalMap: marbleNrm, roughMap: marbleRough, scale: 0.2, normal: 0.8, mono: true,
      color: "#ddd3c2", roughness: 0.5, metalness: 0, envMapIntensity: 0.7,
    }),
    sandstone: triplanar({
      map: sandMap, normalMap: sandNrm, roughMap: sandRough, scale: 0.32, normal: 1.1,
      color: "#ffae86", roughness: 0.88, metalness: 0, envMapIntensity: 0.5,
    }),
    carved: new THREE.MeshStandardMaterial({
      normalMap: carvedNrm, normalScale: new THREE.Vector2(1.3, 1.3), color: "#eee8dc", roughness: 0.4, envMapIntensity: 0.85,
    }),
    jali: new THREE.MeshStandardMaterial({
      color: "#f3ead8", alphaMap: jaliBw, alphaTest: 0.5, normalMap: jaliNrm, roughness: 0.4, side: THREE.DoubleSide,
    }),
    dado: new THREE.MeshStandardMaterial({ map: dado, normalMap: reliefNormal(dado.image, 2.2, 1.5), roughness: 0.4 }),
    gold: triplanar({
      normalMap: metalNrm, roughMap: metalRough, scale: 1.1, normal: 0.25,
      color: "#b89048", metalness: 1, roughness: 0.42, envMapIntensity: 1,
    }),
    goldAntique: triplanar({
      normalMap: metalNrm, roughMap: metalRough, scale: 1.4, normal: 0.35,
      color: "#8c6b32", metalness: 1, roughness: 0.55, envMapIntensity: 0.9,
    }),
    door: new THREE.MeshStandardMaterial({
      map: doorCol, metalnessMap: doorBw, metalness: 1, normalMap: doorNrm, normalScale: new THREE.Vector2(1.4, 1.4), roughness: 0.42,
    }),
    wood: triplanar({ normalMap: woodNrm, scale: 0.8, normal: 0.6, color: "#0d3426", roughness: 0.38, metalness: 0.05, envMapIntensity: 0.8 }),
    emerald: new THREE.MeshPhysicalMaterial({
      map: (() => { const t = malachiteTexture(256); t.repeat.set(2.5, 2.5); return t; })(),
      roughness: 0.3, metalness: 0.05, clearcoat: 0.7, clearcoatRoughness: 0.12,
    }),
    leaf: new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.5 }),
    blossom: new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.45, emissive: "#2a1e08" }),
    flame: new THREE.MeshBasicMaterial({ color: "#ffd88a", toneMapped: false }),
    roughNoise: rough,
    waterNrm: scan("water_normal", { repeat: [1.5, 14], key: "water_reflector" }),
  };
  return cache;
}
