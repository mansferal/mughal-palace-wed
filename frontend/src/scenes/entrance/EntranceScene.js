import { useState } from "react";
import { Canvas } from "@react-three/fiber";
import { PerformanceMonitor } from "@react-three/drei";
import { EffectComposer, Bloom, Vignette } from "@react-three/postprocessing";
import { Atmosphere } from "./Atmosphere";
import { CenterFacade } from "./Facade";
import { Wings } from "./Wings";
import { Doors, Interior } from "./Doors";
import { Lanterns } from "./Lanterns";
import { Florals } from "./Florals";
import { Ground, PLINTH } from "./Ground";
import { CameraRig } from "./CameraRig";

function Palace({ quality }) {
  return (
    <group position={[0, PLINTH, 0]}>
      <CenterFacade />
      <Wings />
      <Doors />
      <Interior quality={quality} />
      <Lanterns quality={quality} />
      <Florals />
    </group>
  );
}

export default function EntranceScene({ quality, active, onError }) {
  const hi = quality === "high";
  const [dpr, setDpr] = useState(hi ? 1.6 : 1.25);
  return (
    <Canvas
      data-testid="palace-canvas"
      dpr={dpr}
      frameloop={active ? "always" : "never"}
      gl={{ antialias: hi, powerPreference: "high-performance", stencil: false, alpha: false }}
      camera={{ position: [0, 4, 30], fov: 40, near: 0.1, far: 140 }}
      eventSource={document.getElementById("root")}
      eventPrefix="client"
      onCreated={({ gl }) => {
        gl.domElement.addEventListener("webglcontextlost", (e) => {
          e.preventDefault();
          onError?.();
        });
      }}
    >
      <PerformanceMonitor onDecline={() => setDpr(1)} />
      <Atmosphere quality={quality} />
      <Ground quality={quality} />
      <Palace quality={quality} />
      <CameraRig />
      {hi && (
        <EffectComposer multisampling={0} disableNormalPass>
          <Bloom mipmapBlur intensity={0.55} luminanceThreshold={0.86} luminanceSmoothing={0.15} radius={0.65} />
          <Vignette eskil={false} offset={0.25} darkness={0.75} />
        </EffectComposer>
      )}
    </Canvas>
  );
}
