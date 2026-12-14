import * as THREE from "three";
import { marbleTexture, jaaliTexture, dadoTexture, glowTexture, interiorTexture } from "./textures";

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
  cache = {
    glow: glowTexture(),
    interior: interiorTexture(512),
    marble: new THREE.MeshStandardMaterial({ map: marble, color: "#fff7ea", roughness: 0.4 }),
    marbleDeep: new THREE.MeshStandardMaterial({ map: marble, color: "#e6d6b8", roughness: 0.62 }),
    dado: new THREE.MeshStandardMaterial({ map: dadoTexture(), roughness: 0.45 }),
    gold: new THREE.MeshStandardMaterial({ color: "#d9b25a", metalness: 1, roughness: 0.26 }),
    goldAntique: new THREE.MeshStandardMaterial({ color: "#a8843a", metalness: 1, roughness: 0.38 }),
    door: new THREE.MeshStandardMaterial({ color: "#e0b95e", map: door, bumpMap: door, bumpScale: 2.5, metalness: 1, roughness: 0.3 }),
    cage: new THREE.MeshStandardMaterial({ color: "#d4a84c", metalness: 1, roughness: 0.3, alphaMap: cage, alphaTest: 0.5, side: THREE.DoubleSide }),
    emerald: new THREE.MeshStandardMaterial({ color: "#0d5a3b", roughness: 0.28, metalness: 0.15 }),
    leaf: new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.5 }),
    blossom: new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.45, emissive: "#2a1e08" }),
    flame: new THREE.MeshBasicMaterial({ color: "#ffd88a", toneMapped: false }),
  };
  return cache;
}
