// Mutable, non-React state shared between GSAP, Lenis and the R3F render loop.
export const experience = {
  intro: { light: 0, doors: 0, dolly: 0 },
  scroll: 0,
  story: { light: 0, doors: 0, paths: 0, key: 0, door2: 0, streams: 0, covenant: 0, awaken: 0, invite: 0, scene: 0 },
};

// 0..1 gate for an object that switches on when story[field] passes `start`. `on` = [field, start].
export function gateValue(on) {
  if (!on) return 1;
  const t = Math.min(1, Math.max(0, (experience.story[on[0]] - on[1]) / 0.12));
  return t * t * (3 - 2 * t);
}
