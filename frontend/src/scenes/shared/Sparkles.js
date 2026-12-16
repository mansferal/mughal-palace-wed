import { forwardRef, useCallback, useImperativeHandle, useRef } from "react";
import { Sparkles as DreiSparkles } from "@react-three/drei";

// drei's sparkle shader computes `0.05 / distanceToCenter - 0.1`: at the centre pixel of a small
// (distant) particle that divides by zero (Inf), and at the sprite corners it goes negative.
// The 8-bit screen buffer clamps both, but the HDR (HalfFloat) post-processing buffer stores them
// raw and Bloom's mip-chain turns them into NaN across the entire frame - the whole palace blinks
// black. Same look, finite range: cores still reach bright HDR values for bloom, never Inf/negative.
const UNSAFE = "float strength = 0.05 / distanceToCenter - 0.1;";
const SAFE = "float strength = clamp(0.05 / max(distanceToCenter, 0.0125) - 0.1, 0.0, 4.0);";

export const Sparkles = forwardRef(function Sparkles(props, ref) {
  const inner = useRef(null);
  useImperativeHandle(ref, () => inner.current, []);
  const attach = useCallback((points) => {
    inner.current = points;
    const mat = points?.material;
    if (mat?.fragmentShader?.includes(UNSAFE)) {
      mat.fragmentShader = mat.fragmentShader.replace(UNSAFE, SAFE);
      mat.needsUpdate = true;
    } else if (mat?.fragmentShader && !mat.fragmentShader.includes(SAFE) && process.env.NODE_ENV !== "production") {
      console.warn("[Sparkles] drei shader changed - NaN-safe patch not applied; re-check scenes/shared/Sparkles.js");
    }
  }, []);
  return <DreiSparkles ref={attach} {...props} />;
});
