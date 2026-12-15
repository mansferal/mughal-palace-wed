// Generative tanpura-style drone + sparse santoor-like plucks, built with Web Audio.
let ctx, master, bus, playing = false, timer, suspendTimer;

const SCALE = [293.66, 329.63, 369.99, 440, 493.88, 587.33, 659.25];

function impulse(seconds) {
  const len = ctx.sampleRate * seconds;
  const buf = ctx.createBuffer(2, len, ctx.sampleRate);
  for (let ch = 0; ch < 2; ch++) {
    const d = buf.getChannelData(ch);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.6);
  }
  return buf;
}

function build() {
  master = ctx.createGain();
  master.gain.value = 0;
  master.connect(ctx.destination);
  const reverb = ctx.createConvolver();
  reverb.buffer = impulse(4);
  const wet = ctx.createGain();
  wet.gain.value = 0.7;
  reverb.connect(wet).connect(master);
  bus = ctx.createBiquadFilter();
  bus.type = "lowpass";
  bus.frequency.value = 1400;
  bus.connect(master);
  bus.connect(reverb);
  [[73.42, 0.07, "sine"], [146.83, 0.06, "triangle"], [220, 0.035, "sine"], [293.66, 0.025, "triangle"]].forEach(
    ([f, g, type], i) => {
      const o = ctx.createOscillator();
      o.type = type;
      o.frequency.value = f;
      o.detune.value = (i - 1.5) * 4;
      const gn = ctx.createGain();
      gn.gain.value = g;
      const lfo = ctx.createOscillator();
      lfo.frequency.value = 0.06 + i * 0.04;
      const lg = ctx.createGain();
      lg.gain.value = g * 0.6;
      lfo.connect(lg).connect(gn.gain);
      o.connect(gn).connect(bus);
      o.start();
      lfo.start();
    }
  );
}

function pluck() {
  if (!playing) return;
  const t = ctx.currentTime;
  const f = SCALE[Math.floor(Math.random() * SCALE.length)];
  [1, 2.01].forEach((m, k) => {
    const o = ctx.createOscillator();
    o.type = k ? "sine" : "triangle";
    o.frequency.value = f * m;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(k ? 0.02 : 0.06, t + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 3.2);
    o.connect(g).connect(bus);
    o.start(t);
    o.stop(t + 3.3);
  });
  timer = setTimeout(pluck, 1200 + Math.random() * 2800);
}

let waterGain;
function noiseBuffer(seconds) {
  const len = Math.floor(ctx.sampleRate * seconds);
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
  return buf;
}

function env(node, t, peak, attack, decay) {
  node.gain.setValueAtTime(0, t);
  node.gain.linearRampToValueAtTime(peak, t + attack);
  node.gain.exponentialRampToValueAtTime(0.0001, t + attack + decay);
}

// Subtle story sound effects; silent unless the visitor has turned sound on.
export function sfx(name) {
  if (!ctx || !playing) return;
  const t = ctx.currentTime;
  if (name === "ignite") {
    const n = ctx.createBufferSource();
    n.buffer = noiseBuffer(0.8);
    const bp = ctx.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.setValueAtTime(600, t);
    bp.frequency.exponentialRampToValueAtTime(2400, t + 0.5);
    const g = ctx.createGain();
    env(g, t, 0.12, 0.05, 0.6);
    n.connect(bp).connect(g).connect(bus);
    n.start(t);
  } else if (name === "door") {
    const o = ctx.createOscillator();
    o.type = "sawtooth";
    o.frequency.setValueAtTime(48, t);
    o.frequency.linearRampToValueAtTime(62, t + 2.4);
    const lp = ctx.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.setValueAtTime(180, t);
    lp.frequency.linearRampToValueAtTime(520, t + 2.4);
    const g = ctx.createGain();
    env(g, t, 0.09, 0.4, 2.6);
    o.connect(lp).connect(g).connect(bus);
    o.start(t);
    o.stop(t + 3.2);
  } else if (name === "chime") {
    [1318.5, 1760, 2637].forEach((f, k) => {
      const o = ctx.createOscillator();
      o.frequency.value = f;
      const g = ctx.createGain();
      env(g, t + k * 0.12, 0.04, 0.01, 2.4);
      o.connect(g).connect(bus);
      o.start(t + k * 0.12);
      o.stop(t + k * 0.12 + 2.6);
    });
  }
}

export function setWater(level) {
  if (!ctx || !playing) return;
  if (!waterGain) {
    const n = ctx.createBufferSource();
    n.buffer = noiseBuffer(3);
    n.loop = true;
    const bp = ctx.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.value = 900;
    bp.Q.value = 0.4;
    waterGain = ctx.createGain();
    waterGain.gain.value = 0;
    n.connect(bp).connect(waterGain).connect(master);
    n.start();
  }
  waterGain.gain.setTargetAtTime(level * 0.16, ctx.currentTime, 0.6);
}

export function setAmbientAudio(on) {
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  if (!ctx) {
    ctx = new AC();
    build();
  }
  clearTimeout(suspendTimer);
  clearTimeout(timer);
  playing = on;
  const now = ctx.currentTime;
  master.gain.cancelScheduledValues(now);
  if (on) {
    ctx.resume();
    master.gain.setTargetAtTime(0.55, now, 1.2);
    pluck();
  } else {
    master.gain.setTargetAtTime(0, now, 0.35);
    suspendTimer = setTimeout(() => ctx.suspend(), 1800);
  }
}
