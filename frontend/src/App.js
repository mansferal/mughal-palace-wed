import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from "react";
import "lenis/dist/lenis.css";
import "@/App.css";
import { detectWebGL, getQuality } from "@/experience/device";
import { ENTRANCE_SCROLL_VH } from "@/experience/config";
import { OPENING_END, INVITE_AT } from "@/experience/journey";
import { experience } from "@/experience/store";
import { setAmbientAudio } from "@/experience/audio";
import { useSmoothScroll } from "@/experience/useSmoothScroll";
import { useIntroTimeline } from "@/experience/useIntroTimeline";
import { TopBar } from "@/components/overlay/TopBar";
import { IntroCurtain } from "@/components/overlay/IntroCurtain";
import { TitleReveal } from "@/components/overlay/TitleReveal";
import { ScrollIndicator } from "@/components/overlay/ScrollIndicator";
import { ChapterTeaser } from "@/components/overlay/ChapterTeaser";
import { WebGLFallback } from "@/components/overlay/WebGLFallback";
import { SceneBoundary } from "@/components/overlay/SceneBoundary";
import { JourneyHUD } from "@/components/overlay/JourneyHUD";

const scenePromise = import("@/scenes/entrance/EntranceScene");
const EntranceScene = lazy(() => scenePromise);
const smooth = (a, b, x) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

function Experience({ onFail }) {
  const quality = useMemo(getQuality, []);
  const [phase, setPhase] = useState("intro");
  const [ready, setReady] = useState(false);
  const [audioOn, setAudioOn] = useState(false);
  const [active, setActive] = useState(true);
  const [zone, setZone] = useState("start");
  const [stage, setStage] = useState(0);
  const sectionRef = useRef(null);
  const curtainRef = useRef(null);
  const titleRef = useRef(null);
  const cueRef = useRef(null);
  const railRef = useRef(null);

  const onProgress = useCallback((p) => {
    if (cueRef.current) cueRef.current.style.opacity = 1 - smooth(0, 0.03, p);
    if (railRef.current) railRef.current.style.transform = `scaleY(${p})`;
    setZone(p < OPENING_END ? "start" : p >= INVITE_AT ? "end" : "walk");
    setStage(experience.story.scene);
  }, []);
  const onScroll = useCallback((y, h) => setActive(y < h), []);

  const lenisRef = useSmoothScroll(sectionRef, { onProgress, onScroll });
  const { skip, replay } = useIntroTimeline({ curtainRef, setPhase, lenisRef, enabled: ready });
  const markReady = useCallback(() => setReady(true), []);

  useEffect(() => {
    let t;
    let alive = true;
    scenePromise.then(() => {
      if (alive) t = setTimeout(() => setReady(true), 15000);
    });
    return () => {
      alive = false;
      clearTimeout(t);
    };
  }, []);

  const toggleAudio = () => {
    setAmbientAudio(!audioOn);
    setAudioOn(!audioOn);
  };
  const walkEnd = () => (sectionRef.current?.offsetHeight ?? 0) - window.innerHeight;
  const autoWalk = () => lenisRef.current?.scrollTo(walkEnd(), { duration: 70, easing: (t) => t, force: true });
  const skipToInvite = () => lenisRef.current?.scrollTo(walkEnd(), { duration: 3.5, force: true });
  const backToDoors = () => lenisRef.current?.scrollTo(0, { duration: 6, force: true });
  const introDone = phase !== "intro";
  const titleMode = introDone ? (zone === "start" ? "opening" : zone === "end" ? "invitation" : null) : null;
  const onSkip = () => (phase === "ready" ? skipToInvite() : skip());

  return (
    <div data-testid="palace-experience" className="experience">
      <div className="fixed inset-0 z-0" data-testid="palace-stage">
        <SceneBoundary onError={onFail}>
          <Suspense fallback={null}>
            <EntranceScene quality={quality} active={active} onError={onFail} onReady={markReady} />
          </Suspense>
        </SceneBoundary>
      </div>
      <div className="grain fixed inset-0 z-10 pointer-events-none" aria-hidden="true" />
      <div className="cine-vignette fixed inset-0 z-10 pointer-events-none" aria-hidden="true" />
      <TitleReveal ref={titleRef} mode={titleMode} />
      <JourneyHUD ref={railRef} index={stage} visible={phase === "ready" && zone === "walk"} />
      <ScrollIndicator ref={cueRef} show={phase === "ready"} onClick={autoWalk} />
      <TopBar audioOn={audioOn} onAudio={toggleAudio} phase={phase} atEnd={zone === "end"} onSkip={onSkip} onReplay={replay} />
      <IntroCurtain ref={curtainRef} loading={!ready} />
      <section ref={sectionRef} data-scene="journey" style={{ height: `${ENTRANCE_SCROLL_VH}vh` }} />
      <ChapterTeaser onBack={backToDoors} />
    </div>
  );
}

export default function App() {
  const [supported] = useState(detectWebGL);
  const [failed, setFailed] = useState(false);
  const onFail = useCallback(() => setFailed(true), []);
  if (!supported || failed) return <WebGLFallback />;
  return <Experience onFail={onFail} />;
}
