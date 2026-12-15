import * as THREE from "three";
import {
  marbleTexture, jaaliTexture, dadoTexture, glowTexture, interiorTexture, noiseTexture,
  malachiteTexture, waterTexture, ceilingTexture, rugTexture, grassTexture,
} from "./textures";

let cache;

// Shared material singletons: one GPU program per look, reused across the palace.
export function getMaterials() {
  if (cache) return cache;
  const marble = marbleTexture(512);
  marble.repeat.set(0.16, 0.16);
  const door = jaaliTexture(512, { bg: "#5a4720", line: "#ffffff", cells: 6, srgb: true });
  door.repeat.set(0.55, 0.55);
  const cage = jaaliTexture(256, { cells: 4 });
  cage.repeat.set(3, 2);
  const rough = noiseTexture(128, 70, 150);
  rough.repeat.set(2, 2);
  const water = waterTexture(256);
  water.repeat.set(3, 3);
  const ceiling = ceilingTexture(512);
  ceiling.repeat.set(2, 8);
  const rug = rugTexture();
  rug.repeat.set(1, 3);
  const grass = grassTexture(256);
  grass.repeat.set(5, 7);
  cache = {
    waterTex: water,
    water: new THREE.MeshStandardMaterial({ color: "#2a7a66", roughness: 0.08, metalness: 0.35, bumpMap: water, bumpScale: 0.5 }),
    waterSheet: new THREE.MeshStandardMaterial({ color: "#e3f4ff", transparent: true, opacity: 0.22, roughness: 0.05, depthWrite: false, side: THREE.DoubleSide }),
    ceiling: new THREE.MeshStandardMaterial({ map: ceiling, roughness: 0.45, metalness: 0.35 }),
    rug: new THREE.MeshStandardMaterial({ map: rug, roughness: 0.9 }),
    grass: new THREE.MeshStandardMaterial({ map: grass, color: "#d6ecd6", roughness: 0.95 }),
    cypress: new THREE.MeshStandardMaterial({ color: "#1d5e3e", roughness: 0.85 }),
    crystal: new THREE.MeshStandardMaterial({ color: "#fff6e0", roughness: 0.05, metalness: 0.2, emissive: "#b5862e", emissiveIntensity: 0.7 }),
    glow: glowTexture(),
    interior: interiorTexture(512),
    marble: new THREE.MeshStandardMaterial({ map: marble, bumpMap: marble, bumpScale: 0.6, color: "#fff7ea", roughness: 0.36 }),
    marbleDeep: new THREE.MeshStandardMaterial({ map: marble, color: "#e6d6b8", roughness: 0.62 }),
    dado: new THREE.MeshStandardMaterial({ map: dadoTexture(), roughness: 0.45 }),
    gold: new THREE.MeshStandardMaterial({ color: "#c9a24e", metalness: 1, roughness: 0.6, roughnessMap: rough }),
    goldAntique: new THREE.MeshStandardMaterial({ color: "#a8843a", metalness: 1, roughness: 0.75, roughnessMap: rough }),
    door: new THREE.MeshStandardMaterial({ color: "#e0b95e", map: door, bumpMap: door, bumpScale: 2.5, metalness: 1, roughness: 0.3 }),
    cage: new THREE.MeshStandardMaterial({ color: "#d4a84c", metalness: 1, roughness: 0.3, alphaMap: cage, alphaTest: 0.5, side: THREE.DoubleSide }),
    emerald: new THREE.MeshStandardMaterial({ map: (() => { const t = malachiteTexture(256); t.repeat.set(2.5, 2.5); return t; })(), roughness: 0.22, metalness: 0.1 }),
    leaf: new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.5 }),
    blossom: new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.45, emissive: "#2a1e08" }),
    flame: new THREE.MeshBasicMaterial({ color: "#ffd88a", toneMapped: false }),
  };
  return cache;
}
