import { lazy, Suspense, useCallback, useMemo, useRef, useState } from "react";
import "lenis/dist/lenis.css";
import "@/App.css";
import { detectWebGL, getQuality } from "@/experience/device";
import { ENTRANCE_SCROLL_VH } from "@/experience/config";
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

const EntranceScene = lazy(() => import("@/scenes/entrance/EntranceScene"));
const smooth = (a, b, x) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

function Experience({ onFail }) {
  const quality = useMemo(getQuality, []);
  const [phase, setPhase] = useState("intro");
  const [audioOn, setAudioOn] = useState(false);
  const [active, setActive] = useState(true);
  const sectionRef = useRef(null);
  const curtainRef = useRef(null);
  const titleRef = useRef(null);
  const glowRef = useRef(null);
  const cueRef = useRef(null);

  const onProgress = useCallback((p, y, h) => {
    if (titleRef.current) {
      const f = 1 - smooth(0.02, 0.22, p);
      titleRef.current.style.opacity = f;
      titleRef.current.style.transform = `translateY(${(1 - f) * -40}px)`;
    }
    if (cueRef.current) cueRef.current.style.opacity = 1 - smooth(0, 0.08, p);
    if (glowRef.current) glowRef.current.style.opacity = smooth(0.62, 1, p);
    setActive(y < h);
  }, []);

  const lenisRef = useSmoothScroll(sectionRef, onProgress);
  const { skip, replay } = useIntroTimeline({ curtainRef, setPhase, lenisRef, enabled: true });

  const toggleAudio = () => {
    setAmbientAudio(!audioOn);
    setAudioOn(!audioOn);
  };
  const scrollToChapter = () => lenisRef.current?.scrollTo(sectionRef.current.offsetHeight, { duration: 4, force: true });
  const backToDoors = () => lenisRef.current?.scrollTo(0, { duration: 3, force: true });

  return (
    <div data-testid="palace-experience" className="experience">
      <div className="fixed inset-0 z-0" data-testid="palace-stage">
        <SceneBoundary onError={onFail}>
          <Suspense fallback={null}>
            <EntranceScene quality={quality} active={active} onError={onFail} />
          </Suspense>
        </SceneBoundary>
      </div>
      <div className="grain fixed inset-0 z-10 pointer-events-none" aria-hidden="true" />
      <div ref={glowRef} className="door-glow fixed inset-0 z-10 pointer-events-none" style={{ opacity: 0 }} aria-hidden="true" />
      <TitleReveal ref={titleRef} show={phase !== "intro"} />
      <ScrollIndicator ref={cueRef} show={phase === "ready"} onClick={scrollToChapter} />
      <TopBar audioOn={audioOn} onAudio={toggleAudio} phase={phase} onSkip={skip} onReplay={replay} />
      <IntroCurtain ref={curtainRef} />
      <section ref={sectionRef} data-scene="entrance" style={{ height: `${ENTRANCE_SCROLL_VH}vh` }} />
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
