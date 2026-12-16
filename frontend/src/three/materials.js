import * as THREE from "three";
import {
  jaaliTexture, dadoTexture, glowTexture, interiorTexture, noiseTexture,
  malachiteTexture, waterTexture, ceilingTexture, rugTexture, grassTexture, reliefNormal, arabesqueCanvas,
  floralPanelTexture, vineStripTexture, borderFloralTexture,
} from "./textures";
import { scan, triplanar, waterMaterial, fallingWaterMaterial, registerWater } from "./pbr";

let cache;

// Floral panels are UV-mapped paintings on polished marble: low roughness so highlights
// sweep across the glaze, relief normal so the gold outlines catch the light.
const floralMat = (t) =>
  new THREE.MeshStandardMaterial({
    map: t, normalMap: reliefNormal(t.image, 1.6, 1.2), normalScale: new THREE.Vector2(0.6, 0.6),
    color: "#ffffff", roughness: 0.32, metalness: 0, envMapIntensity: 1.1,
  });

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

  // Polished ivory-white marble: grey and warm-beige veining stays (mono scan), but the
  // beige/damp weathering is dropped so interiors read as clean, hand-polished stone.
  const marble = triplanar({
    map: marbleMap, normalMap: marbleNrm, roughMap: marbleRough, scale: 0.2, normal: 0.7, mono: true, vein: 0.8, clean: true,
    color: "#fbf7ee", roughness: 0.22, metalness: 0, envMapIntensity: 1.25,
  });
  const water = registerWater(waterMaterial());
  const marbleDS = triplanar({
    map: marbleMap, normalMap: marbleNrm, roughMap: marbleRough, scale: 0.2, normal: 0.7, mono: true, vein: 0.8, clean: true,
    color: "#f8f3e9", roughness: 0.24, metalness: 0, envMapIntensity: 1.25, side: THREE.DoubleSide,
  });
  cache = {
    marbleDS,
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
      map: marbleMap, normalMap: marbleNrm, roughMap: marbleRough, scale: 0.2, normal: 0.8, mono: true, vein: 0.7, clean: true,
      color: "#f0e9da", roughness: 0.34, metalness: 0, envMapIntensity: 1.05,
    }),
    marbleWall: triplanar({
      map: marbleMap, normalMap: marbleNrm, roughMap: marbleRough, scale: 0.14, normal: 0.55, mono: true, vein: 0.65, clean: true,
      color: "#fdfaf2", roughness: 0.18, metalness: 0, envMapIntensity: 1.4,
    }),
    sandstone: triplanar({
      map: sandMap, normalMap: sandNrm, roughMap: sandRough, scale: 0.32, normal: 1.1,
      color: "#ffae86", roughness: 0.88, metalness: 0, envMapIntensity: 0.5,
    }),
    // Hand-painted Mughal floral wall panels, mapped per-panel (painted stone, not wallpaper).
    floralRose: floralMat(floralPanelTexture(512, 17, "rose")),
    floralTulip: floralMat(floralPanelTexture(512, 41, "tulip")),
    floralIris: floralMat(floralPanelTexture(512, 63, "iris")),
    floralVase: floralMat(floralPanelTexture(512, 29, "vase")),
    floralVineV: floralMat(vineStripTexture(1024, 160, 23, true)),
    floralVineH: floralMat(vineStripTexture(1024, 160, 23, false)),
    floralBorder: floralMat(borderFloralTexture(1024, 192, 31)),
    carved: triplanar({
      map: marbleMap, normalMap: carvedNrm, roughMap: marbleRough, scale: 0.16, normal: 1.3, mono: true, vein: 0.7, clean: true,
      color: "#f7f1e6", roughness: 0.26, metalness: 0, envMapIntensity: 1.2,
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
