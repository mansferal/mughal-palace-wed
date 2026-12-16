import { useMemo } from "react";
import { getMaterials } from "@/three/materials";

// Thin painted-marble panels set a few centimetres proud of the wall, each an independent
// UV-mapped mesh so artwork follows the panel, never a wallpaper repeat.
// Corridor walls: interior face at |x| = half; bay centres hold open niches (backing 0.6 m
// behind), so wall panels go on the solid piers between bays and friezes on the band above
// each arch crown. Paintings inside the niches sit just proud of the recessed backing.
const THICK = 0.035;

export function CorridorFlorals({ half = 4.2, z0 = -2, len = 34, bays = 6, height = 9.6 }) {
  const m = getMaterials();
  const bay = len / bays;
  const piers = useMemo(() => Array.from({ length: bays - 1 }, (_, i) => z0 - bay * (i + 1)), [z0, len, bays, bay]);
  const centres = useMemo(() => Array.from({ length: bays }, (_, i) => z0 - bay * (i + 0.5)), [z0, len, bays, bay]);
  const face = half - 0.03;
  const mats = ["floralRose", "floralTulip", "floralIris"];
  return (
    <group>
      {piers.map((z, i) =>
        [-1, 1].map((s) =>
          i % 2 === 0 ? (
            <mesh key={`p${i}${s}`} position={[s * face, 3.3, z]} material={m[mats[i % 3]]}>
              <boxGeometry args={[THICK, 2.9, 1.9]} />
            </mesh>
          ) : (
            <mesh key={`p${i}${s}`} position={[s * face, 3.3, z]} material={m.marbleWall}>
              <boxGeometry args={[THICK, 2.9, 1.9]} />
            </mesh>
          )
        )
      )}
      {centres.map((z) =>
        [-1, 1].map((s) => (
          <group key={`f${z}${s}`}>
            <mesh position={[s * face, 5.6, z]} rotation={[0, s > 0 ? -Math.PI / 2 : Math.PI / 2, 0]} material={m.floralVineH}>
              <planeGeometry args={[bay * 0.8, 0.56]} />
            </mesh>
            <mesh position={[s * face, 6.15, z]} rotation={[0, s > 0 ? -Math.PI / 2 : Math.PI / 2, 0]} material={m.floralBorder}>
              <planeGeometry args={[bay * 0.8, 0.36]} />
            </mesh>
            <mesh position={[s * (half + 0.56), 1.5, z]} material={m.floralVase}>
              <boxGeometry args={[THICK, 1.75, 1.15]} />
            </mesh>
          </group>
        ))
      )}
    </group>
  );
}
