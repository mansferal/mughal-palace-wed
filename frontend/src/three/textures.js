import * as THREE from "three";
import { archPoints, rng } from "./geometry";

// All textures are procedural canvases: tiny downloads, small GPU footprint.
const canvas = (w, h = w) => {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return c;
};

const finish = (c, { srgb = true } = {}) => {
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = 4;
  return t;
};

function paintMarble(g, s, r, base) {
  g.fillStyle = base;
  g.fillRect(0, 0, s, s);
  for (let i = 0; i < 36; i++) {
    const x = r() * s, y = r() * s, rad = s * (0.08 + r() * 0.3);
    const gr = g.createRadialGradient(x, y, 0, x, y, rad);
    gr.addColorStop(0, "rgba(214,200,172,0.22)");
    gr.addColorStop(1, "rgba(214,200,172,0)");
    g.fillStyle = gr;
    g.fillRect(0, 0, s, s);
  }
  g.lineCap = "round";
  for (let i = 0; i < 12; i++) {
    g.strokeStyle = `rgba(${140 + r() * 40},${126 + r() * 30},100,${0.06 + r() * 0.12})`;
    g.lineWidth = 0.6 + r() * 2;
    g.beginPath();
    let x = r() * s, y = -10;
    g.moveTo(x, y);
    while (y < s + 10) {
      x += (r() - 0.5) * s * 0.09;
      y += s * 0.035;
      g.lineTo(x, y);
    }
    g.stroke();
  }
}

export function marbleTexture(s = 512) {
  const c = canvas(s);
  paintMarble(c.getContext("2d"), s, rng(7), "#f3ecdd");
  return finish(c);
}

function star(g, R, fill, stroke, lw) {
  g.beginPath();
  for (let k = 0; k < 16; k++) {
    const a = (k * Math.PI) / 8 - Math.PI / 2;
    const rr = k % 2 ? R * 0.64 : R;
    g.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
  }
  g.closePath();
  if (fill) { g.fillStyle = fill; g.fill(); }
  if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw; g.stroke(); }
}

export function floorTexture(s = 512) {
  const c = canvas(s), g = c.getContext("2d");
  paintMarble(g, s, rng(11), "#eee4cf");
  g.save();
  g.translate(s / 2, s / 2);
  star(g, s * 0.3, "#0b3a2a", "#b38c3c", s * 0.012);
  star(g, s * 0.17, "#efe5d0", "#b38c3c", s * 0.008);
  star(g, s * 0.075, "#6e1b27", null);
  g.restore();
  g.fillStyle = "#0b3a2a";
  [[0, 0], [s, 0], [0, s], [s, s]].forEach(([x, y]) => {
    g.beginPath();
    g.moveTo(x, y - s * 0.13);
    g.lineTo(x + s * 0.13, y);
    g.lineTo(x, y + s * 0.13);
    g.lineTo(x - s * 0.13, y);
    g.closePath();
    g.fill();
  });
  g.strokeStyle = "rgba(150,118,52,0.85)";
  g.lineWidth = s * 0.01;
  g.strokeRect(0, 0, s, s);
  return finish(c);
}

export function jaaliTexture(s = 256, { bg = "#000000", line = "#ffffff", cells = 4, srgb = false } = {}) {
  const c = canvas(s), g = c.getContext("2d");
  const cs = s / cells;
  g.fillStyle = bg;
  g.fillRect(0, 0, s, s);
  g.strokeStyle = line;
  g.lineWidth = cs * 0.09;
  for (let i = 0; i < cells; i++)
    for (let j = 0; j < cells; j++) {
      g.save();
      g.translate((i + 0.5) * cs, (j + 0.5) * cs);
      [0, Math.PI / 4].forEach((rot) => {
        g.save();
        g.rotate(rot);
        g.strokeRect(-cs * 0.3, -cs * 0.3, cs * 0.6, cs * 0.6);
        g.restore();
      });
      g.beginPath();
      g.arc(0, 0, cs * 0.1, 0, Math.PI * 2);
      g.stroke();
      g.restore();
    }
  g.beginPath();
  for (let k = 0; k <= cells; k++) {
    g.moveTo(k * cs, 0); g.lineTo(k * cs, s);
    g.moveTo(0, k * cs); g.lineTo(s, k * cs);
  }
  g.stroke();
  return finish(c, { srgb });
}

export function glowTexture(s = 128) {
  const c = canvas(s), g = c.getContext("2d");
  const gr = g.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
  gr.addColorStop(0, "rgba(255,255,255,1)");
  gr.addColorStop(0.22, "rgba(255,255,255,0.4)");
  gr.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = gr;
  g.fillRect(0, 0, s, s);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

export function interiorTexture(s = 512) {
  const c = canvas(s), g = c.getContext("2d");
  const gr = g.createRadialGradient(s / 2, s * 0.62, 0, s / 2, s * 0.62, s * 0.7);
  gr.addColorStop(0, "#fff3d1");
  gr.addColorStop(0.3, "#f6c56f");
  gr.addColorStop(0.7, "#9a5a1c");
  gr.addColorStop(1, "#2a1606");
  g.fillStyle = gr;
  g.fillRect(0, 0, s, s);
  for (let k = 0; k < 6; k++) {
    const sc = 1 - k * 0.14;
    g.strokeStyle = `rgba(255,236,190,${0.55 - k * 0.07})`;
    g.lineWidth = 6 * sc;
    g.beginPath();
    const half = s * 0.26 * sc, base = s * 0.98 - k * s * 0.05, spring = s * 0.3 * sc, rise = s * 0.24 * sc;
    g.moveTo(s / 2 - half, base);
    archPoints(half, spring, rise, 5, half * 0.07, 30).forEach((p) => g.lineTo(s / 2 + p.x, base - p.y));
    g.lineTo(s / 2 + half, base);
    g.stroke();
  }
  return finish(c);
}

const BAND_TEXT = "بِسْمِ ٱللَّٰهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ";
function drawBand(c) {
  const g = c.getContext("2d");
  g.fillStyle = "#0a3727";
  g.fillRect(0, 0, c.width, c.height);
  g.strokeStyle = "#c9a14a";
  g.lineWidth = 5;
  g.strokeRect(7, 7, c.width - 14, c.height - 14);
  g.fillStyle = "#e6c46e";
  g.font = '700 62px "Amiri", "Noto Naskh Arabic", serif';
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.fillText(BAND_TEXT, c.width / 2, c.height / 2 + 6);
}

export function bandTexture() {
  const c = canvas(1024, 128);
  drawBand(c);
  const t = finish(c);
  document.fonts?.load('700 62px "Amiri"').then(() => {
    drawBand(c);
    t.needsUpdate = true;
  });
  return t;
}

export function dadoTexture() {
  const w = 256, h = 640, c = canvas(w, h), g = c.getContext("2d");
  paintMarble(g, Math.max(w, h), rng(3), "#f1e8d6");
  g.strokeStyle = "#b8913f";
  g.lineWidth = 6;
  g.strokeRect(10, 10, w - 20, h - 20);
  g.lineWidth = 2;
  g.strokeRect(22, 22, w - 44, h - 44);
  const cx = w / 2;
  g.fillStyle = "#b8913f";
  g.beginPath();
  g.moveTo(cx - 40, h - 60); g.quadraticCurveTo(cx - 52, h - 120, cx - 22, h - 140);
  g.lineTo(cx + 22, h - 140); g.quadraticCurveTo(cx + 52, h - 120, cx + 40, h - 60);
  g.closePath(); g.fill();
  g.strokeStyle = "#0f5b3c";
  g.lineWidth = 7;
  g.beginPath(); g.moveTo(cx, h - 140); g.bezierCurveTo(cx - 14, h - 300, cx + 14, h - 420, cx, h - 520); g.stroke();
  g.fillStyle = "#0f6b45";
  for (let i = 0; i < 7; i++) {
    const y = h - 180 - i * 50, side = i % 2 ? 1 : -1;
    g.save(); g.translate(cx + side * 8, y); g.rotate(side * 0.7);
    g.beginPath(); g.ellipse(side * 26, 0, 30, 10, 0, 0, Math.PI * 2); g.fill(); g.restore();
  }
  [[cx, h - 540, "#7a1f2b"], [cx - 44, h - 430, "#c9a14a"], [cx + 44, h - 380, "#c9a14a"]].forEach(([x, y, col]) => {
    g.fillStyle = col;
    for (let k = 0; k < 6; k++) {
      const a = (k / 6) * Math.PI * 2;
      g.beginPath(); g.arc(x + Math.cos(a) * 13, y + Math.sin(a) * 13, 10, 0, Math.PI * 2); g.fill();
    }
    g.fillStyle = "#f6e7b8";
    g.beginPath(); g.arc(x, y, 7, 0, Math.PI * 2); g.fill();
  });
  return finish(c);
}
