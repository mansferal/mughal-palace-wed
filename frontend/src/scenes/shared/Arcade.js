import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { archHole, archTube, mughalColumn } from "@/three/geometry";
import { getMaterials } from "@/three/materials";
import { gateValue } from "@/experience/store";
import { Instanced, Chhajja, Merlons } from "./Ornaments";
import { Paintings, Frieze, paintAt, archHalfAt } from "./Painted";
import { PAINT_ASPECT } from "@/three/materials";

const LOW = { y0: 0.6, half: 1.5, springH: 2.7, rise: 2.0 };
let colGeo;

// Selective hand-painted decoration for an ivory-marble arcade (local space, front face +z).
// Spandrel roundels beside every arch, a floral frieze and large panels where the wall is tall
// enough, and tall floral panels on alternate piers - the rest of the marble is left plain.
function paintLayout({ length, bays, height, depth, upper, piers }) {
  const bay = length / bays;
  const bayHalf = bay / 2;
  const z = depth + 0.046;
  const springY = LOW.y0 + LOW.springH;
  const hasCols = bay > 3.6;
  const tall = height >= 8;
  const frieze = tall ? { h: 0.42, y: springY + LOW.rise + 0.63 } : null;
  const ceiling = frieze ? frieze.y - frieze.h / 2 - 0.06 : height - 1.2;
  const roundels = [], panels = [], pierPanels = [];
  const ry = springY + LOW.rise * 0.72;
  const a = archHalfAt(LOW.half + 0.16, LOW.rise + 0.16, ry - springY) + 0.14;
  const X = bayHalf - (hasCols ? 0.27 : 0.08);
  const d = Math.min(1.0, X - a - 0.06, (ceiling - ry) * 2);
  for (let i = 0; i < bays; i++) {
    const cx = (i + 0.5) * bay;
    if (d > 0.4) [-1, 1].forEach((s) => roundels.push(paintAt(cx + s * (a + (X - a) / 2), ry, z, d, d)));
    if (frieze && !upper) {
      const y0 = frieze.y + frieze.h / 2 + 0.16;
      let h = Math.min(1.5, height - 1.15 - y0);
      let w = h * PAINT_ASPECT.wide;
      if (w > bay - 0.9) { w = bay - 0.9; h = w / PAINT_ASPECT.wide; }
      if (h > 0.6) panels.push(paintAt(cx, y0 + h / 2, z, w, h));
    }
  }
  const pierHalf = bayHalf - (LOW.half + 0.21);
  for (let k = 1; k < bays; k++) {
    if (piers === "none" || (piers === "alternate" && k % 2 === 0)) continue;
    const px = k * bay;
    const avail = hasCols ? pierHalf - 0.3 : pierHalf * 2 - 0.2;
    const w = avail - 0.06;
    if (w < 0.32) continue;
    const h = w / PAINT_ASPECT.tall;
    const y = Math.min(springY - 0.25 - h / 2, LOW.y0 + 0.62 + h / 2);
    if (hasCols) [-1, 1].forEach((s) => pierPanels.push(paintAt(px + s * (0.3 + avail / 2), y, z, w, h)));
    else pierPanels.push(paintAt(px, y, z, w, h));
  }
  return { roundels, panels, pierPanels, frieze: frieze && { ...frieze, z } };
}

// A wall of cusped arches with engaged carved columns, inlay trims, jali screens,
// a bracketed chhajja and merlon crest. Local x: 0..length, faces +z.
// stone: "sandstone" (courtyard / exterior), "marble", or "ivory" = polished palace-interior marble
// with hand-painted florals (`piers`: "alternate" | "all" | "none"). `glow`: lamp-lit rooms behind the arches.
export function ArcadeWall({ length, bays, height = 9, depth = 0.6, upper, lamps = true, open = false, lampColor = "#ffb04a", on, position, rotationY = 0, stone = "sandstone", piers = "alternate", glow = false }) {
  const m = getMaterials();
  const ivory = stone === "ivory";
  const wallMat = ivory ? m.marbleIvory : stone === "marble" ? m.marble : m.sandstone;
  const trimMat = stone === "sandstone" ? m.marble : m.gold;
  const nicheMat = glow ? m.nicheGlow : ivory ? m.marbleIvoryShade : m.marbleDeep;
  const paint = useMemo(
    () => (ivory ? paintLayout({ length, bays, height, depth, upper, piers }) : null),
    [ivory, length, bays, height, depth, upper, piers]
  );
  const bay = length / bays;
  const lampRef = useRef();
  useFrame(() => {
    if (lampRef.current) lampRef.current.material.opacity = 0.8 * gateValue(on);
  });
  const data = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(0, 0);
    s.lineTo(length, 0);
    s.lineTo(length, height);
    s.lineTo(0, height);
    s.closePath();
    const t1 = [], t2 = [], lampPos = [], cols = [];
    const o = new THREE.Object3D();
    for (let i = 0; i <= bays; i++) {
      o.position.set(i * bay, 0, depth + 0.1);
      o.updateMatrix();
      cols.push(o.matrix.clone());
    }
    for (let i = 0; i < bays; i++) {
      const cx = (i + 0.5) * bay;
      s.holes.push(archHole(cx, LOW.y0, LOW.half, LOW.springH, LOW.rise, 5, 0.12));
      o.position.set(cx, 0, depth + 0.04);
      o.updateMatrix();
      t1.push(o.matrix.clone());
      if (upper) {
        s.holes.push(archHole(cx, upper.y0, upper.half, upper.springH, upper.rise, 5, 0.08));
        t2.push(o.matrix.clone());
      }
      lampPos.push(cx, LOW.y0 + 0.45, 0.25);
    }
    const lampGeo = new THREE.BufferGeometry();
    lampGeo.setAttribute("position", new THREE.Float32BufferAttribute(lampPos, 3));
    if (!colGeo) colGeo = mughalColumn(LOW.y0 + LOW.springH + LOW.rise * 0.6, 0.14, 20);
    return {
      wall: new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: true, bevelThickness: 0.04, bevelSize: 0.04, bevelSegments: 2, curveSegments: 24 }),
      trim: archTube(LOW.half + 0.16, LOW.y0 + LOW.springH, LOW.rise + 0.16, { radius: 0.05, y0: LOW.y0 }),
      trimUp: upper && archTube(upper.half + 0.12, upper.y0 + upper.springH, upper.rise + 0.12, { radius: 0.04, y0: upper.y0 }),
      t1, t2, lampGeo, cols: bay > 3.6 ? cols : [],
    };
  }, [length, bays, height, depth, upper, bay]);
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <mesh geometry={data.wall} material={wallMat} castShadow receiveShadow />
      {!open && (
        <mesh position={[length / 2, height / 2, -0.03]} material={nicheMat} receiveShadow>
          <planeGeometry args={[length, height]} />
        </mesh>
      )}
      {upper && (
        <mesh position={[length / 2, upper.y0 + (upper.springH + upper.rise) / 2, depth * 0.45]} material={glow ? m.jaliGlow : m.jali}>
          <planeGeometry args={[length, upper.springH + upper.rise + 0.2]} />
        </mesh>
      )}
      <Instanced geo={data.trim} material={trimMat} matrices={data.t1} castShadow={false} />
      {upper && <Instanced geo={data.trimUp} material={trimMat} matrices={data.t2} castShadow={false} />}
      {data.cols.length > 0 && <Instanced geo={colGeo} material={ivory ? m.marbleIvory : m.marble} matrices={data.cols} />}
      {paint && (
        <>
          <Paintings kind="roundel" matrices={paint.roundels} />
          <Paintings kind="wide" matrices={paint.panels} />
          <Paintings kind="tall" matrices={paint.pierPanels} />
          {paint.frieze && <Frieze length={length - 0.3} height={paint.frieze.h} position={[length / 2, paint.frieze.y, paint.frieze.z]} />}
        </>
      )}
      <mesh position={[length / 2, LOW.y0 - 0.25, depth + 0.04]} material={ivory ? m.marbleIvoryShade : m.marble} receiveShadow>
        <boxGeometry args={[length, 0.14, 0.1]} />
      </mesh>
      <group position={[0, height - 0.75, depth]}>
        <Chhajja length={length} y={0} depth={0.8} spacing={1.15} material={ivory ? m.marbleIvory : m.marble} />
      </group>
      <mesh position={[length / 2, height - 0.1, depth / 2]} material={wallMat} castShadow>
        <boxGeometry args={[length, 0.24, depth + 0.3]} />
      </mesh>
      <group position={[length / 2, 0, depth / 2]}>
        <Merlons width={length} y={height + 0.02} material={wallMat} step={0.7} />
      </group>
      {lamps && !open && (
        <points ref={lampRef} geometry={data.lampGeo}>
          <pointsMaterial map={m.glow} color={lampColor} size={1.6} transparent opacity={0.8} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
        </points>
      )}
    </group>
  );
}
