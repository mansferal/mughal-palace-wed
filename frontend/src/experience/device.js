export function detectWebGL() {
  try {
    const c = document.createElement("canvas");
    const gl = c.getContext("webgl2") || c.getContext("webgl");
    if (!gl) return false;
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    return true;
  } catch (e) {
    return false;
  }
}

export function getQuality() {
  const forced = new URLSearchParams(window.location.search).get("q");
  if (forced === "low" || forced === "high") return forced;
  const coarse = window.matchMedia("(pointer: coarse)").matches;
  const small = window.innerWidth < 900;
  const cores = navigator.hardwareConcurrency || 4;
  const mem = navigator.deviceMemory || 4;
  return coarse || small || cores <= 4 || mem <= 4 ? "low" : "high";
}

// Older / weaker devices keep the same geometry but use lighter shading.
export function isOlderDevice() {
  if (new URLSearchParams(window.location.search).get("q") === "low") return true;
  return (navigator.hardwareConcurrency || 4) <= 4 || (navigator.deviceMemory || 4) <= 3;
}
