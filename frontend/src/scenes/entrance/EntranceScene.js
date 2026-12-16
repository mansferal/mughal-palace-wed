import { memo, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useThree } from "@react-three/fiber";
import { PerformanceMonitor } from "@react-three/drei";
import { EffectComposer, Bloom, Vignette, N8AO, DepthOfField } from "@react-three/postprocessing";
import { Atmosphere } from "./Atmosphere";
import { CenterFacade } from "./Facade";
import { Wings, Dome } from "./Wings";
import { Doors } from "./Doors";
import { Lanterns, ENTRANCE_LIGHTS } from "./Lanterns";
import { Florals } from "./Florals";
import { Ground, PLINTH } from "./Ground";
import { CameraRig } from "./CameraRig";
import { Corridor, CORRIDOR_LIGHTS } from "@/scenes/corridor/Corridor";
import { Courtyard, COURT_LIGHTS } from "@/scenes/courtyard/Courtyard";
import { Zone, SceneReady } from "@/scenes/shared/Zone";
import { LightPool } from "@/scenes/shared/LightPool";
import { Sky } from "@/scenes/shared/Sky";
import { Approach, Forecourt, Skyline, FORECOURT_LIGHTS } from "@/scenes/forecourt/Forecourt";
import { InvitationArch } from "@/scenes/story/StoryObjects";
import { focusTarget } from "@/experience/journey";
import { SanitizePass } from "@/three/SanitizePass";
import { Wind } from "@/three/wind";

const HALL_Z = -86;
const HALL_LIGHTS = CORRIDOR_LIGHTS.map((s, i) => ({ ...s, p: [s.p[0], s.p[1], s.p[2] + HALL_Z], on: ["awaken", 0.62 + (i % 6) * 0.05] }));
const SPOTS = [
  ...ENTRANCE_LIGHTS, ...FORECOURT_LIGHTS, ...COURT_LIGHTS, ...HALL_LIGHTS,
  { p: [0, 5, -108.5], c: "#ffd27a", i: 22, on: ["invite", 0] },
];

function Palace({ quality }) {
  return (
    <group position={[0, PLINTH, 0]}>
      <Zone minZ={-60}>
        <CenterFacade />
        <Doors />
        <Lanterns />
      </Zone>
      <Zone minZ={-30}>
        <Wings />
        <Dome />
        <Florals />
      </Zone>
      <Skyline />
      <Zone maxZ={70} minZ={-80}>
        <Forecourt quality={quality} />
      </Zone>
      <Zone maxZ={6} minZ={-114}>
        <Courtyard quality={quality} />
      </Zone>
      <Zone maxZ={-22}>
        <group position={[0, 0, HALL_Z]}>
          <Corridor quality={quality} />
        </group>
        <InvitationArch position={[0, 0, -110.3]} />
      </Zone>
      <LightPool spots={SPOTS} count={quality === "high" ? 6 : 3} offsetY={PLINTH} />
    </group>
  );
}

// Single owner of WebGL context-loss handling. three.js already calls preventDefault() and rebuilds
// its GL state on restore, so a transient loss (tab switch, GPU reset) recovers in place; the
// fallback page is shown only if the context never comes back.
function ContextGuard({ onError, onRestored }) {
  const gl = useThree((s) => s.gl);
  const cbs = useRef();
  cbs.current = { onError, onRestored };
  useEffect(() => {
    const canvas = gl.domElement;
    let timer;
    const lost = (e) => {
      e.preventDefault();
      clearTimeout(timer);
      timer = setTimeout(() => cbs.current.onError?.(), 6000);
    };
    const restored = () => {
      clearTimeout(timer);
      cbs.current.onRestored?.();
    };
    canvas.addEventListener("webglcontextlost", lost);
    canvas.addEventListener("webglcontextrestored", restored);
    return () => {
      clearTimeout(timer);
      canvas.removeEventListener("webglcontextlost", lost);
      canvas.removeEventListener("webglcontextrestored", restored);
    };
  }, [gl]);
  return null;
}

// DOF reads the shared focusTarget every frame (CameraRig is its only writer). Passing it as a
// prop alone only copies it when React re-applies props, so focus jumped on every UI state change.
const bindFocus = (effect) => {
  if (effect) effect.target = focusTarget;
};

const GL = { antialias: false, powerPreference: "high-performance", stencil: false, alpha: false };
const GL_HI = { ...GL, antialias: true };
const CAMERA = { position: [0, 8, 62], fov: 42, near: 0.2, far: 420 };
// The stage is position:fixed, so scroll never moves it: skip scroll measuring entirely, and
// debounce real resizes so a mobile URL-bar slide does not reallocate (and clear) the drawing
// buffer on every frame of its animation.
const RESIZE = { scroll: false, debounce: { scroll: 0, resize: 120 } };

function EntranceScene({ quality, active, onError, onReady }) {
  const hi = quality === "high";
  const [dpr, setDpr] = useState(hi ? 1.6 : 1.2);
  const [restored, setRestored] = useState(0);
  const eventSource = useMemo(() => document.getElementById("root"), []);
  const aoOn = useMemo(() => new URLSearchParams(window.location.search).get("ao") !== "0", []);
  const sanitize = useMemo(() => (hi ? new SanitizePass() : null), [hi]);
  useEffect(() => () => sanitize?.dispose(), [sanitize]);
  const onDecline = useCallback(() => setDpr(hi ? 1.1 : 0.9), [hi]);
  const onRestored = useCallback(() => setRestored((n) => n + 1), []);

  // The whole 3D world is built once per quality tier. Overlay/UI state (phase, scene index,
  // audio, frameloop, dpr) re-renders only the Canvas shell, never the scene graph below it.
  const world = useMemo(
    () => (
      <>
        <CameraRig />
        <Wind />
        <ContextGuard onError={onError} onRestored={onRestored} />
        <PerformanceMonitor onDecline={onDecline} />
        <Atmosphere quality={quality} envKey={restored} />
        <Ground quality={quality} />
        <Sky quality={quality} />
        <Zone minZ={-14}>
          <Approach quality={quality} />
        </Zone>
        <Palace quality={quality} />
        <SceneReady onReady={onReady} shadows={hi} />
        {hi && (
          <EffectComposer multisampling={0} disableNormalPass>
            {/* first: scrub NaN/Inf from the HDR buffer before any blur can spread it */}
            <primitive object={sanitize} />
            {aoOn && <N8AO halfRes aoRadius={1.4} intensity={2.2} distanceFalloff={1.2} />}
            <Bloom mipmapBlur intensity={0.28} luminanceThreshold={0.95} luminanceSmoothing={0.12} radius={0.55} />
            <DepthOfField ref={bindFocus} target={focusTarget} focalLength={0.18} bokehScale={1.1} height={540} />
            <Vignette eskil={false} offset={0.25} darkness={0.75} />
          </EffectComposer>
        )}
      </>
    ),
    [quality, hi, aoOn, sanitize, restored, onError, onReady, onDecline, onRestored]
  );

  return (
    <Canvas
      data-testid="palace-canvas"
      dpr={dpr}
      shadows={hi}
      frameloop={active ? "always" : "never"}
      gl={hi ? GL_HI : GL}
      camera={CAMERA}
      resize={RESIZE}
      eventSource={eventSource}
      eventPrefix="client"
    >
      {world}
    </Canvas>
  );
}

export default memo(EntranceScene);
