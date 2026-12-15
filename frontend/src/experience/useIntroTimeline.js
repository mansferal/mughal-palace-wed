import { useCallback, useEffect, useRef } from "react";
import gsap from "gsap";
import { experience } from "./store";

gsap.ticker.lagSmoothing(0);

export function useIntroTimeline({ curtainRef, setPhase, lenisRef, enabled }) {
  const tlRef = useRef();
  const skippedRef = useRef(false);

  const play = useCallback(() => {
    const curtain = curtainRef.current;
    if (!curtain) return;
    tlRef.current?.kill();
    skippedRef.current = false;
    const i = experience.intro;
    i.dolly = 0;
    setPhase("intro");
    lenisRef.current?.scrollTo(0, { immediate: true, force: true });
    lenisRef.current?.stop();
    const tl = gsap.timeline();
    tl.set(curtain, { autoAlpha: 1 })
      .to(curtain, { autoAlpha: 0, duration: 2.6, ease: "power2.inOut" }, 0.5)
      .to(i, { dolly: 1, duration: 7, ease: "power2.inOut" }, 0.6)
      .call(() => setPhase("title"), null, 2.4)
      .call(() => {
        setPhase("ready");
        lenisRef.current?.start();
      }, null, 6.2);
    tlRef.current = tl;
  }, [curtainRef, setPhase, lenisRef]);

  useEffect(() => {
    if (!enabled || skippedRef.current) return undefined;
    play();
    return () => {
      tlRef.current?.kill();
    };
  }, [enabled, play]);

  const skip = useCallback(() => {
    skippedRef.current = true;
    tlRef.current?.progress(1);
    Object.assign(experience.intro, { dolly: 1 });
    if (curtainRef.current) gsap.set(curtainRef.current, { autoAlpha: 0 });
    setPhase("ready");
    lenisRef.current?.start();
  }, [curtainRef, setPhase, lenisRef]);

  return { skip, replay: play };
}
