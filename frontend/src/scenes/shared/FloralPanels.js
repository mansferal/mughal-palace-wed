import { useMemo } from "react";
import { getMaterials } from "@/three/materials";

// Painted-marble artwork for the corridor/royal hall walls. All pieces sit slightly proud of
// the surfaces they decorate, clear of the arch trims, frames and chhajja slabs:
// - large panels inside each arch niche recess (wall face 4.2, recess backing 4.77),
//   alternating decorated floral and plain polished marble,
// - a vine frieze on the solid spandrel band between the lower and upper arches,
// - a restrained floral border along the wall top below the vault.
// Each panel is an independent UV-mapped mesh, so artwork never repeats like wallpaper.
export function CorridorFlorals({ half = 4.2, z0 = -2, len = 34, bays = 6 }) {
  const m = getMaterials();
  const bay = len / bays;
  const centres = useMemo(() => Array.from({ length: bays }, (_, i) => z0 - bay * (i + 0.5)), [z0, len, bays, bay]);
  const face = half - 0.03;
  const niche = half + 0.52; // inside the recess, 3cm proud of the backing plane
  const mats = ["floralRose", "floralTulip", "floralIris"];
  const ry = (s) => (s > 0 ? -Math.PI / 2 : Math.PI / 2);
  return (
    <group>
      {centres.map((z, i) =>
        [-1, 1].map((s) => (
          <group key={`${z}${s}`}>
            <mesh position={[s * niche, 2.45, z]} material={m[i % 2 === 0 ? mats[i % 3] : "marbleWall"]}>
              <boxGeometry args={[0.035, 3.6, 2.6]} />
            </mesh>
            <mesh position={[s * face, 5.85, z]} rotation={[0, ry(s), 0]} material={m.floralVineH}>
              <planeGeometry args={[bay * 0.8, 0.5]} />
            </mesh>
            <mesh position={[s * face, 9.25, z]} rotation={[0, ry(s), 0]} material={m.floralBorder}>
              <planeGeometry args={[bay * 0.8, 0.5]} />
            </mesh>
          </group>
        ))
      )}
    </group>
  );
}
