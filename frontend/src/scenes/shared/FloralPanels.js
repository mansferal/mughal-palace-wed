import { useMemo } from "react";
import { getMaterials } from "@/three/materials";

// Thin painted-marble panels set a few centimetres proud of the wall, each an independent
// UV-mapped mesh so artwork follows the panel, never a wallpaper repeat.
const THICK = 0.035;

export function FloralPanel({ position, rotation = [0, 0, 0], w = 1.4, h = 2.2, material = "floralRose" }) {
  const m = getMaterials();
  return (
    <mesh position={position} rotation={rotation} material={m[material]} castShadow={false}>
      <boxGeometry args={[w, h, THICK]} />
    </mesh>
  );
}

// Corridor scheme: alternating plain marble and decorated panels on both walls, a vine frieze
// above the arch spring line, vase paintings inside each arch niche, and a restrained
// floral border where wall meets vault.
export function CorridorFlorals({ half = 4.2, z0 = -2, len = 34, bays = 6, height = 9.6 }) {
  const m = getMaterials();
  const bay = len / bays;
  const items = useMemo(() => {
    const out = [];
    const mats = ["floralRose", "floralTulip", "floralIris"];
    for (let i = 0; i < bays; i++) {
      const z = z0 - bay * (i + 0.5);
      const decorated = i % 2 === 0;
      [-1, 1].forEach((s) => {
        const x = s * (half + 0.18);
        const ry = s > 0 ? -Math.PI / 2 : Math.PI / 2;
        if (decorated) out.push({ k: "panel", p: [x, 3.6, z], r: [0, ry, 0], w: 1.9, h: 2.9, m: mats[i % 3] });
        else out.push({ k: "plain", p: [x, 3.6, z], r: [0, ry, 0], w: 1.9, h: 2.9 });
        out.push({ k: "vine", p: [x, 5.85, z], r: [0, ry, 0], w: bay * 0.82, h: 0.62, m: "floralVineV" });
        out.push({ k: "vine", p: [x, 6.15, z], r: [0, ry, 0], w: bay * 0.82, h: 0.4, m: "floralBorder" });
        // recessed vase painting inside the arch niche, just proud of the wall's backing plane
        out.push({ k: "vase", p: [s * (half + 0.56), 1.5, z], r: [0, ry, 0], w: 1.15, h: 1.75, m: "floralVase" });
      });
    }
    return out;
  }, [half, z0, len, bays, bay]);
  return (
    <group>
      {items.map((it, i) =>
        it.k === "vine" ? (
          <mesh key={i} position={it.p} rotation={it.r} material={m[it.m]}>
            <planeGeometry args={[it.w, it.h]} />
          </mesh>
        ) : it.k === "panel" || it.k === "vase" ? (
          <mesh key={i} position={it.p} rotation={it.r} material={m[it.m]}>
            <boxGeometry args={[THICK, it.h, it.w]} />
          </mesh>
        ) : (
          <mesh key={i} position={it.p} rotation={it.r} material={m.marbleWall}>
            <boxGeometry args={[THICK, it.h, it.w]} />
          </mesh>
        )
      )}
    </group>
  );
}
