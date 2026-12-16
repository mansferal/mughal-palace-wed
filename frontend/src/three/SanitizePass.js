import { NoBlending, ShaderMaterial, Uniform } from "three";
import { Pass } from "postprocessing";

// Guards the HDR scene buffer before post-processing.
// Bloom's mip-chain (and DOF's blur) spread a single NaN/Inf pixel across the whole frame,
// which shows up as the entire 3D scene blinking to black. This pass replaces NaN with 0 and
// bounds Inf / extreme HDR values, so one bad fragment can never black out a frame.
const frag = /* glsl */ `
uniform sampler2D inputBuffer;
varying vec2 vUv;
float safe(float v) { return (isnan(v) || isinf(v)) ? (v > 0.0 ? 64.0 : 0.0) : clamp(v, 0.0, 64.0); }
void main() {
  vec4 c = texture2D(inputBuffer, vUv);
  gl_FragColor = vec4(safe(c.r), safe(c.g), safe(c.b), isnan(c.a) ? 1.0 : c.a);
}`;
const vert = /* glsl */ `varying vec2 vUv;
void main() { vUv = position.xy * 0.5 + 0.5; gl_Position = vec4(position.xy, 1.0, 1.0); }`;

export class SanitizePass extends Pass {
  constructor() {
    super("SanitizePass");
    this.fullscreenMaterial = new ShaderMaterial({
      name: "SanitizeMaterial",
      uniforms: { inputBuffer: new Uniform(null) },
      vertexShader: vert,
      fragmentShader: frag,
      blending: NoBlending,
      depthWrite: false,
      depthTest: false,
      toneMapped: false,
    });
  }

  render(renderer, inputBuffer, outputBuffer) {
    this.fullscreenMaterial.uniforms.inputBuffer.value = inputBuffer.texture;
    renderer.setRenderTarget(this.renderToScreen ? null : outputBuffer);
    renderer.render(this.scene, this.camera);
  }

  dispose() {
    this.fullscreenMaterial.dispose();
    super.dispose();
  }
}
