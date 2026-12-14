import { useCallback, useEffect, useRef } from "react";
import gsap from "gsap";
import { experience } from "./store";

gsap.ticker.lagSmoothing(0);

export function useIntroTimeline({ curtainRef, setPhase, lenisRef, enabled }) {
  const tlRef = useRef();

  const play = useCallback(() => {
    const curtain = curtainRef.current;
    if (!curtain) return;
    tlRef.current?.kill();
    const i = experience.intro;
    Object.assign(i, { light: 0, doors: 0, dolly: 0 });
    setPhase("intro");
    lenisRef.current?.scrollTo(0, { immediate: true, force: true });
    lenisRef.current?.stop();
    const tl = gsap.timeline();
    tl.set(curtain, { autoAlpha: 1 })
      .fromTo(curtain.querySelector("[data-crest]"), { opacity: 0, scale: 0.9 }, { opacity: 1, scale: 1, duration: 1.3, ease: "power2.out" })
      .to(i, { light: 1, duration: 3.2, ease: "power2.inOut" }, 1.4)
      .to(curtain, { autoAlpha: 0, duration: 2.2, ease: "power2.inOut" }, 1.7)
      .to(i, { doors: 1, duration: 4, ease: "power3.inOut" }, 3.6)
      .to(i, { dolly: 1, duration: 6.2, ease: "power2.inOut" }, 3.4)
      .call(() => setPhase("title"), null, 6.6)
      .call(() => {
        setPhase("ready");
        lenisRef.current?.start();
      }, null, 9.6);
    tlRef.current = tl;
  }, [curtainRef, setPhase, lenisRef]);

  useEffect(() => {
    if (!enabled) return undefined;
    play();
    return () => {
      tlRef.current?.kill();
    };
  }, [enabled, play]);

  const skip = useCallback(() => {
    tlRef.current?.progress(1);
    Object.assign(experience.intro, { light: 1, doors: 1, dolly: 1 });
    if (curtainRef.current) gsap.set(curtainRef.current, { autoAlpha: 0 });
    setPhase("ready");
    lenisRef.current?.start();
  }, [curtainRef, setPhase, lenisRef]);

  return { skip, replay: play };
}
