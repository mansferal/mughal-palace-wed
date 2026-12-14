import { useEffect, useRef } from "react";
import Lenis from "lenis";
import { experience } from "./store";

// Lenis momentum scroll; maps the entrance section to experience.scroll (0..1).
export function useSmoothScroll(sectionRef, onProgress) {
  const lenisRef = useRef(null);
  const cb = useRef(onProgress);
  cb.current = onProgress;

  useEffect(() => {
    const lenis = new Lenis({ lerp: 0.075, smoothWheel: true, touchMultiplier: 1.2 });
    lenisRef.current = lenis;
    let raf;
    const loop = (t) => {
      lenis.raf(t);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    const update = () => {
      const el = sectionRef.current;
      if (!el) return;
      const max = Math.max(1, el.offsetHeight - window.innerHeight);
      const y = lenis.scroll;
      experience.scroll = Math.min(1, Math.max(0, y / max));
      cb.current?.(experience.scroll, y, el.offsetHeight);
    };
    lenis.on("scroll", update);
    update();
    return () => {
      cancelAnimationFrame(raf);
      lenis.destroy();
    };
  }, [sectionRef]);

  return lenisRef;
}
