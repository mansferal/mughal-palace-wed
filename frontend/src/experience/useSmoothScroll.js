import { useEffect, useRef } from "react";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { experience } from "./store";
import { computeStory } from "./journey";

gsap.registerPlugin(ScrollTrigger);
gsap.ticker.lagSmoothing(0);

// Lenis momentum scroll driven by the GSAP ticker; ScrollTrigger scrubs experience.scroll (0..1) over the journey section.
export function useSmoothScroll(sectionRef, { onProgress, onScroll }) {
  const lenisRef = useRef(null);
  const cbs = useRef({});
  cbs.current = { onProgress, onScroll };

  useEffect(() => {
    const lenis = new Lenis({ lerp: 0.075, smoothWheel: true, touchMultiplier: 1.1 });
    lenisRef.current = lenis;
    const tick = (time) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    lenis.on("scroll", ScrollTrigger.update);
    lenis.on("scroll", ({ scroll }) => cbs.current.onScroll?.(scroll, sectionRef.current?.offsetHeight ?? 0));
    const tween = gsap.to(experience, {
      scroll: 1,
      ease: "none",
      scrollTrigger: { trigger: sectionRef.current, start: "top top", end: "bottom bottom", scrub: 1.4 },
      onUpdate: () => {
        computeStory(experience.scroll);
        cbs.current.onProgress?.(experience.scroll);
      },
    });
    computeStory(0);
    return () => {
      tween.scrollTrigger?.kill();
      tween.kill();
      gsap.ticker.remove(tick);
      lenis.destroy();
    };
  }, [sectionRef]);

  return lenisRef;
}
