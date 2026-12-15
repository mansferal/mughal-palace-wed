import { useMemo, useState } from "react";
import { Canvas } from "@react-three/fiber";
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
      <Zone maxZ={30} minZ={-80}>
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

export default function EntranceScene({ quality, active, onError, onReady }) {
  const hi = quality === "high";
  const [dpr, setDpr] = useState(hi ? 1.6 : 1.2);
  const eventSource = useMemo(() => document.getElementById("root"), []);
  const aoOn = useMemo(() => new URLSearchParams(window.location.search).get("ao") !== "0", []);
  return (
    <Canvas
      data-testid="palace-canvas"
      dpr={dpr}
      shadows={hi}
      frameloop={active ? "always" : "never"}
      gl={{ antialias: hi, powerPreference: "high-performance", stencil: false, alpha: false }}
      camera={{ position: [0, 8, 62], fov: 42, near: 0.1, far: 420 }}
      eventSource={eventSource}
      eventPrefix="client"
      onCreated={({ gl }) => {
        gl.domElement.addEventListener("webglcontextlost", (e) => {
          e.preventDefault();
          onError?.();
        });
      }}
    >
      <PerformanceMonitor onDecline={() => setDpr(hi ? 1.1 : 0.9)} />
      <Atmosphere quality={quality} />
      <Ground quality={quality} />
      <Sky quality={quality} />
      <Zone minZ={-14}>
        <Approach quality={quality} />
      </Zone>
      <Palace quality={quality} />
      <CameraRig />
      <SceneReady onReady={onReady} shadows={hi} />
      {hi && (
        <EffectComposer multisampling={0} disableNormalPass>
          {aoOn && <N8AO halfRes aoRadius={1.4} intensity={2.2} distanceFalloff={1.2} />}
          <Bloom mipmapBlur intensity={0.28} luminanceThreshold={0.95} luminanceSmoothing={0.12} radius={0.55} />
          <DepthOfField target={focusTarget} focalLength={0.18} bokehScale={1.1} height={540} />
          <Vignette eskil={false} offset={0.25} darkness={0.75} />
        </EffectComposer>
      )}
    </Canvas>
  );
}
