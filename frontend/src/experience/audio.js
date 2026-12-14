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
