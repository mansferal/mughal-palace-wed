import * as THREE from "three";
import { experience } from "./store";
import { sfx, setWater } from "./audio";

// One continuous camera path: night sky -> gateway -> forecourt (two paths) -> key & door -> courtyard -> covenant -> hall -> invitation.
const CAM = [
  [0, 7.5, 52], [0, 5.2, 34], [0, 3.6, 20], [0, 2.8, 12], [0, 2.6, 5], [0, 2.6, -2],
  [-1.2, 3.3, -8.5], [1.2, 3.3, -15], [0, 3.0, -22], [0, 2.7, -28], [0, 2.6, -36.5], [0, 5.4, -42],
  [-8.6, 5.0, -52], [-7.5, 3.8, -63], [0, 3.2, -66.5], [0, 3.6, -77], [0, 2.6, -89], [0, 2.8, -95.5], [0, 3.1, -101.2],
];
const LOOK = [
  [0, 21, -40], [0, 12, -30], [0, 7, -10], [0, 5.6, -4], [0, 4.2, -8], [0, 3.6, -14],
  [-4.5, 3.4, -20], [4.5, 3.4, -27], [0, 2.8, -40], [0, 3.0, -48], [0, 3, -52], [0, 1.5, -58],
  [0, 1.6, -58], [0, 1.6, -66], [0, 1.9, -71.5], [0, 5.5, -86], [0, 3.2, -100], [0, 3.8, -110.5], [0, 3.9, -110.5],
];

export const camCurve = new THREE.CatmullRomCurve3(CAM.map((v) => new THREE.Vector3(...v)), false, "centripetal");
export const lookCurve = new THREE.CatmullRomCurve3(LOOK.map((v) => new THREE.Vector3(...v)), false, "centripetal");
export const focusTarget = new THREE.Vector3(0, 6, -10);

const lengths = camCurve.getLengths(800);
export const MARK = CAM.map((_, i) => lengths[Math.round((i / (CAM.length - 1)) * 800)] / lengths[800]);

const sm = (a, b, x) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
const mix = (a, b, t) => a + (b - a) * t;
const M = MARK;

export const SCENE_AT = [0, M[5], mix(M[7], M[8], 0.5), M[10], M[13], mix(M[14], M[15], 0.5), M[17]];
export const OPENING_END = M[1] * 0.55;
export const INVITE_AT = mix(M[17], M[18], 0.45);

const prev = {};
const crossed = (key, v, at) => {
  const was = prev[key] ?? 0;
  prev[key] = v;
  return was < at && v >= at;
};

export function computeStory(p) {
  const s = experience.story;
  s.light = sm(M[2], M[3], p);
  s.doors = sm(mix(M[3], M[4], 0.3), mix(M[4], M[5], 0.5), p);
  s.paths = sm(M[5], M[7], p);
  s.key = sm(mix(M[7], M[8], 0.5), M[9], p);
  s.door2 = sm(M[9], mix(M[9], M[10], 0.7), p);
  s.streams = sm(M[10], mix(M[11], M[12], 0.6), p);
  s.covenant = sm(mix(M[13], M[14], 0.3), M[14], p);
  s.awaken = sm(M[14], mix(M[15], M[16], 0.6), p);
  s.invite = sm(mix(M[17], M[18], 0.3), M[18], p);
  experience.intro.light = s.light;
  experience.intro.doors = s.doors;
  let idx = 0;
  SCENE_AT.forEach((a, i) => {
    if (p >= a) idx = i;
  });
  s.scene = idx;
  if (crossed("light", s.light, 0.05)) sfx("ignite");
  if (crossed("doors", s.doors, 0.04)) sfx("door");
  if (crossed("key", s.key, 0.05)) sfx("chime");
  if (crossed("door2", s.door2, 0.04)) sfx("door");
  if (crossed("cov", s.covenant, 0.4)) sfx("chime");
  [0.1, 0.3, 0.5, 0.7, 0.9].forEach((t) => {
    if (crossed(`aw${t}`, s.awaken, t)) sfx("ignite");
  });
  setWater(Math.max(s.streams * (1 - s.invite), sm(M[4], M[6], p) * 0.35 * (1 - s.door2)));
  return s;
}
