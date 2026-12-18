// The study: a sunlit rabbinic study in São Paulo, built procedurally with three.js.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { RectAreaLightUniformsLib } from 'three/addons/lights/RectAreaLightUniformsLib.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { GTAOPass } from 'three/addons/postprocessing/GTAOPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';

const TAU = Math.PI * 2;
const UP = new THREE.Vector3(0, 1, 0);
const SERIF = '"Frank Ruhl Libre", Georgia, serif';
const SANS = '"Instrument Sans", "Segoe UI", Arial, sans-serif';
const HAND = '"Caveat", "Segoe Print", cursive';
let ANISO = 4;
// Phones and small tablets get lighter textures and effects, so the study fits in their memory.
const PHONE = typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches && Math.min(screen.width, screen.height) <= 820;

function rng(a) {
  return () => {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function ctex(w, h, draw, o = {}) {
  const c = document.createElement('canvas'), fit = Math.sqrt((PHONE ? 0.28e6 : 1.05e6) / (w * h));
  const k = PHONE ? Math.max(0.35, Math.min(o.scale || 1, fit)) : Math.max(1, Math.min(o.scale || 1, fit));
  c.width = Math.round(w * k); c.height = Math.round(h * k);
  const g = c.getContext('2d');
  if (k !== 1) g.scale(k, k);
  draw(g, w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = ANISO;
  if (o.repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(o.repeat[0], o.repeat[1]); }
  return t;
}

const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.75, metalness: 0, ...o });
const B = (w, h, d) => new THREE.BoxGeometry(w, h, d);
const RB = (w, h, d, r = 0.006, s = 2) => new RoundedBoxGeometry(w, h, d, s, Math.min(r, w / 2.01, h / 2.01, d / 2.01));
const CY = (rt, rb, h, s = 32, open = false, ts = 0, tl = TAU) => new THREE.CylinderGeometry(rt, rb, h, s, 1, open, ts, tl);
const V2 = (x, y) => new THREE.Vector2(x, y);

function put(geo, mat, parent, x = 0, y = 0, z = 0) {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  m.castShadow = true; m.receiveShadow = true;
  parent.add(m);
  return m;
}

function wrapText(g, text, x, y, maxW, lh) {
  let line = '';
  for (const word of text.split(' ')) {
    const test = line ? line + ' ' + word : word;
    if (g.measureText(test).width > maxW && line) { g.fillText(line, x, y); line = word; y += lh; }
    else line = test;
  }
  if (line) g.fillText(line, x, y);
}

function roundRect(g, x, y, w, h, r) {
  g.beginPath();
  g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath();
}

// ---------- textures ----------

function woodTex(base, grain, seed, o = {}) {
  const { w = 1024, h = 512, planks = 0, repeat } = o;
  return ctex(w, h, (g) => {
    const r = rng(seed);
    g.fillStyle = base; g.fillRect(0, 0, w, h);
    const rows = planks || 1, ph = h / rows;
    // grain frequencies are whole cycles across the width, so the texture repeats with no visible seam
    const cyc = f => TAU * Math.max(1, Math.round(f * w / TAU)) / w, fine = cyc(0.05);
    for (let p = 0; p < rows; p++) {
      g.save(); g.beginPath(); g.rect(0, p * ph, w, ph); g.clip(); // a board's grain stays in that board
      g.fillStyle = r() < 0.5 ? `rgba(255,232,200,${0.03 + r() * 0.07})` : `rgba(30,14,4,${0.04 + r() * 0.1})`;
      g.fillRect(0, p * ph, w, ph);
      for (let i = 0; i < 80; i++) {
        const y0 = p * ph + r() * ph, amp = 0.6 + r() * 3.5, fr = cyc(0.002 + r() * 0.012), f0 = r() * TAU;
        g.strokeStyle = grain; g.globalAlpha = 0.04 + r() * 0.16; g.lineWidth = 0.5 + r() * 2.2;
        g.beginPath();
        for (let x = 0; x <= w; x += 8) {
          const y = y0 + Math.sin(x * fr + f0) * amp + Math.sin(x * fine + f0) * 0.4;
          x ? g.lineTo(x, y) : g.moveTo(x, y);
        }
        g.stroke();
      }
      g.restore();
      // pores
      g.globalAlpha = 1;
      for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(20,10,2,${0.08 + r() * 0.12})`; g.fillRect(r() * w, p * ph + r() * ph, 1 + r() * 3, 1); }
      if (planks) {
        g.fillStyle = 'rgba(25,12,4,.65)'; g.fillRect(0, p * ph, w, 2);
        const j = Math.floor(r() * w); g.fillRect(j, p * ph, 2, ph);
      }
    }
  }, { repeat });
}

function plasterTex(seed) {
  return ctex(512, 512, (g, w, h) => {
    const r = rng(seed);
    g.fillStyle = '#efefef'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 60; i++) {
      const x = r() * w, y = r() * h, rad = 20 + r() * 90, col = `rgba(${r() < .5 ? '255,255,255' : '0,0,0'},${0.03 + r() * 0.04})`;
      // each patch is drawn again across the edges it crosses, so the repeat shows no bands
      for (const dx of [-w, 0, w]) for (const dy of [-h, 0, h]) {
        const cx = x + dx, cy = y + dy;
        if (cx + rad < 0 || cx - rad > w || cy + rad < 0 || cy - rad > h) continue;
        const rg = g.createRadialGradient(cx, cy, 0, cx, cy, rad);
        rg.addColorStop(0, col); rg.addColorStop(1, 'rgba(0,0,0,0)');
        g.fillStyle = rg; g.fillRect(cx - rad, cy - rad, rad * 2, rad * 2);
      }
    }
    for (let i = 0; i < 9000; i++) { g.fillStyle = r() < .5 ? 'rgba(0,0,0,.05)' : 'rgba(255,255,255,.35)'; const s = 1 + r() * 2; g.fillRect(r() * w, r() * h, s, s); }
  }, { repeat: [3, 2] });
}

function noiseTex(base, seed, amt = 0.06, size = 256, repeat) {
  return ctex(size, size, (g, w, h) => {
    const r = rng(seed);
    g.fillStyle = base; g.fillRect(0, 0, w, h);
    for (let i = 0; i < w * h * 0.25; i++) { g.fillStyle = r() < .5 ? `rgba(0,0,0,${amt})` : `rgba(255,255,255,${amt * 0.8})`; g.fillRect(r() * w, r() * h, 1 + r() * 1.5, 1 + r() * 1.5); }
  }, { repeat });
}

function leatherTex(base, seed) {
  return ctex(512, 512, (g, w, h) => {
    const r = rng(seed);
    g.fillStyle = base; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 2600; i++) {
      g.strokeStyle = `rgba(0,0,0,${0.05 + r() * 0.08})`; g.lineWidth = 1;
      const x = r() * w, y = r() * h; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - .5) * 14, y + (r() - .5) * 14); g.stroke();
    }
    for (let i = 0; i < 9000; i++) { g.fillStyle = `rgba(255,255,255,${r() * 0.04})`; g.fillRect(r() * w, r() * h, 2, 2); }
  }, { repeat: [2, 2] });
}

function clothTex(color, seed) {
  return ctex(256, 256, (g, w, h) => {
    const r = rng(seed);
    g.fillStyle = color; g.fillRect(0, 0, w, h);
    for (let i = 0; i < w; i += 2) { g.fillStyle = `rgba(255,255,255,${0.02 + r() * 0.04})`; g.fillRect(i, 0, 1, h); }
    for (let i = 0; i < h; i += 2) { g.fillStyle = `rgba(0,0,0,${0.03 + r() * 0.05})`; g.fillRect(0, i, w, 1); }
  }, { repeat: [3, 3] });
}

function drawGables(g, cx, by, wd, col, lw = 3) {
  const x0 = cx - wd / 2, hh = wd * 0.42, gw = wd / 3, gh = wd * 0.26;
  g.strokeStyle = col; g.lineWidth = lw;
  g.beginPath(); g.rect(x0, by - hh, wd, hh);
  for (let i = 0; i < 3; i++) { const gx = x0 + i * gw; g.moveTo(gx, by - hh); g.lineTo(gx + gw / 2, by - hh - gh); g.lineTo(gx + gw, by - hh); }
  g.stroke();
  for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) g.strokeRect(x0 + i * gw + gw * 0.3, by - hh + hh * 0.14 + j * hh * 0.42, gw * 0.4, hh * 0.28);
}

function coverTex(bg, title, sub, seed, leather) {
  return ctex(640, 520, (g, w, h) => {
    const r = rng(seed);
    g.fillStyle = bg; g.fillRect(0, 0, w, h);
    if (leather) {
      for (let i = 0; i < 4000; i++) { g.strokeStyle = `rgba(0,0,0,${0.05 + r() * 0.07})`; const x = r() * w, y = r() * h; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - .5) * 12, y + (r() - .5) * 12); g.stroke(); }
    } else {
      for (let i = 0; i < w; i += 2) { g.fillStyle = `rgba(255,255,255,${0.02 + r() * 0.035})`; g.fillRect(i, 0, 1, h); }
      for (let i = 0; i < h; i += 2) { g.fillStyle = `rgba(0,0,0,${0.03 + r() * 0.05})`; g.fillRect(0, i, w, 1); }
    }
    const gold = '#cfae62';
    g.strokeStyle = gold; g.lineWidth = 3; g.strokeRect(28, 28, w - 56, h - 56);
    g.lineWidth = 1.2; g.strokeRect(40, 40, w - 80, h - 80);
    drawGables(g, w / 2, 205, 150, gold, 3);
    g.fillStyle = gold; g.textAlign = 'center';
    g.font = `700 50px ${SERIF}`; g.fillText(title, w / 2, 305);
    g.font = `italic 27px ${SERIF}`; g.fillText(sub, w / 2, 350);
    // wear on the gilding
    for (let i = 0; i < 700; i++) { g.fillStyle = bg; g.globalAlpha = 0.5; g.fillRect(r() * w, r() * h, 2, 2); }
    g.globalAlpha = 1;
  }, { scale: 2 });
}

function sepiaScene(g, x, y, w, h, r, kind) {
  g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip();
  const gr = g.createLinearGradient(0, y, 0, y + h);
  gr.addColorStop(0, '#d7c3a1'); gr.addColorStop(0.6, '#a68a67'); gr.addColorStop(1, '#6c5741');
  g.fillStyle = gr; g.fillRect(x, y, w, h);
  for (let i = 0; i < 7; i++) {
    const cx = x + r() * w, cy = y + r() * h, rad = (0.2 + r() * 0.45) * w;
    const rg = g.createRadialGradient(cx, cy, 0, cx, cy, rad);
    rg.addColorStop(0, `rgba(${r() < .5 ? '70,50,30' : '245,230,200'},${0.15 + r() * 0.2})`); rg.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = rg; g.fillRect(x, y, w, h);
  }
  g.fillStyle = 'rgba(48,32,20,.8)';
  if (kind === 'people') {
    const n = 2 + Math.floor(r() * 3);
    for (let i = 0; i < n; i++) {
      const px = x + w * ((i + 0.5) / n) + (r() - .5) * w * 0.06, s = h * 0.15 * (0.9 + r() * 0.2), base = y + h;
      g.beginPath(); g.ellipse(px, base - s * 2.2, s * 0.36, s * 0.44, 0, 0, TAU); g.fill();
      g.beginPath(); g.moveTo(px - s * 0.9, base); g.quadraticCurveTo(px - s * 0.95, base - s * 1.6, px, base - s * 1.75); g.quadraticCurveTo(px + s * 0.95, base - s * 1.6, px + s * 0.9, base); g.fill();
      if (r() < .6) { g.fillRect(px - s * 0.55, base - s * 2.62, s * 1.1, s * 0.08); g.fillRect(px - s * 0.33, base - s * 2.95, s * 0.66, s * 0.36); }
    }
  } else if (kind === 'building') {
    const bw = w * 0.7, bx = x + (w - bw) / 2, bh = h * 0.38, by = y + h * 0.86;
    g.fillStyle = 'rgba(60,40,25,.65)'; g.fillRect(bx, by - bh, bw, bh);
    for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(bx + i * bw / 3, by - bh); g.lineTo(bx + i * bw / 3 + bw / 6, by - bh - bh * 0.5); g.lineTo(bx + (i + 1) * bw / 3, by - bh); g.fill(); }
  }
  for (let i = 0; i < w * h / 28; i++) { g.fillStyle = r() < .5 ? 'rgba(0,0,0,.07)' : 'rgba(255,255,255,.06)'; g.fillRect(x + r() * w, y + r() * h, 1.5, 1.5); }
  const v = g.createRadialGradient(x + w / 2, y + h / 2, Math.min(w, h) * 0.3, x + w / 2, y + h / 2, Math.max(w, h) * 0.75);
  v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(40,25,10,.5)');
  g.fillStyle = v; g.fillRect(x, y, w, h);
  g.restore();
}

// A soft, slightly out-of-focus monochrome print, used until a real photograph is supplied.
function printTex(kind, seed, warm = true) {
  return ctex(480, 600, (g, w, h) => {
    g.save();
    const r = rng(seed);
    const tone = warm ? ['#d8c6a6', '#5a4835', '#2c2219'] : ['#cfccc4', '#55534e', '#232220'];
    const bg = g.createRadialGradient(w * 0.45, h * 0.35, 20, w * 0.5, h * 0.5, h * 0.75);
    bg.addColorStop(0, tone[0]); bg.addColorStop(1, tone[1]);
    g.fillStyle = bg; g.fillRect(0, 0, w, h);
    const dark = tone[2];
    const person = (cx, base, s, o = {}) => {
      g.fillStyle = dark;
      // shoulders and jacket
      g.beginPath(); g.moveTo(cx - s * 1.25, base); g.bezierCurveTo(cx - s * 1.2, base - s * 1.6, cx - s * 0.8, base - s * 1.95, cx, base - s * 2.0);
      g.bezierCurveTo(cx + s * 0.8, base - s * 1.95, cx + s * 1.2, base - s * 1.6, cx + s * 1.25, base); g.fill();
      if (o.shirt) { g.fillStyle = tone[0]; g.beginPath(); g.moveTo(cx - s * 0.18, base - s * 1.95); g.lineTo(cx + s * 0.18, base - s * 1.95); g.lineTo(cx, base - s * 1.2); g.fill(); }
      // face
      g.fillStyle = warm ? '#b49a78' : '#a8a49c';
      g.beginPath(); g.ellipse(cx, base - s * 2.42, s * 0.36, s * 0.46, 0, 0, TAU); g.fill();
      g.fillStyle = dark;
      if (o.beard) { g.beginPath(); g.moveTo(cx - s * 0.34, base - s * 2.45); g.quadraticCurveTo(cx - s * 0.36, base - s * 1.75, cx, base - s * 1.62); g.quadraticCurveTo(cx + s * 0.36, base - s * 1.75, cx + s * 0.34, base - s * 2.45); g.quadraticCurveTo(cx, base - s * 2.2, cx - s * 0.34, base - s * 2.45); g.fill(); }
      if (o.hat) { g.fillRect(cx - s * 0.62, base - s * 2.82, s * 1.24, s * 0.1); g.beginPath(); g.moveTo(cx - s * 0.4, base - s * 2.8); g.lineTo(cx - s * 0.36, base - s * 3.22); g.quadraticCurveTo(cx, base - s * 3.34, cx + s * 0.36, base - s * 3.22); g.lineTo(cx + s * 0.4, base - s * 2.8); g.fill(); }
      if (o.hair) { g.beginPath(); g.ellipse(cx, base - s * 2.62, s * 0.44, s * 0.4, 0, Math.PI, TAU); g.fill(); g.fillRect(cx - s * 0.44, base - s * 2.64, s * 0.12, s * 0.5); g.fillRect(cx + s * 0.32, base - s * 2.64, s * 0.12, s * 0.5); }
      if (o.dress) { g.fillStyle = warm ? '#cdb895' : '#c4c0b6'; g.beginPath(); g.moveTo(cx - s * 1.1, base); g.bezierCurveTo(cx - s * 1.05, base - s * 1.5, cx - s * 0.7, base - s * 1.9, cx, base - s * 1.95); g.bezierCurveTo(cx + s * 0.7, base - s * 1.9, cx + s * 1.05, base - s * 1.5, cx + s * 1.1, base); g.fill(); }
    };
    if (kind === 'couple') {
      // a table edge and a lamp glow behind
      const glow = g.createRadialGradient(w * 0.78, h * 0.25, 5, w * 0.78, h * 0.25, 160); glow.addColorStop(0, 'rgba(255,245,225,.55)'); glow.addColorStop(1, 'rgba(255,245,225,0)');
      g.fillStyle = glow; g.fillRect(0, 0, w, h);
      person(w * 0.34, h + 20, 78, { hat: true, beard: true, shirt: true });
      person(w * 0.68, h + 30, 70, { hair: true, dress: true });
      g.fillStyle = '#efe6d4'; g.fillRect(0, h * 0.86, w, h * 0.14);
    } else if (kind === 'portrait') {
      person(w * 0.36, h + 40, 112, { hat: true, beard: true, shirt: true });
      person(w * 0.74, h + 60, 104, { hat: true, beard: true });
    } else if (kind === 'woman') {
      const glow = g.createRadialGradient(w * 0.3, h * 0.2, 5, w * 0.3, h * 0.2, 220); glow.addColorStop(0, 'rgba(255,248,232,.6)'); glow.addColorStop(1, 'rgba(255,248,232,0)');
      g.fillStyle = glow; g.fillRect(0, 0, w, h);
      person(w * 0.5, h + 30, 120, { hair: true, dress: true });
    }
    g.restore();
    { // soften the figures in one pass, as an old print is soft
      const cv = g.canvas, cp = document.createElement('canvas'); cp.width = cv.width; cp.height = cv.height; cp.getContext('2d').drawImage(cv, 0, 0);
      g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.filter = `blur(${(5 * cv.width / w).toFixed(1)}px)`; g.drawImage(cp, 0, 0); g.restore();
    }
    // grain, scratches, uneven development
    for (let i = 0; i < 30000; i++) { g.fillStyle = r() < .5 ? 'rgba(0,0,0,.07)' : 'rgba(255,255,255,.05)'; g.fillRect(r() * w, r() * h, 1.4, 1.4); }
    g.strokeStyle = 'rgba(255,255,255,.16)'; g.lineWidth = 0.8;
    for (let i = 0; i < 6; i++) { const x = r() * w; g.beginPath(); g.moveTo(x, r() * h); g.lineTo(x + (r() - .5) * 30, r() * h); g.stroke(); }
    const v = g.createRadialGradient(w / 2, h / 2, h * 0.25, w / 2, h / 2, h * 0.72);
    v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(20,12,4,.45)');
    g.fillStyle = v; g.fillRect(0, 0, w, h);
  }, { scale: 1.5 });
}

function pageEdgeTex(vertical) {
  return ctex(256, 256, (g, w, h) => {
    const r = rng(vertical ? 3 : 4);
    g.fillStyle = '#e9e0c9'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < (vertical ? w : h); i += 1.5) {
      g.fillStyle = `rgba(${r() < .5 ? '120,100,70' : '255,250,240'},${0.06 + r() * 0.12})`;
      vertical ? g.fillRect(i, 0, 1, h) : g.fillRect(0, i, w, 1);
    }
  });
}

function rulerTex() {
  return ctex(1024, 128, (g, w, h) => {
    g.fillStyle = '#e8dcc0'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#2a2420';
    for (let i = 0; i <= 150; i++) { const x = 12 + i * (w - 24) / 150, L = i % 10 === 0 ? 46 : i % 5 === 0 ? 32 : 20; g.fillRect(x, 0, 2, L); }
    g.font = `600 22px ${SANS}`; g.textAlign = 'center';
    for (let i = 0; i <= 15; i++) g.fillText(String(i), 12 + i * 10 * (w - 24) / 150, 76);
  });
}

function captionTex(text) {
  return ctex(640, 56, (g, w, h) => {
    g.fillStyle = '#f1ebdd'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#4a4036'; g.font = `600 30px ${HAND}`; g.textAlign = 'center'; g.fillText(text, w / 2, 38);
  }, { scale: 2 });
}

function labelTex(a, b) {
  return ctex(256, 96, (g, w, h) => {
    g.fillStyle = '#f3eee2'; g.fillRect(0, 0, w, h);
    g.strokeStyle = 'rgba(0,0,0,.18)'; g.lineWidth = 2; g.strokeRect(2, 2, w - 4, h - 4);
    g.fillStyle = '#2a2622'; g.textAlign = 'center'; g.textBaseline = 'alphabetic';
    if (b) { g.font = `600 36px ${HAND}`; g.fillText(a, w / 2, 44); g.font = `500 21px ${SANS}`; g.fillStyle = '#5a554b'; g.fillText(b, w / 2, 78); }
    else { g.font = `600 44px ${HAND}`; g.fillText(a, w / 2, 62); }
  }, { scale: 2 });
}

function scribble(g, x, y, w, lines, lh, r, color = 'rgba(30,35,70,.8)', size = 1.5) {
  g.strokeStyle = color; g.lineWidth = size; g.lineCap = 'round'; g.lineJoin = 'round';
  for (let l = 0; l < lines; l++) {
    let cx = x; const ly = y + l * lh, end = x + w * (l === lines - 1 ? 0.5 : 0.88 + r() * 0.12);
    while (cx < end) {
      const ww = 8 + r() * 30; g.beginPath();
      for (let k = 0; k <= ww; k += 1.5) { const yy = ly + Math.sin(k * 0.95 + cx) * (1.6 + r() * 2.2) - (r() < 0.08 ? 5 : 0); k ? g.lineTo(cx + k, yy) : g.moveTo(cx, yy); }
      g.stroke(); cx += ww + 6 + r() * 6;
    }
  }
}

function agedPaper(g, w, h, r, base = '#efe6cf') {
  g.fillStyle = base; g.fillRect(0, 0, w, h);
  for (let i = 0; i < w * h / 30; i++) { g.fillStyle = `rgba(120,90,50,${r() * 0.05})`; g.fillRect(r() * w, r() * h, 1.6, 1.6); }
  const v = g.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.3, w / 2, h / 2, Math.max(w, h) * 0.72);
  v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(110,80,40,.22)'); g.fillStyle = v; g.fillRect(0, 0, w, h);
}

// a handwritten letter: lines are suggested, never legible text
function letterTex(seed, o = {}) {
  return ctex(360, 470, (g, w, h) => {
    const r = rng(seed);
    agedPaper(g, w, h, r);
    g.fillStyle = 'rgba(90,70,40,.13)'; g.fillRect(0, h / 3, w, 1.5); g.fillRect(0, 2 * h / 3, w, 1.5);
    g.fillStyle = 'rgba(40,38,60,.85)'; g.font = `700 19px ${SERIF}`; g.textAlign = 'right'; g.fillText('ב״ה', w - 28, 40);
    if (o.typed) { g.fillStyle = 'rgba(40,38,60,.75)'; for (let i = 0; i < 3; i++) g.fillRect(w / 2 - 70 + i * 10, 52 + i * 9, 140 - i * 20, 3); }
    scribble(g, 34, o.typed ? 110 : 84, w - 68, o.lines || 12, 24, r, o.ink || 'rgba(30,35,80,.82)');
    g.save(); g.translate(w - 120, h - 52); g.rotate(-0.08); scribble(g, 0, 0, 80, 1, 0, r, o.ink || 'rgba(30,35,80,.9)', 2.2); g.restore();
  }, { scale: 2 });
}

function oldEnvelopeTex(seed) {
  return ctex(420, 260, (g, w, h) => {
    const r = rng(seed);
    agedPaper(g, w, h, r, '#ece1c6');
    g.fillStyle = '#ffffff'; g.fillRect(w - 84, 18, 60, 70);
    g.fillStyle = '#7a2c3a'; g.fillRect(w - 79, 23, 50, 60);
    g.fillStyle = 'rgba(255,255,255,.55)'; g.beginPath(); g.ellipse(w - 54, 50, 14, 18, 0, 0, TAU); g.fill();
    g.strokeStyle = 'rgba(40,40,50,.6)'; g.lineWidth = 1.6; g.beginPath(); g.arc(w - 104, 62, 30, 0, TAU); g.stroke();
    for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(w - 150, 50 + i * 7); g.bezierCurveTo(w - 130, 45 + i * 7, w - 110, 56 + i * 7, w - 74, 50 + i * 7); g.stroke(); }
    scribble(g, 120, 140, 230, 4, 24, r, 'rgba(25,30,70,.85)', 1.8);
  }, { scale: 2 });
}

function billTex(seed) {
  return ctex(312, 132, (g, w, h) => {
    const r = rng(seed);
    g.fillStyle = '#dfe3d3'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 2500; i++) { g.fillStyle = `rgba(40,70,50,${r() * 0.06})`; g.fillRect(r() * w, r() * h, 1.5, 1.5); }
    g.strokeStyle = '#3f5a48'; g.lineWidth = 3; g.strokeRect(8, 8, w - 16, h - 16);
    g.lineWidth = 1; g.strokeRect(14, 14, w - 28, h - 28);
    for (let x = 20; x < w - 20; x += 5) { g.beginPath(); g.moveTo(x, 16); g.lineTo(x + 3, 22); g.stroke(); g.beginPath(); g.moveTo(x, h - 16); g.lineTo(x + 3, h - 22); g.stroke(); }
    const o = g.createRadialGradient(w / 2, h / 2, 4, w / 2, h / 2, 44); o.addColorStop(0, '#9aa894'); o.addColorStop(1, '#55705c');
    g.fillStyle = o; g.beginPath(); g.ellipse(w / 2, h / 2, 32, 40, 0, 0, TAU); g.fill();
    g.fillStyle = '#2d4a38'; g.font = `700 26px ${SERIF}`; g.textAlign = 'center';
    for (const [x, y] of [[30, 42], [w - 30, 42], [30, h - 22], [w - 30, h - 22]]) g.fillText('1', x, y);
    g.fillStyle = '#4f6e5a'; g.beginPath(); g.arc(78, h / 2 + 6, 15, 0, TAU); g.fill(); g.beginPath(); g.arc(w - 78, h / 2 + 6, 15, 0, TAU); g.fill();
  }, { scale: 2 });
}

function stampsTex() {
  return ctex(300, 380, (g, w, h) => {
    const r = rng(77);
    g.fillStyle = '#f4f1e8'; g.fillRect(0, 0, w, h);
    const cols = 4, rows = 5, sw = (w - 24) / cols, sh = (h - 24) / rows;
    for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) {
      const x = 12 + i * sw, y = 12 + j * sh;
      g.fillStyle = '#ffffff'; g.fillRect(x + 2, y + 2, sw - 4, sh - 4);
      g.fillStyle = '#1f3f7a'; g.fillRect(x + 8, y + 8, sw - 16, sh - 16);
      g.fillStyle = '#c33b32'; g.fillRect(x + 8, y + sh - 26, sw - 16, 10);
      g.fillStyle = '#f4f1e8'; g.font = `700 12px ${SANS}`; g.textAlign = 'center';
      g.fillText('AIR MAIL', x + sw / 2, y + 24); g.font = `700 16px ${SERIF}`; g.fillText('USA', x + sw / 2, y + sh / 2 + 6);
      g.fillStyle = '#e8d9a8'; g.beginPath(); g.moveTo(x + sw / 2 - 16, y + sh / 2 + 16); g.lineTo(x + sw / 2 + 16, y + sh / 2 + 12); g.lineTo(x + sw / 2 - 6, y + sh / 2 + 22); g.fill();
      g.fillStyle = '#f4f1e8';
      for (let k = 0; k < sw; k += 7) { g.beginPath(); g.arc(x + k, y, 1.8, 0, TAU); g.fill(); }
      for (let k = 0; k < sh; k += 7) { g.beginPath(); g.arc(x, y + k, 1.8, 0, TAU); g.fill(); }
    }
    for (let i = 0; i < 1500; i++) { g.fillStyle = `rgba(0,0,0,${r() * 0.03})`; g.fillRect(r() * w, r() * h, 1.5, 1.5); }
  }, { scale: 2 });
}

// a hanging file with its tab; transparent around the tab
function folderTex(label, slot) {
  return ctex(512, 200, (g, w, h) => {
    const r = rng(label.length * 7 + slot);
    const tx = 30 + slot * 150, kraft = '#c9ab72';
    g.fillStyle = kraft;
    g.beginPath(); g.moveTo(0, 44); g.lineTo(tx, 44); g.lineTo(tx + 10, 4); g.lineTo(tx + 140, 4); g.lineTo(tx + 150, 44); g.lineTo(w, 44); g.lineTo(w, h); g.lineTo(0, h); g.closePath(); g.fill();
    for (let i = 0; i < 2000; i++) { g.fillStyle = `rgba(90,60,20,${r() * 0.07})`; g.fillRect(r() * w, 44 + r() * (h - 44), 2, 2); }
    g.fillStyle = 'rgba(0,0,0,.12)'; g.fillRect(0, 44, w, 3);
    g.fillStyle = '#ffffff'; g.fillRect(tx + 16, 10, 118, 30);
    g.fillStyle = '#2a2622'; g.font = `600 22px ${HAND}`; g.textAlign = 'center'; g.fillText(label, tx + 75, 32, 112);
  }, { scale: 2 });
}

function tanyaCoverTex(bg) {
  return ctex(120, 168, (g, w, h) => {
    g.fillStyle = bg; g.fillRect(0, 0, w, h);
    const r = rng(bg.length + 3);
    for (let i = 0; i < 600; i++) { g.fillStyle = `rgba(255,255,255,${r() * 0.04})`; g.fillRect(r() * w, r() * h, 1.5, 1.5); }
    g.strokeStyle = '#cfae62'; g.lineWidth = 2.5; g.strokeRect(9, 9, w - 18, h - 18); g.lineWidth = 1; g.strokeRect(14, 14, w - 28, h - 28);
    g.fillStyle = '#d9b968'; g.font = `700 30px ${SERIF}`; g.textAlign = 'center'; g.fillText('תניא', w / 2, h / 2 + 4);
    g.font = `600 11px ${SERIF}`; g.fillText('ליקוטי אמרים', w / 2, h / 2 + 26);
  }, { scale: 2 });
}

// an album page with real photographs, drawn in as they load
const photoWaits = [];
function photoPageTex(items, o = {}) {
  const W = o.w || 520, H = o.h || 600, S = PHONE ? 1 : 1.5;
  const c = document.createElement('canvas'); c.width = W * S; c.height = H * S;
  const g = c.getContext('2d'); g.scale(S, S);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = ANISO;
  const r = rng(o.seed || 20);
  g.fillStyle = o.bg || '#28231f'; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 5000; i++) { g.fillStyle = 'rgba(255,255,255,.022)'; g.fillRect(r() * W, r() * H, 2, 2); }
  const draw = (it, img) => {
    const { x, y, w, h, rot = 0 } = it;
    g.save(); g.translate(x, y); g.rotate(rot);
    if (!img) { g.fillStyle = 'rgba(0,0,0,.45)'; g.fillRect(-w / 2 - 6, -h / 2 - 4, w + 20, h + 20); }
    g.fillStyle = '#efe6d2'; g.fillRect(-w / 2 - 10, -h / 2 - 10, w + 20, h + 20);
    if (img) {
      const [ct = 0, cr = 0, cb = 0, cl = 0] = it.crop || [];
      const bw = img.width * (1 - cl - cr), bh = img.height * (1 - ct - cb), bx = img.width * cl, by = img.height * ct;
      const a = bw / bh, ta = w / h;
      let sw = bw, sh = bh, sx = bx, sy = by;
      if (a > ta) { sw = sh * ta; sx = bx + (bw - sw) / 2; } else { sh = sw / ta; sy = by + (bh - sh) / 2; }
      g.filter = 'sepia(0.22) contrast(1.04)';
      g.drawImage(img, sx, sy, sw, sh, -w / 2, -h / 2, w, h);
      g.filter = 'none';
      const gl = g.createLinearGradient(-w / 2, -h / 2, w / 2, h / 2); gl.addColorStop(0, 'rgba(255,255,255,.07)'); gl.addColorStop(0.5, 'rgba(255,255,255,0)');
      g.fillStyle = gl; g.fillRect(-w / 2, -h / 2, w, h);
    } else { g.fillStyle = '#7d7466'; g.fillRect(-w / 2, -h / 2, w, h); }
    g.fillStyle = '#111';
    for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
      const cx = sx * (w / 2 + 12), cy = sy * (h / 2 + 12);
      g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx - sx * 34, cy); g.lineTo(cx, cy - sy * 34); g.fill();
    }
    g.restore();
    if (it.cap && !img) { g.fillStyle = '#ede6d8'; g.font = `600 28px ${HAND}`; g.textAlign = 'center'; g.fillText(it.cap, x, y + h / 2 + 50); }
  };
  items.forEach(it => draw(it, null));
  items.forEach(it => {
    if (!it.file) return;
    const img = new Image();
    photoWaits.push(new Promise(res => { img.onload = () => { draw(it, img); t.needsUpdate = true; res(); }; img.onerror = res; }));
    img.src = (o.base || 'assets/photos/') + it.file;
  });
  return t;
}

function gemaraTex(side, seed) {
  return ctex(512, 680, (g, w, h) => {
    const r = rng(seed);
    g.fillStyle = '#eee3c8'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 5000; i++) { g.fillStyle = `rgba(120,90,50,${r() * 0.05})`; g.fillRect(r() * w, r() * h, 2, 2); }
    const sx = side ? 0 : w, sg = g.createLinearGradient(sx, 0, side ? 90 : w - 90, 0);
    sg.addColorStop(0, 'rgba(90,60,30,.35)'); sg.addColorStop(1, 'rgba(90,60,30,0)');
    g.fillStyle = sg; g.fillRect(0, 0, w, h);
    g.fillStyle = '#231a12';
    const lines = (x, y, wd, hh, lh, ws, th) => {
      for (let yy = y; yy < y + hh; yy += lh) {
        let xx = x + wd;
        while (xx > x + 4) { const ww = Math.min(ws * (0.45 + r()), xx - x); g.fillRect(xx - ww + 2, yy, ww - 4, th); xx -= ww + 1; }
      }
    };
    const m = 36, top = 74, W = w - m * 2, H = h - top - 50;
    g.textAlign = 'center'; g.font = `700 24px ${SERIF}`;
    g.fillText(side ? 'גיטין' : 'פרק ראשון', w / 2, 46);
    g.font = `600 18px ${SERIF}`; g.fillText(side ? 'ב' : 'א', side ? w - 40 : 40, 46);
    const cx = m + W * 0.26, cw = W * 0.48, cy = top + 64, ch = H * 0.56;
    g.globalAlpha = 0.92; lines(cx, cy, cw, ch, 15, 30, 6);
    g.fillRect(cx + cw * 0.28, cy - 34, cw * 0.44, 24);
    g.globalAlpha = 0.6;
    lines(m, top, W * 0.24, H, 9, 18, 3.4);
    lines(m + W * 0.76, top, W * 0.24, H, 9, 18, 3.4);
    lines(cx, top, cw, 54, 9, 18, 3.4);
    lines(cx, cy + ch + 12, cw, H - ch - 76, 9, 18, 3.4);
    g.globalAlpha = 1;
  }, { scale: 2 });
}

function albumPageTex(side) {
  return ctex(520, 600, (g, w, h) => {
    const r = rng(20 + side);
    g.fillStyle = '#28231f'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 4000; i++) { g.fillStyle = 'rgba(255,255,255,.025)'; g.fillRect(r() * w, r() * h, 2, 2); }
    const photo = (x, y, pw, ph, rot, kind, cap) => {
      g.save(); g.translate(x, y); g.rotate(rot);
      g.fillStyle = 'rgba(0,0,0,.45)'; g.fillRect(-pw / 2 - 6, -ph / 2 - 4, pw + 20, ph + 20);
      g.fillStyle = '#efe6d2'; g.fillRect(-pw / 2 - 10, -ph / 2 - 10, pw + 20, ph + 20);
      sepiaScene(g, -pw / 2, -ph / 2, pw, ph, r, kind);
      g.fillStyle = '#111';
      for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
        const cx = sx * (pw / 2 + 12), cy = sy * (ph / 2 + 12);
        g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx - sx * 36, cy); g.lineTo(cx, cy - sy * 36); g.fill();
      }
      g.restore();
      g.fillStyle = '#ede6d8'; g.font = `600 30px ${HAND}`; g.textAlign = 'center';
      g.fillText(cap, x, y + ph / 2 + 52);
    };
    if (side === 0) photo(w / 2, 250, 360, 270, -0.03, 'people', 'Rio de Janeiro, 1961');
    else { photo(w / 2 - 10, 150, 260, 170, 0.04, 'building', 'Brooklyn'); photo(w / 2 + 10, 410, 260, 170, -0.03, 'people', 'São Paulo'); }
  }, { scale: 2 });
}

function endpaperTex(title, seed) {
  return ctex(512, 420, (g, w, h) => {
    const r = rng(seed);
    g.fillStyle = '#ece3cf'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 6000; i++) { g.fillStyle = `rgba(120,90,50,${r() * 0.05})`; g.fillRect(r() * w, r() * h, 2, 2); }
    g.translate(w, h); g.rotate(Math.PI);
    g.strokeStyle = 'rgba(90,70,40,.35)'; g.lineWidth = 1.5; g.strokeRect(26, 26, w - 52, h - 52);
    g.fillStyle = '#3a2f25'; g.textAlign = 'center'; g.font = `600 46px ${HAND}`;
    g.fillText(title, w / 2, h / 2);
  }, { scale: 2 });
}

function skylineTex() {
  return ctex(2048, 1152, (g, w, h) => {
    const r = rng(7);
    const sky = g.createLinearGradient(0, 0, 0, 1010);
    sky.addColorStop(0, '#6f9cc9'); sky.addColorStop(0.45, '#a9c3d8'); sky.addColorStop(0.75, '#e6d6bb'); sky.addColorStop(1, '#ecd2a8');
    g.fillStyle = sky; g.fillRect(0, 0, w, h);
    const sun = g.createRadialGradient(300, 380, 10, 300, 380, 900);
    sun.addColorStop(0, 'rgba(255,246,222,.85)'); sun.addColorStop(0.12, 'rgba(255,232,190,.4)'); sun.addColorStop(1, 'rgba(255,225,170,0)');
    g.fillStyle = sun; g.fillRect(0, 0, w, h);
    // thin high cloud
    const cl = document.createElement('canvas'); cl.width = Math.ceil(w / 10); cl.height = Math.ceil(h / 10);
    { const g = cl.getContext('2d'); g.scale(0.1, 0.1);
    for (let i = 0; i < 14; i++) { g.fillStyle = `rgba(255,250,240,${0.12 + r() * 0.16})`; g.beginPath(); g.ellipse(r() * w, 80 + r() * 380, 120 + r() * 260, 8 + r() * 18, (r() - .5) * 0.1, 0, TAU); g.fill(); }
    }
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.imageSmoothingQuality = 'high'; g.drawImage(cl, 0, 0, g.canvas.width, g.canvas.height); g.restore();
    const base = 1010;
    const shade = (hex, k) => { const n = parseInt(hex.slice(1), 16); const c = [n >> 16, (n >> 8) & 255, n & 255].map(v => Math.max(0, Math.min(255, Math.round(v * k)))); return `rgb(${c})`; };
    const tower = (x, bw, bh, col, o = {}) => {
      const top = base - bh;
      g.fillStyle = col; g.fillRect(x, top, bw, bh + 200);
      g.fillStyle = shade(col.startsWith('#') ? col : '#888888', 0.82); g.fillRect(x + bw * 0.62, top, bw * 0.38, bh + 200);
      g.fillStyle = 'rgba(255,236,205,.12)'; g.fillRect(x, top, bw * 0.12, bh);
      if (o.win) {
        const fw = o.fw || 3, fh = o.fh || 4, gx = o.gx || 6, gy = o.gy || 9;
        for (let yy = top + 6; yy < base; yy += gy) {
          for (let xx = x + 3; xx < x + bw - fw - 2; xx += gx) {
            const lit = r();
            g.fillStyle = lit < 0.05 ? 'rgba(255,230,180,.55)' : lit < 0.75 ? o.win : 'rgba(255,255,255,.06)';
            g.fillRect(xx, yy, fw, fh);
          }
        }
      }
      if (o.bands) { g.fillStyle = 'rgba(255,255,255,.08)'; for (let yy = top + 4; yy < base; yy += o.bands) g.fillRect(x, yy, bw, 1.5); }
      // rooftop water tank and machine room
      if (r() < 0.75) { const tw = bw * (0.25 + r() * 0.3), tx = x + bw * (0.1 + r() * 0.4); g.fillStyle = col; g.fillRect(tx, top - 10 - r() * 8, tw, 18); g.fillStyle = 'rgba(0,0,0,.12)'; g.fillRect(tx + tw * 0.6, top - 16, tw * 0.4, 16); }
      if (r() < 0.2) { g.fillStyle = 'rgba(60,60,60,.5)'; g.fillRect(x + bw * 0.7, top - 34, 1.5, 26); }
    };
    const layer = (n, hmin, hmax, wmin, wmax, cols, o) => {
      let x = -40;
      while (x < w) {
        const bw = wmin + r() * (wmax - wmin);
        tower(x, bw, hmin + Math.pow(r(), 1.6) * (hmax - hmin), cols[Math.floor(r() * cols.length)], o);
        x += bw + (r() < 0.35 ? 6 + r() * 30 : 2);
      }
    };
    // far: hazy and soft
    layer(0, 120, 330, 34, 80, ['#a7b4bf', '#b2bcc4', '#9eacb8', '#b8bfc2'], { win: 'rgba(70,90,110,.18)', fw: 2, fh: 3, gx: 5, gy: 7 });
    g.filter = 'none';
    let hz = g.createLinearGradient(0, 640, 0, 1010); hz.addColorStop(0, 'rgba(236,214,180,0)'); hz.addColorStop(1, 'rgba(236,214,180,.6)');
    g.fillStyle = hz; g.fillRect(0, 600, w, 430);
    // middle: the city
    layer(1, 110, 380, 46, 120, ['#8d989f', '#98a0a3', '#a49a8b', '#8b8f8c', '#b5ab9a', '#7f8a93'], { win: 'rgba(25,35,45,.32)', fw: 3, fh: 5, gx: 7, gy: 10 });
    // Edifício Itália
    tower(820, 64, 500, '#8a8e8f', { bands: 8 });
    // Copan: the long S-curve with its brise-soleil lines
    g.fillStyle = '#d6d0c1';
    g.beginPath(); g.moveTo(960, base); g.bezierCurveTo(930, base - 100, 995, base - 180, 965, base - 262);
    g.lineTo(1185, base - 262); g.bezierCurveTo(1212, base - 180, 1150, base - 100, 1180, base); g.closePath(); g.fill();
    g.save(); g.clip(); g.strokeStyle = 'rgba(110,104,92,.5)'; g.lineWidth = 2; for (let y = base - 258; y < base; y += 5) { g.beginPath(); g.moveTo(900, y); g.lineTo(1240, y); g.stroke(); }
    g.fillStyle = 'rgba(0,0,0,.14)'; g.fillRect(1120, base - 270, 120, 270); g.restore();
    // Altino Arantes
    const ax = 1300, st = '#b9a284';
    g.fillStyle = st; g.fillRect(ax, base - 310, 96, 310); g.fillRect(ax + 14, base - 400, 68, 90); g.fillRect(ax + 26, base - 462, 44, 62); g.fillRect(ax + 36, base - 504, 24, 42); g.fillRect(ax + 47, base - 572, 3, 68);
    g.fillStyle = 'rgba(0,0,0,.14)'; g.fillRect(ax + 60, base - 310, 36, 310); g.fillRect(ax + 56, base - 400, 26, 90);
    g.fillStyle = 'rgba(60,45,30,.28)'; for (let y = base - 300; y < base; y += 11) for (let x = ax + 6; x < ax + 92; x += 8) g.fillRect(x, y, 3, 5);
    g.filter = 'none';
    hz = g.createLinearGradient(0, 820, 0, 1010); hz.addColorStop(0, 'rgba(236,214,180,0)'); hz.addColorStop(1, 'rgba(236,214,180,.35)');
    g.fillStyle = hz; g.fillRect(0, 780, w, 240);
    // near: low-rise with tiled roofs
    let x = -20;
    while (x < w) {
      const bw = 70 + r() * 130, bh = 40 + r() * 120, col = ['#c9b79c', '#d8c9ae', '#b99e83', '#e1d6c2', '#a99a8a'][Math.floor(r() * 5)];
      tower(x, bw, bh, col, { win: 'rgba(40,30,25,.35)', fw: 6, fh: 8, gx: 16, gy: 18 });
      if (r() < 0.5) { g.fillStyle = ['#9c5639', '#8b4a32', '#a8664a'][Math.floor(r() * 3)]; g.beginPath(); g.moveTo(x - 4, base - bh); g.lineTo(x + bw / 2, base - bh - 22); g.lineTo(x + bw + 4, base - bh); g.fill(); }
      x += bw + 3;
    }
    // street trees: clusters of small leaf dabs, lit from the left
    const tree = (tx, ty, rad, pal) => {
      for (let k = 0; k < rad * 3.2; k++) {
        const a = r() * TAU, d = Math.sqrt(r()) * rad, lx = tx + Math.cos(a) * d * 1.25, ly = ty + Math.sin(a) * d * 0.8;
        const light = (tx - lx) / rad * 0.5 + (ty - ly) / rad * 0.5;
        g.fillStyle = pal[light > 0.25 ? 0 : light > -0.2 ? 1 : 2];
        g.beginPath(); g.ellipse(lx, ly, 3 + r() * 5, 2.5 + r() * 4, r() * 3, 0, TAU); g.fill();
      }
    };
    g.fillStyle = '#4c4a41'; g.fillRect(0, 1028, w, h - 1028);
    for (let i = 0; i < 52; i++) {
      const k = r(), pal = k < 0.08 ? ['#ecc246', '#d5a62b', '#9c7a24'] : k < 0.14 ? ['#a893c9', '#8b76b0', '#5d4f78'] : ['#7f9a5a', '#5f7d43', '#3c5530'];
      const tx = r() * w;
      g.fillStyle = '#3d3226'; g.fillRect(tx - 2, 990, 4, 40);
      tree(tx, 975 + r() * 20, 26 + r() * 34, pal);
    }
    const copy = document.createElement('canvas'); copy.width = g.canvas.width; copy.height = g.canvas.height; copy.getContext('2d').drawImage(g.canvas, 0, 0);
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.filter = `blur(${(2.2 * g.canvas.width / w).toFixed(2)}px)`; g.drawImage(copy, 0, 0); g.restore();
  });
}

function clockDialTex() {
  return ctex(512, 512, (g, w) => {
    const c = w / 2;
    const gr = g.createRadialGradient(c, c, 40, c, c, c); gr.addColorStop(0, '#f6f0e2'); gr.addColorStop(1, '#e6dcc6');
    g.fillStyle = gr; g.fillRect(0, 0, w, w);
    g.strokeStyle = '#1b1b1b';
    for (let i = 0; i < 60; i++) {
      const a = i / 60 * TAU, big = i % 5 === 0, r0 = big ? 204 : 214, r1 = 228;
      g.lineWidth = big ? 7 : 2.2; g.beginPath(); g.moveTo(c + Math.sin(a) * r0, c - Math.cos(a) * r0); g.lineTo(c + Math.sin(a) * r1, c - Math.cos(a) * r1); g.stroke();
    }
    g.fillStyle = '#1b1b1b'; g.font = '600 46px "Source Serif 4", Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    for (let i = 1; i <= 12; i++) { const a = i / 12 * TAU; g.fillText(String(i), c + Math.sin(a) * 166, c - Math.cos(a) * 166 + 2); }
    g.font = 'italic 500 20px "Source Serif 4", Georgia, serif'; g.fillStyle = '#5b5348'; g.fillText('São Paulo', c, c + 78);
  });
}

function rugTex() {
  return ctex(1024, 700, (g, w, h) => {
    const r = rng(31);
    const red = '#6b1f27', navy = '#1f2a3d', gold = '#b8954d', ivory = '#d9ccb0';
    g.fillStyle = red; g.fillRect(0, 0, w, h);
    // outer guard, main border, inner guard
    g.fillStyle = navy; g.fillRect(18, 18, w - 36, h - 36);
    g.fillStyle = red; g.fillRect(30, 30, w - 60, h - 60);
    g.fillStyle = navy; g.fillRect(36, 36, w - 72, h - 72);
    g.fillStyle = red; g.fillRect(84, 84, w - 168, h - 168);
    g.strokeStyle = gold; g.lineWidth = 2; g.strokeRect(40, 40, w - 80, h - 80); g.strokeRect(80, 80, w - 160, h - 160);
    // main border: a running band of small rosettes and diamonds between two fine lines
    const rosette = (x, y, c) => {
      g.fillStyle = c;
      for (let k = 0; k < 4; k++) { const an = k * Math.PI / 2 + Math.PI / 4; g.beginPath(); g.ellipse(x + Math.cos(an) * 5, y + Math.sin(an) * 5, 4.6, 2.6, an, 0, TAU); g.fill(); }
      g.fillStyle = navy; g.beginPath(); g.arc(x, y, 2.2, 0, TAU); g.fill();
    };
    const band = (x0, y0, x1, y1) => {
      const len = Math.hypot(x1 - x0, y1 - y0), n = Math.round(len / 32), st = len / n, dx = (x1 - x0) / len, dy = (y1 - y0) / len, nx = -dy, ny = dx;
      g.strokeStyle = ivory; g.lineWidth = 1.5;
      for (const o of [-15, 15]) { g.beginPath(); g.moveTo(x0 + nx * o, y0 + ny * o); g.lineTo(x1 + nx * o, y1 + ny * o); g.stroke(); }
      for (let i = 0; i <= n; i++) rosette(x0 + dx * i * st, y0 + dy * i * st, i % 2 ? gold : ivory);
      g.fillStyle = gold;
      for (let i = 0; i < n; i++) { const x = x0 + dx * (i + 0.5) * st, y = y0 + dy * (i + 0.5) * st; g.beginPath(); g.moveTo(x - 3.2, y); g.lineTo(x, y - 3.2); g.lineTo(x + 3.2, y); g.lineTo(x, y + 3.2); g.fill(); }
    };
    band(60, 60, w - 60, 60); band(60, h - 60, w - 60, h - 60); band(60, 60, 60, h - 60); band(w - 60, 60, w - 60, h - 60);
    // field: a quiet all-over lattice of small rosettes
    g.save(); g.beginPath(); g.rect(84, 84, w - 168, h - 168); g.clip();
    const step = 46;
    for (let y = 84 + step / 2, row = 0; y < h - 60; y += step * 0.75, row++) {
      for (let x = 84 + (row % 2 ? step / 2 : 0); x < w - 60; x += step) {
        g.strokeStyle = 'rgba(30,40,61,.55)'; g.lineWidth = 1.6;
        g.beginPath(); g.moveTo(x, y - 14); g.lineTo(x + 12, y); g.lineTo(x, y + 14); g.lineTo(x - 12, y); g.closePath(); g.stroke();
        g.fillStyle = row % 3 === 0 ? 'rgba(184,149,77,.75)' : 'rgba(217,204,176,.55)';
        for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2; g.beginPath(); g.ellipse(x + Math.cos(a) * 4.5, y + Math.sin(a) * 4.5, 2.6, 1.6, a, 0, TAU); g.fill(); }
      }
    }
    g.restore();
    // wool: abrash bands, pile noise and gentle wear toward the middle
    for (let y = 0; y < h; y += 3) { g.fillStyle = `rgba(${r() < .5 ? '0,0,0' : '255,235,215'},${r() * 0.035})`; g.fillRect(0, y, w, 3); }
    for (let i = 0; i < 90000; i++) { g.fillStyle = r() < .5 ? 'rgba(0,0,0,.07)' : 'rgba(255,240,220,.045)'; g.fillRect(r() * w, r() * h, 1.2, 1.2); }
    const wear = g.createRadialGradient(w * 0.45, h * 0.5, 30, w * 0.45, h * 0.5, w * 0.45);
    wear.addColorStop(0, 'rgba(255,235,210,.07)'); wear.addColorStop(1, 'rgba(255,235,210,0)');
    g.fillStyle = wear; g.fillRect(0, 0, w, h);
  }, { scale: 2 });
}

function calendarTex() {
  return ctex(512, 800, (g, w, h) => {
    const r = rng(41);
    g.fillStyle = '#f3eee2'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#dde5da'; g.fillRect(30, 40, w - 60, 290);
    for (let i = 0; i < 40; i++) {
      const x = 30 + r() * (w - 60), y = 40 + r() * 290, rad = 20 + r() * 60;
      const rg = g.createRadialGradient(x, y, 0, x, y, rad); rg.addColorStop(0, 'rgba(120,150,120,.12)'); rg.addColorStop(1, 'rgba(120,150,120,0)');
      g.fillStyle = rg; g.fillRect(30, 40, w - 60, 290);
    }
    drawGables(g, w / 2, 290, 270, '#2f4a3c', 3);
    g.fillStyle = '#2f4a3c'; g.font = `600 22px ${SERIF}`; g.textAlign = 'center'; g.fillText('770', w / 2, 318);
    g.fillStyle = '#7a1f2b'; g.font = `700 42px ${SERIF}`; g.textAlign = 'left'; g.fillText('Elul 5786', 34, 392);
    g.textAlign = 'right'; g.font = `700 40px ${SERIF}`; g.fillText('אלול תשפ״ו', w - 34, 392);
    g.fillStyle = '#5a554b'; g.font = `500 19px ${SANS}`; g.textAlign = 'left'; g.fillText('August – September 2026', 34, 422);
    const heb = 'א ב ג ד ה ו ז ח ט י יא יב יג יד טו טז יז יח יט כ כא כב כג כד כה כו כז כח כט'.split(' ');
    const days = ['S', 'M', 'T', 'W', 'T', 'F', 'Sh'];
    const cw = (w - 60) / 7, top = 470, ch = 62;
    g.fillStyle = '#7d766a'; g.font = `600 16px ${SANS}`; g.textAlign = 'center';
    days.forEach((d, i) => g.fillText(d, 30 + cw * i + cw / 2, top - 12));
    g.strokeStyle = 'rgba(0,0,0,.12)'; g.lineWidth = 1;
    for (let i = 0; i < 35; i++) {
      const cx = 30 + (i % 7) * cw, cy = top + Math.floor(i / 7) * ch;
      g.strokeRect(cx, cy, cw, ch);
      const d = i - 5;
      if (d >= 0 && d < 29) {
        g.fillStyle = (i % 7 === 6) ? '#7a1f2b' : '#2a2620'; g.font = `600 26px ${SERIF}`; g.fillText(heb[d], cx + cw / 2, cy + 38);
        const greg = d < 18 ? 14 + d : d - 17;
        g.fillStyle = '#8a8478'; g.font = `500 12px ${SANS}`; g.fillText(String(greg), cx + cw - 12, cy + 16);
      }
    }
    const c1x = 30 + 5 * cw + cw / 2, c1y = top + 30;
    g.strokeStyle = '#b3242d'; g.lineWidth = 3; g.beginPath(); g.ellipse(c1x, c1y, 30, 24, -0.1, 0, TAU); g.stroke();
    g.fillStyle = '#b3242d'; g.font = `700 34px ${HAND}`; g.save(); g.translate(c1x - 14, c1y - 34); g.rotate(-0.15); g.fillText('90!', 0, 0); g.restore();
  }, { scale: 2 });
}

function makeMap(stops) {
  const c = document.createElement('canvas'); c.width = 1600; c.height = 1040;
  const g = c.getContext('2d');
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = ANISO;
  const L0 = -125, L1 = 55, T = 72, BT = -72;
  const P = (lon, lat) => [(lon - L0) / (L1 - L0) * c.width, (T - lat) / (T - BT) * c.height];
  const land = [
    [[-168, 65], [-140, 70], [-120, 70], [-95, 72], [-80, 73], [-62, 66], [-55, 52], [-66, 45], [-70, 42], [-76, 38], [-81, 31], [-80, 25], [-82, 28], [-84, 30], [-90, 29], [-97, 27], [-97, 22], [-92, 18], [-88, 21], [-87, 15], [-83, 10], [-79, 8], [-82, 8], [-86, 12], [-92, 14], [-96, 16], [-105, 20], [-110, 24], [-112, 30], [-117, 32], [-121, 36], [-124, 42], [-124, 48], [-130, 55], [-140, 60], [-152, 59], [-162, 60]],
    [[-79, 8], [-72, 12], [-62, 10], [-52, 5], [-50, 0], [-44, -2], [-35, -5], [-35, -9], [-39, -15], [-40, -21], [-44, -23], [-48, -26], [-53, -33], [-58, -35], [-57, -38], [-62, -39], [-65, -42], [-66, -47], [-68, -51], [-69, -55], [-72, -53], [-74, -48], [-74, -42], [-73, -37], [-71, -30], [-70, -20], [-75, -15], [-80, -6], [-81, -3], [-80, 1], [-77, 4], [-78, 7]],
    [[-10, 36], [-9, 43], [-2, 44], [-5, 48], [-1, 49], [4, 52], [8, 54], [9, 57], [11, 59], [5, 59], [5, 62], [14, 67], [20, 70], [28, 71], [40, 68], [55, 68], [55, 45], [40, 45], [30, 46], [28, 41], [26, 38], [22, 37], [20, 40], [16, 38], [12, 44], [8, 44], [3, 43], [0, 38], [-5, 36]],
    [[-5, 50], [1, 51], [2, 53], [-1, 55], [-2, 58], [-5, 58], [-6, 56], [-5, 54], [-3, 53]],
    [[-17, 15], [-17, 21], [-13, 28], [-9, 32], [-5, 36], [10, 37], [11, 33], [20, 31], [32, 31], [35, 28], [43, 12], [51, 12], [48, 5], [40, -3], [40, -11], [35, -20], [33, -26], [28, -33], [20, -35], [18, -32], [12, -18], [13, -10], [9, -2], [9, 4], [4, 6], [-4, 5], [-8, 4], [-13, 8]],
    [[-50, 60], [-44, 60], [-40, 65], [-22, 70], [-20, 77], [-35, 83], [-60, 82], [-70, 78], [-55, 69]],
    [[-130, -72], [-75, -72], [-62, -65], [-57, -63.4], [-59, -66], [-63, -70], [-40, -75], [0, -70], [60, -68], [60, -90], [-130, -90]],
  ];
  const at = Object.fromEntries(stops.map(s => [s.id, s]));
  const labelPos = { dokshitz: [16, -14, 'left'], cincinnati: [-16, 10, 'right'], worcester: [14, -16, 'left'], brooklyn: [14, 28, 'left'], rio: [16, 8, 'left'], saopaulo: [-16, 26, 'right'], suriname: [16, 0, 'left'], antarctica: [16, 6, 'left'] };
  const route = [['dokshitz', 'cincinnati'], ['cincinnati', 'worcester'], ['worcester', 'brooklyn'], ['brooklyn', 'rio'], ['rio', 'saopaulo']];
  const trips = [['saopaulo', 'suriname'], ['saopaulo', 'antarctica']];
  function arc(a, b, bulge, active, dashed) {
    const [x1, y1] = P(at[a].lon, at[a].lat), [x2, y2] = P(at[b].lon, at[b].lat);
    const mx = (x1 + x2) / 2, my = (y1 + y2) / 2, dx = x2 - x1, dy = y2 - y1, len = Math.hypot(dx, dy);
    const nx = -dy / len, ny = dx / len, k = Math.min(140, len * bulge);
    g.strokeStyle = active ? '#7a1f2b' : 'rgba(75,66,50,.45)'; g.lineWidth = active ? 4 : 2.5;
    g.setLineDash(dashed ? [10, 9] : [16, 7]);
    g.beginPath(); g.moveTo(x1, y1); g.quadraticCurveTo(mx + nx * k, my + ny * k, x2, y2); g.stroke(); g.setLineDash([]);
  }
  function draw(active) {
    const on = id => !active || active.includes(id);
    const r = rng(3);
    const sea = g.createLinearGradient(0, 0, c.width, c.height); sea.addColorStop(0, '#ddd5bd'); sea.addColorStop(1, '#cfc6aa');
    g.fillStyle = sea; g.fillRect(0, 0, c.width, c.height);
    for (let i = 0; i < 30000; i++) { g.fillStyle = `rgba(90,70,40,${r() * 0.05})`; g.fillRect(r() * c.width, r() * c.height, 2, 2); }
    g.strokeStyle = 'rgba(120,105,75,.35)'; g.lineWidth = 1.2;
    for (let lon = -120; lon <= 50; lon += 15) { const [x] = P(lon, 0); g.beginPath(); g.moveTo(x, 0); g.lineTo(x, c.height); g.stroke(); }
    for (let lat = -60; lat <= 60; lat += 15) { const [, y] = P(0, lat); g.beginPath(); g.moveTo(0, y); g.lineTo(c.width, y); g.stroke(); }
    const [, eq] = P(0, 0); g.strokeStyle = 'rgba(122,31,43,.35)'; g.setLineDash([4, 6]); g.beginPath(); g.moveTo(0, eq); g.lineTo(c.width, eq); g.stroke(); g.setLineDash([]);
    for (const poly of land) {
      g.beginPath(); poly.forEach(([lo, la], i) => { const [x, y] = P(lo, la); i ? g.lineTo(x, y) : g.moveTo(x, y); }); g.closePath();
      g.fillStyle = '#c4b38a'; g.fill(); g.strokeStyle = '#7f6c48'; g.lineWidth = 2; g.stroke();
      g.save(); g.clip(); g.strokeStyle = 'rgba(110,90,55,.18)'; g.lineWidth = 1;
      for (let x = -c.height; x < c.width; x += 9) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x + c.height, c.height); g.stroke(); }
      g.restore();
    }
    route.forEach(([a, b]) => arc(a, b, 0.18, on(a) && on(b), false));
    trips.forEach(([a, b]) => arc(a, b, 0.25, on(a) && on(b), true));
    for (const s of stops) {
      const [x, y] = P(s.lon, s.lat), lit = on(s.id);
      if (lit && active) { g.strokeStyle = 'rgba(122,31,43,.5)'; g.lineWidth = 3; g.beginPath(); g.arc(x, y, 22, 0, TAU); g.stroke(); }
      g.fillStyle = lit ? '#b8892f' : '#9c917b'; g.strokeStyle = '#3d3020'; g.lineWidth = 2.5;
      g.beginPath(); g.arc(x, y, lit ? 11 : 8, 0, TAU); g.fill(); g.stroke();
      const [ox, oy, al] = labelPos[s.id] || [14, 0, 'left'];
      g.textAlign = al; g.fillStyle = lit ? '#2b2014' : 'rgba(43,32,20,.55)'; g.font = `${lit ? 700 : 500} 30px ${SERIF}`;
      g.fillText(s.name.replace(' · 770', ''), x + ox, y + oy);
    }
    g.fillStyle = 'rgba(243,236,218,.92)'; g.fillRect(60, 60, 520, 120); g.strokeStyle = '#5b4a30'; g.lineWidth = 2; g.strokeRect(68, 68, 504, 104);
    g.fillStyle = '#2b2014'; g.textAlign = 'left'; g.font = `italic 600 42px ${SERIF}`; g.fillText('From Dokshitz to São Paulo', 92, 124);
    g.font = `500 22px ${SANS}`; g.fillStyle = '#5b4a30'; g.fillText('1936 – 1984 · a family route', 94, 158);
    const cx = 150, cy = 880; g.strokeStyle = '#4b3c26'; g.fillStyle = '#4b3c26'; g.lineWidth = 2;
    g.beginPath(); g.arc(cx, cy, 70, 0, TAU); g.stroke(); g.beginPath(); g.arc(cx, cy, 56, 0, TAU); g.stroke();
    for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2; g.beginPath(); g.moveTo(cx + Math.cos(a) * 90, cy + Math.sin(a) * 90); g.lineTo(cx + Math.cos(a + 0.5) * 18, cy + Math.sin(a + 0.5) * 18); g.lineTo(cx + Math.cos(a - 0.5) * 18, cy + Math.sin(a - 0.5) * 18); g.closePath(); g.fill(); }
    g.font = `700 26px ${SERIF}`; g.textAlign = 'center'; g.fillText('N', cx, cy - 98);
    tex.needsUpdate = true;
  }
  draw(null);
  return { tex, draw };
}

function newsTex(seed) {
  return ctex(400, 520, (g, w, h) => {
    const r = rng(seed);
    g.fillStyle = '#ebe5d4'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 4000; i++) { g.fillStyle = `rgba(110,90,60,${r() * 0.06})`; g.fillRect(r() * w, r() * h, 2, 2); }
    g.fillStyle = '#1e1e1e'; g.fillRect(20, 18, w - 40, 3); g.fillRect(20, 58, w - 40, 1.5);
    g.font = `700 28px ${SERIF}`; g.textAlign = 'center'; g.fillText(['Rabino Alpern', 'Beit Chabad', 'Projeto Felicidade', 'Cidadão Paulistano'][seed % 4], w / 2, 48);
    g.fillRect(20, 74, (w - 40) * (0.6 + r() * 0.35), 15); g.fillRect(20, 96, (w - 40) * (0.3 + r() * 0.4), 15);
    const cw = (w - 40 - 24) / 3;
    const pc = Math.floor(r() * 2), pw = cw * 2 + 12;
    g.fillStyle = '#8f8a7d'; g.fillRect(20 + pc * (cw + 12), 126, pw, 130);
    g.fillStyle = 'rgba(40,40,40,.55)';
    for (let col = 0; col < 3; col++) for (let y = 126; y < h - 18; y += 9) {
      const x0 = 20 + col * (cw + 12);
      if (y < 264 && x0 >= 20 + pc * (cw + 12) && x0 < 20 + pc * (cw + 12) + pw) continue;
      g.fillRect(x0, y, cw * (0.78 + r() * 0.22), 3.5);
    }
  }, { scale: 1.5 });
}

function envelopeTex() {
  return ctex(512, 256, (g, w, h) => {
    const r = rng(9);
    g.fillStyle = '#f2eee3'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 3000; i++) { g.fillStyle = `rgba(120,100,70,${r() * 0.05})`; g.fillRect(r() * w, r() * h, 2, 2); }
    const stripe = (x, y, horiz) => {
      for (let i = 0, k = 0; i < (horiz ? w : h); i += 18, k++) {
        g.fillStyle = k % 2 ? '#1f4e8c' : '#c0392b';
        g.beginPath();
        if (horiz) { g.moveTo(i, y); g.lineTo(i + 10, y); g.lineTo(i + 18, y + 12); g.lineTo(i + 8, y + 12); }
        else { g.moveTo(x, i); g.lineTo(x, i + 10); g.lineTo(x + 12, i + 18); g.lineTo(x + 12, i + 8); }
        g.fill();
      }
    };
    stripe(0, 0, true); stripe(0, h - 12, true); stripe(0, 0, false); stripe(w - 12, 0, false);
    g.fillStyle = '#ffffff'; g.fillRect(400, 26, 82, 98);
    g.fillStyle = '#2f7a3e'; g.fillRect(407, 33, 68, 84);
    g.fillStyle = '#e8c22e'; g.beginPath(); g.moveTo(441, 46); g.lineTo(468, 75); g.lineTo(441, 104); g.lineTo(414, 75); g.closePath(); g.fill();
    g.fillStyle = '#20335c'; g.beginPath(); g.arc(441, 75, 14, 0, TAU); g.fill();
    g.fillStyle = '#ffffff'; g.font = `700 11px ${SANS}`; g.textAlign = 'center'; g.fillText('BRASIL', 441, 113);
    g.strokeStyle = 'rgba(40,40,50,.7)'; g.lineWidth = 2; g.beginPath(); g.arc(392, 92, 38, 0, TAU); g.stroke(); g.beginPath(); g.arc(392, 92, 28, 0, TAU); g.stroke();
    g.fillStyle = 'rgba(40,40,50,.75)'; g.font = `600 11px ${SANS}`; g.fillText('RIO DE JANEIRO', 392, 90); g.fillText('1961', 392, 104);
    for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(436, 140 + i * 8); g.bezierCurveTo(456, 134 + i * 8, 476, 146 + i * 8, 496, 140 + i * 8); g.stroke(); }
    g.fillStyle = '#1f4e8c'; g.fillRect(30, 26, 120, 34); g.fillStyle = '#fff'; g.font = `700 14px ${SANS}`; g.textAlign = 'left'; g.fillText('VIA AÉREA', 44, 42); g.font = `600 11px ${SANS}`; g.fillText('PAR AVION', 44, 55);
    g.fillStyle = '#1c2a4a'; g.font = `600 31px ${HAND}`;
    ['The Lubavitcher Rebbe', '770 Eastern Parkway', 'Brooklyn 13, N.Y.', 'U.S.A.'].forEach((l, i) => g.fillText(l, 150 + i * 6, 132 + i * 29));
  }, { scale: 2 });
}

function plateTex() {
  return ctex(512, 380, (g, w, h) => {
    const r = rng(14);
    const gr = g.createLinearGradient(0, 0, w, h); gr.addColorStop(0, '#c99c4a'); gr.addColorStop(0.5, '#a97b33'); gr.addColorStop(1, '#c69a4b');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 900; i++) { g.strokeStyle = `rgba(${r() < .5 ? '255,240,200' : '60,40,10'},${r() * 0.12})`; g.lineWidth = 1; const y = r() * h; g.beginPath(); g.moveTo(0, y); g.lineTo(w, y + (r() - .5) * 4); g.stroke(); }
    g.strokeStyle = 'rgba(60,40,12,.65)'; g.lineWidth = 3; g.strokeRect(18, 18, w - 36, h - 36);
    g.fillStyle = 'rgba(52,34,10,.82)'; g.textAlign = 'center';
    g.font = `700 110px ${SERIF}`; g.fillText('תניא', w / 2, 170);
    g.font = `600 30px ${SERIF}`; g.fillText('Brazilian Base of Antarctica', w / 2, 240);
    g.font = `500 26px ${SERIF}`; g.fillText('5744 · 1984', w / 2, 290);
  }, { scale: 2 });
}

function dialTex() {
  return ctex(256, 256, (g, w) => {
    g.fillStyle = '#efe6d1'; g.beginPath(); g.arc(128, 128, 126, 0, TAU); g.fill();
    g.fillStyle = '#d8cbb0'; g.beginPath(); g.arc(128, 128, 54, 0, TAU); g.fill();
    g.fillStyle = '#3a3530'; g.font = `600 22px ${SANS}`; g.textAlign = 'center';
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI * 0.35 - i * 0.48;
      const x = 128 + Math.cos(a) * 92, y = 128 + Math.sin(a) * 92;
      g.fillStyle = '#2b2622'; g.beginPath(); g.arc(x, y, 18, 0, TAU); g.fill();
      g.fillStyle = '#efe6d1'; g.fillText(String((i + 1) % 10), x, y + 8);
    }
    g.fillStyle = '#5a4c3a'; g.font = `600 16px ${SANS}`; g.fillText('SP · 1984', 128, 134);
  }, { scale: 2 });
}

function keyboardTex() {
  return ctex(512, 192, (g, w, h) => {
    g.fillStyle = '#c9cbcd'; g.fillRect(0, 0, w, h);
    const rows = [14, 14, 13, 12, 12], kh = 30;
    rows.forEach((n, ri) => {
      const kw = (w - 20) / 14.6;
      for (let i = 0; i < n; i++) {
        const extra = (ri > 0 && i === 0) ? kw * 0.3 * ri : 0;
        const x = 10 + i * kw + (i ? kw * 0.3 * ri * (ri > 0 ? 1 : 0) : 0);
        g.fillStyle = '#f7f7f6'; roundRect(g, x + 2, 10 + ri * (kh + 5), kw - 4 + extra, kh, 4); g.fill();
      }
    });
    g.fillStyle = '#f7f7f6'; roundRect(g, 150, 10 + 5 * 35, 200, kh - 8, 4); g.fill();
  }, { scale: 2 });
}

function spineTex() {
  return ctex(64, 256, (g, w, h) => {
    const r = rng(5);
    g.fillStyle = '#b7b7b7'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 600; i++) { g.fillStyle = `rgba(0,0,0,${r() * 0.08})`; g.fillRect(r() * w, r() * h, 2, 2); }
    g.fillStyle = '#ffffff';
    g.fillRect(0, 20, w, 4); g.fillRect(0, 28, w, 2); g.fillRect(0, h - 26, w, 4); g.fillRect(0, h - 32, w, 2);
    g.fillRect(10, 60, w - 20, 54);
    g.fillStyle = '#b7b7b7'; for (let i = 0; i < 4; i++) g.fillRect(16, 70 + i * 11, w - 32, 4);
  });
}

function spineSetTex(color, title, band, light) {
  return ctex(64, 256, (g, w, h) => {
    const r = rng(title.length * 13);
    g.fillStyle = color; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 700; i++) { g.fillStyle = `rgba(${light ? '0,0,0' : '255,255,255'},${r() * 0.05})`; g.fillRect(r() * w, r() * h, 1.5, 1.5); }
    g.fillStyle = band;
    for (const y of [14, 20, h - 24, h - 18]) g.fillRect(0, y, w, 2.5);
    g.fillRect(8, 40, w - 16, 1.5); g.fillRect(8, 104, w - 16, 1.5);
    g.save(); g.translate(w / 2, 72); g.rotate(-Math.PI / 2);
    g.font = `700 ${title.length > 8 ? 13 : 17}px ${SERIF}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(title, 0, 0);
    g.restore();
    g.beginPath(); g.arc(w / 2, 150, 5, 0, TAU); g.fill();
  }, { scale: 4 });
}

function binderTex(title, sub, color) {
  return ctex(140, 512, (g, w, h) => {
    g.fillStyle = color; g.fillRect(0, 0, w, h);
    g.fillStyle = 'rgba(255,255,255,.05)'; for (let i = 0; i < h; i += 3) g.fillRect(0, i, w, 1);
    g.fillStyle = '#f3eee2'; g.fillRect(18, 70, w - 36, 250);
    g.strokeStyle = 'rgba(0,0,0,.25)'; g.strokeRect(18, 70, w - 36, 250);
    g.save(); g.translate(w / 2, 195); g.rotate(-Math.PI / 2);
    g.fillStyle = '#23271f'; g.textAlign = 'center'; g.font = `600 30px ${HAND}`; g.fillText(title, 0, -6);
    g.font = `500 17px ${SANS}`; g.fillStyle = '#5a554b'; g.fillText(sub, 0, 22);
    g.restore();
    g.fillStyle = 'rgba(0,0,0,.4)'; g.beginPath(); g.arc(w / 2, 420, 20, 0, TAU); g.fill();
    g.fillStyle = 'rgba(255,255,255,.12)'; g.beginPath(); g.arc(w / 2, 418, 16, 0, TAU); g.fill();
  }, { scale: 2 });
}

function boxLabelTex(title, years) {
  return ctex(200, 512, (g, w, h) => {
    g.fillStyle = '#25402f'; g.fillRect(0, 0, w, h);
    g.fillStyle = 'rgba(255,255,255,.04)'; for (let i = 0; i < h; i += 3) g.fillRect(0, i, w, 1);
    g.fillStyle = '#efe8d8'; g.fillRect(26, 110, w - 52, 210);
    g.fillStyle = '#25402f'; g.textAlign = 'center';
    g.font = `700 34px ${SERIF}`; g.fillText(title.split(' ')[0], w / 2, 180); g.fillText(title.split(' ')[1] || '', w / 2, 218);
    g.font = `500 22px ${SANS}`; g.fillText(years, w / 2, 280);
    g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.arc(w / 2, 420, 22, 0, TAU); g.fill();
  }, { scale: 2 });
}

function lidTex() {
  return ctex(512, 340, (g, w, h) => {
    const r = rng(77);
    g.fillStyle = '#2d8a96'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 4000; i++) { g.fillStyle = `rgba(255,255,255,${r() * 0.05})`; g.fillRect(r() * w, r() * h, 2, 2); }
    g.fillStyle = '#f2c64b'; g.beginPath(); g.arc(80, 80, 40, 0, TAU); g.fill();
    g.strokeStyle = '#f2c64b'; g.lineWidth = 6;
    for (let i = 0; i < 10; i++) { const a = i * TAU / 10; g.beginPath(); g.moveTo(80 + Math.cos(a) * 52, 80 + Math.sin(a) * 52); g.lineTo(80 + Math.cos(a) * 70, 80 + Math.sin(a) * 70); g.stroke(); }
    const flower = (x, y, c) => { g.fillStyle = c; for (let i = 0; i < 5; i++) { const a = i * TAU / 5; g.beginPath(); g.arc(x + Math.cos(a) * 13, y + Math.sin(a) * 13, 10, 0, TAU); g.fill(); } g.fillStyle = '#f7e08a'; g.beginPath(); g.arc(x, y, 7, 0, TAU); g.fill(); };
    [[420, 70, '#e86f6f'], [460, 270, '#f29e4c'], [70, 270, '#e86f6f'], [300, 290, '#f7f1e3'], [380, 160, '#f29e4c']].forEach(f => flower(...f));
    const heart = (x, y, s, c) => { g.fillStyle = c; g.beginPath(); g.moveTo(x, y + s * 0.3); g.bezierCurveTo(x, y, x - s * 0.5, y, x - s * 0.5, y + s * 0.3); g.bezierCurveTo(x - s * 0.5, y + s * 0.6, x, y + s * 0.8, x, y + s); g.bezierCurveTo(x, y + s * 0.8, x + s * 0.5, y + s * 0.6, x + s * 0.5, y + s * 0.3); g.bezierCurveTo(x + s * 0.5, y, x, y, x, y + s * 0.3); g.fill(); };
    heart(190, 236, 46, '#e5484d');
    g.fillStyle = 'rgba(0,0,0,.25)'; g.font = `700 78px ${HAND}`; g.textAlign = 'center'; g.fillText('Felicidade', w / 2 + 3, 178);
    g.fillStyle = '#fffaf0'; g.fillText('Felicidade', w / 2, 175);
    g.font = `700 40px ${HAND}`; g.fillText('e Lev', 262, 272);
  }, { scale: 2 });
}

function bookCoverTex(bg, title, fg, seed) {
  return ctex(300, 400, (g, w, h) => {
    const r = rng(seed);
    g.fillStyle = bg; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 3000; i++) { g.fillStyle = `rgba(0,0,0,${r() * 0.06})`; g.fillRect(r() * w, r() * h, 2, 2); }
    g.fillStyle = fg; g.textAlign = 'center'; g.font = `600 36px ${SERIF}`;
    wrapText(g, title, w / 2, 150, w - 60, 44);
  }, { scale: 2 });
}

function brickTex(kind) {
  return ctex(512, 256, (g, w, h) => {
    const r = rng(kind.length * 7 + 3);
    g.fillStyle = '#d4c9ba'; g.fillRect(0, 0, w, h);
    const bh = 8, bw = 22;
    for (let y = 0, row = 0; y < h; y += bh, row++) for (let x = (row % 2) ? -bw / 2 : 0; x < w; x += bw) {
      const l = 0.82 + r() * 0.3; g.fillStyle = `rgb(${Math.round(150 * l)},${Math.round(64 * l)},${Math.round(46 * l)})`; g.fillRect(x + 1, y + 1, bw - 2, bh - 2);
    }
    const win = (x, y, ww, hh) => {
      g.fillStyle = '#f2eee6'; g.fillRect(x - 3, y - 3, ww + 6, hh + 6);
      g.fillStyle = '#2b3740'; g.fillRect(x, y, ww, hh);
      g.fillStyle = '#f2eee6'; g.fillRect(x + ww / 2 - 1, y, 2, hh); g.fillRect(x, y + hh / 2 - 1, ww, 2);
    };
    if (kind === 'front') {
      for (let b = 0; b < 3; b++) for (let f = 0; f < 3; f++) {
        if (b === 1 && f === 2) continue;
        const bx = 24 + b * 165; win(bx + 18, 20 + f * 78, 38, 50); win(bx + 88, 20 + f * 78, 38, 50);
      }
      g.fillStyle = '#f2eee6'; g.fillRect(210, 168, 92, 88); g.fillStyle = '#4a2e1e'; g.fillRect(222, 180, 68, 76);
      g.fillStyle = '#f2eee6'; g.fillRect(0, h - 6, w, 6);
    } else if (kind === 'side') {
      for (let b = 0; b < 4; b++) for (let f = 0; f < 3; f++) win(40 + b * 120, 20 + f * 78, 38, 50);
      g.fillStyle = '#f2eee6'; g.fillRect(0, h - 6, w, 6);
    } else {
      win(w / 2 - 26, h * 0.58, 52, 60);
    }
  });
}

function leafTex() {
  return ctex(256, 256, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, w, h); gr.addColorStop(0, '#6a9a4a'); gr.addColorStop(1, '#2d5a2a');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.strokeStyle = 'rgba(210,235,160,.5)'; g.lineWidth = 4; g.beginPath(); g.moveTo(w / 2, h); g.lineTo(w / 2, 0); g.stroke();
    g.lineWidth = 2;
    for (let i = 1; i < 8; i++) {
      const y = h - i * h / 8;
      g.beginPath(); g.moveTo(w / 2, y + 10); g.quadraticCurveTo(w * 0.25, y, 0, y - 30);
      g.moveTo(w / 2, y + 10); g.quadraticCurveTo(w * 0.75, y, w, y - 30); g.stroke();
    }
  });
}

function pushkaTex() {
  return ctex(256, 320, (g, w, h) => {
    g.fillStyle = '#2b5196'; g.fillRect(0, 0, w, h);
    g.fillStyle = 'rgba(255,255,255,.06)'; for (let i = 0; i < h; i += 4) g.fillRect(0, i, w, 1);
    g.fillStyle = '#ffffff'; g.textAlign = 'center'; g.font = `700 70px ${SERIF}`; g.fillText('צדקה', w / 2, 150);
    g.font = `500 26px ${SANS}`; g.fillText('Tzedakah', w / 2, 200);
    g.strokeStyle = '#fff'; g.lineWidth = 3; g.strokeRect(16, 16, w - 32, h - 32);
  }, { scale: 2 });
}

function plaqueTex(text) {
  return ctex(512, 96, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#d3aa58'); gr.addColorStop(1, '#a37a30');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.fillStyle = '#3d2a0c'; g.font = `600 36px ${SERIF}`; g.textAlign = 'center'; g.fillText(text, w / 2, 60);
  }, { scale: 2 });
}

// ---------- shaders ----------

const FinishShader = {
  uniforms: { tDiffuse: { value: null }, time: { value: 0 }, amount: { value: 1 } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: `
    uniform sampler2D tDiffuse; uniform float time; uniform float amount; varying vec2 vUv;
    float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
    void main(){
      vec4 c = texture2D(tDiffuse, vUv);
      vec2 d = vUv - 0.5; d.x *= 1.15;
      float v = smoothstep(0.92, 0.2, length(d));
      c.rgb *= mix(0.74, 1.0, mix(1.0, v, amount));
      float n = h(gl_FragCoord.xy + fract(time) * 97.0) - 0.5;
      c.rgb += n * 0.022 * amount;
      gl_FragColor = c;
    }`,
};

function beamMaterial(color, intensity) {
  return new THREE.ShaderMaterial({
    uniforms: { color: { value: new THREE.Color(color) }, intensity: { value: intensity }, time: { value: 0 } },
    vertexShader: `
      attribute float t; varying float vT; varying vec3 vN; varying vec3 vV; varying vec3 vW;
      void main(){ vT = t; vN = normalize(normalMatrix * normal); vec4 mv = modelViewMatrix * vec4(position, 1.0); vV = normalize(-mv.xyz); vW = position; gl_Position = projectionMatrix * mv; }`,
    fragmentShader: `
      uniform vec3 color; uniform float intensity; uniform float time; varying float vT; varying vec3 vN; varying vec3 vV; varying vec3 vW;
      void main(){
        float f = pow(abs(dot(normalize(vN), normalize(vV))), 1.6);
        float fade = (1.0 - vT) * smoothstep(0.0, 0.12, vT);
        float flick = 0.85 + 0.15 * sin(vW.x * 9.0 + vW.y * 5.0 + time * 0.4);
        float a = intensity * f * fade * flick;
        gl_FragColor = vec4(color * a, a);
      }`,
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
  });
}

// ---------- the study ----------

export async function createStudy(canvas, opt = {}) {
  const { onProgress = () => {}, photos = {}, labels = {}, loop = [], stops = [], reduced = false, photoBase = 'assets/photos/', files = {}, canMove = () => true, arrowsFree = () => true } = opt;
  const DEBUG = /[?&]debug/.test(location.search);
  const step = (f, label) => new Promise(res => { if (DEBUG) (window.__loadLog ||= []).push([label, Math.round(performance.now())]); onProgress(f, label); setTimeout(res, 16); });

  RectAreaLightUniformsLib.init();
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  let DPR = Math.min(window.devicePixelRatio || 1, PHONE ? 1.5 : 1.6);
  // if the device takes the 3D context away (phones under memory pressure), start again cleanly
  let lost = false;
  canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); lost = true; });
  canvas.addEventListener('webglcontextrestored', () => location.reload());
  renderer.setPixelRatio(DPR);
  renderer.setSize(innerWidth, innerHeight, false);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.02;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.shadowMap.autoUpdate = false;
  ANISO = Math.min(8, renderer.capabilities.getMaxAnisotropy());

  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#1d221e');
  const camera = new THREE.PerspectiveCamera(40, innerWidth / innerHeight, 0.03, 80);
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.3;

  const WZ = -1.6, RW = 3.2, RH = 3.0, DESK = 0.76;
  const WIN = { x0: -1.45, x1: 0.15, y0: 0.98, y1: 2.5 };
  const room = new THREE.Group(); scene.add(room);
  const proxies = [], views = {}, hl = {}, animators = [], noAO = [];

  await step(0.18, 'Mixing the paint');
  const T = {
    walnut: woodTex('#5e3c25', '#24130a', 11),
    walnut2: woodTex('#553420', '#1e0f06', 12, { w: 512, h: 512 }),
    floor: woodTex('#8e6440', '#3b220f', 13, { planks: 8, w: 1024, h: 1024, repeat: [2, 3] }),
    plaster: plasterTex(5),
    leather: leatherTex('#24392d', 6),
    paper: noiseTex('#eee6d3', 8, 0.04),
  };
  T.floor.center.set(0.5, 0.5); T.floor.rotation = Math.PI / 2;
  const M = {
    walnut: std('#ffffff', { map: T.walnut, bumpMap: T.walnut, bumpScale: 1.2, roughness: 0.46 }),
    walnut2: std('#e9dfd6', { map: T.walnut2, bumpMap: T.walnut2, bumpScale: 1.2, roughness: 0.5 }),
    walnutDark: std('#8b7c70', { map: T.walnut, roughness: 0.6 }),
    floor: std('#ffffff', { map: T.floor, bumpMap: T.floor, bumpScale: 1.5, roughness: 0.42 }),
    wall: std('#6d7f6d', { map: T.plaster, bumpMap: T.plaster, bumpScale: 2.5, roughness: 0.95 }),
    trim: std('#ebe4d5', { roughness: 0.5, bumpMap: T.paper, bumpScale: 0.5 }),
    ceiling: std('#ece6da', { roughness: 0.95, bumpMap: noiseTex('#888', 15, 0.05, 256, [10, 8]), bumpScale: 0.5 }),
    brass: std('#c09347', { metalness: 1, roughness: 0.3 }),
    oldBrass: std('#a77b3a', { metalness: 1, roughness: 0.45 }),
    silver: std('#d9dadb', { metalness: 0.9, roughness: 0.28 }),
    alu: std('#cfd1d3', { metalness: 0.85, roughness: 0.35 }),
    white: std('#f3f2ef', { roughness: 0.35 }),
    black: std('#151515', { roughness: 0.4 }),
    leather: std('#ffffff', { map: T.leather, bumpMap: T.leather, bumpScale: 1.5, roughness: 0.62 }),
    paper: std('#ffffff', { map: T.paper, roughness: 0.9 }),
    linen: std('#e6dcc7', { roughness: 0.95, side: THREE.DoubleSide, map: noiseTex('#ffffff', 9, 0.05, 256, [4, 4]) }),
    glass: new THREE.MeshPhysicalMaterial({ color: '#ffffff', transparent: true, opacity: 0.14, roughness: 0.04, metalness: 0, clearcoat: 1, depthWrite: false }),
  };

  // ---------- room shell ----------
  await step(0.28, 'Raising the walls');
  const wallPiece = (x0, x1, y0, y1) => put(B(x1 - x0, y1 - y0, 0.15), M.wall, room, (x0 + x1) / 2, (y0 + y1) / 2, WZ - 0.075);
  wallPiece(-RW, WIN.x0, 0, RH); wallPiece(WIN.x1, RW, 0, RH); wallPiece(WIN.x0, WIN.x1, 0, WIN.y0); wallPiece(WIN.x0, WIN.x1, WIN.y1, RH);
  // a closed room: four walls, floor and ceiling meet with no gaps
  const FZ = 3.6, DZ = FZ - WZ, MZ = (FZ + WZ) / 2;
  for (const sx of [-1, 1]) put(B(0.12, RH + 0.24, DZ + 0.24), M.wall, room, sx * (RW + 0.06), RH / 2, MZ);
  put(B(RW * 2 + 0.24, RH + 0.24, 0.12), M.wall, room, 0, RH / 2, FZ + 0.06);
  const floorGeo = new THREE.PlaneGeometry(RW * 2, DZ);
  { const uv = floorGeo.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setY(i, uv.getY(i) * DZ / 7.2); }
  const floor = put(floorGeo, M.floor, room, 0, 0, MZ); floor.rotation.x = -Math.PI / 2; floor.castShadow = false;
  put(B(RW * 2 + 0.3, 0.12, DZ + 0.3), M.ceiling, room, 0, RH + 0.06, MZ);
  const wallGroup = (x, z, ry) => { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; room.add(g); return g; };
  const leftW = wallGroup(-RW, MZ, Math.PI / 2), rightW = wallGroup(RW, MZ, -Math.PI / 2), frontW = wallGroup(0, FZ, Math.PI);
  function dressWall(g, len, skip = []) {
    const segs = []; let a = -len / 2;
    for (const [s0, s1] of skip) { if (s0 > a) segs.push([a, s0]); a = Math.max(a, s1); }
    if (a < len / 2) segs.push([a, len / 2]);
    for (const [s0, s1] of segs) {
      const L = s1 - s0, cx = (s0 + s1) / 2;
      put(B(L, 0.9, 0.03), M.walnut2, g, cx, 0.45, 0.015).castShadow = false;
      put(RB(L, 0.045, 0.055, 0.01), M.walnut, g, cx, 0.92, 0.028);
      put(RB(L, 0.11, 0.05, 0.008), M.walnut, g, cx, 0.055, 0.032);
      const n = Math.max(1, Math.round((L - 0.12) / 0.62)), pw = (L - 0.12) / n;
      for (let i = 0; i < n; i++) put(RB(pw - 0.12, 0.58, 0.016, 0.006), M.walnut2, g, s0 + 0.06 + pw * (i + 0.5), 0.47, 0.038);
    }
    put(RB(len, 0.08, 0.08, 0.01), M.trim, g, 0, RH - 0.04, 0.04);
  }
  dressWall(leftW, DZ); dressWall(rightW, DZ); dressWall(frontW, RW * 2, [[1.82, 2.78]]);
  const rug = put(new THREE.PlaneGeometry(3.1, 2.1), std('#ffffff', { map: rugTex(), roughness: 0.98, bumpMap: noiseTex('#888', 4, 0.2, 256, [6, 6]), bumpScale: 2 }), room, -0.1, 0.004, 0.05);
  rug.rotation.x = -Math.PI / 2; rug.castShadow = false;
  // wainscot, rail, baseboard and crown
  const wains = put(B(RW * 2, 0.9, 0.03), M.walnut2, room, 0, 0.45, WZ + 0.015); wains.castShadow = false;
  put(RB(RW * 2, 0.045, 0.055, 0.01), M.walnut, room, 0, 0.92, WZ + 0.028);
  for (let x = -RW + 0.34; x < RW - 0.2; x += 0.62) put(RB(0.5, 0.58, 0.016, 0.006), M.walnut2, room, x, 0.47, WZ + 0.038);
  put(RB(RW * 2, 0.11, 0.05, 0.008), M.walnut, room, 0, 0.055, WZ + 0.032);
  put(RB(RW * 2, 0.08, 0.08, 0.01), M.trim, room, 0, RH - 0.04, WZ + 0.04);

  // ---------- window ----------
  const wcx = (WIN.x0 + WIN.x1) / 2, ww = WIN.x1 - WIN.x0, wh = WIN.y1 - WIN.y0, wcy = (WIN.y0 + WIN.y1) / 2;
  put(RB(ww + 0.22, 0.09, 0.045, 0.008), M.trim, room, wcx, WIN.y1 + 0.045, WZ + 0.022);
  put(RB(0.09, wh + 0.01, 0.045, 0.008), M.trim, room, WIN.x0 - 0.045, wcy, WZ + 0.022);
  put(RB(0.09, wh + 0.01, 0.045, 0.008), M.trim, room, WIN.x1 + 0.045, wcy, WZ + 0.022);
  put(RB(ww + 0.3, 0.035, 0.26, 0.008), M.trim, room, wcx, WIN.y0 - 0.0175, WZ - 0.02);
  const sz = WZ - 0.1, mt = 0.05;
  put(B(ww, mt, mt), M.trim, room, wcx, WIN.y0 + mt / 2, sz); put(B(ww, mt, mt), M.trim, room, wcx, WIN.y1 - mt / 2, sz);
  put(B(mt, wh, mt), M.trim, room, WIN.x0 + mt / 2, wcy, sz); put(B(mt, wh, mt), M.trim, room, WIN.x1 - mt / 2, wcy, sz);
  put(B(0.045, wh, 0.05), M.trim, room, wcx, wcy, sz);
  put(B(ww, 0.04, 0.05), M.trim, room, wcx, 1.98, sz);
  for (const fx of [0.25, 0.75]) put(B(0.018, WIN.y1 - 1.98, 0.03), M.trim, room, WIN.x0 + ww * fx, (WIN.y1 + 1.98) / 2, sz);
  // handle
  put(CY(0.008, 0.008, 0.09, 12), M.brass, room, wcx + 0.05, 1.6, sz + 0.04);
  const glass = new THREE.Mesh(new THREE.PlaneGeometry(ww, wh), M.glass);
  glass.position.set(wcx, wcy, sz); room.add(glass); noAO.push(glass);
  const sky = new THREE.Mesh(new THREE.PlaneGeometry(16, 9), new THREE.MeshBasicMaterial({ map: skylineTex() }));
  sky.material.color.setScalar(1.18);
  sky.position.set(-1.5, 3.5, -8); room.add(sky);
  // curtains with folds
  const drape = (x, w) => {
    const geo = new THREE.PlaneGeometry(w, 1.95, 40, 1);
    const p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i) * 52) * 0.018 + Math.sin(p.getX(i) * 19) * 0.01);
    geo.computeVertexNormals();
    put(geo, M.linen, room, x, 1.86, WZ + 0.12);
  };
  drape(WIN.x0 - 0.17, 0.3); drape(WIN.x1 + 0.17, 0.3);
  const rod = put(CY(0.012, 0.012, ww + 0.8, 16), M.oldBrass, room, wcx, 2.86, WZ + 0.12); rod.rotation.z = Math.PI / 2;
  for (const sx of [-1, 1]) put(new THREE.SphereGeometry(0.025, 16, 12), M.oldBrass, room, wcx + sx * (ww / 2 + 0.41), 2.86, WZ + 0.12);

  // ---------- lights ----------
  scene.add(new THREE.HemisphereLight('#dfe7f5', '#6d4c30', 0.5));
  const sun = new THREE.DirectionalLight('#ffd6a0', 3.1);
  const sunTarget = new THREE.Vector3(0, DESK, -1.0);
  const sunDir = new THREE.Vector3(-0.475, 0.716, -0.511).normalize();
  sun.position.copy(sunTarget).addScaledVector(sunDir, 9);
  sun.target.position.copy(sunTarget);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  {
    const Rm = new THREE.Matrix4().lookAt(sun.position, sunTarget, new THREE.Vector3(0, 1, 0)).transpose();
    const lo = new THREE.Vector3(Infinity, Infinity, Infinity), hi = lo.clone().negate(), p = new THREE.Vector3();
    for (const x of [-RW - 0.25, RW + 0.25]) for (const y of [-0.15, RH + 0.25]) for (const z of [WZ - 0.6, FZ + 0.25]) { p.set(x, y, z).sub(sun.position).applyMatrix4(Rm); lo.min(p); hi.max(p); }
    Object.assign(sun.shadow.camera, { left: lo.x, right: hi.x, bottom: lo.y, top: hi.y, near: Math.max(0.1, -hi.z - 0.5), far: -lo.z + 0.5 });
  }
  sun.shadow.mapSize.set(PHONE ? 1536 : 2560, PHONE ? 1536 : 2560);
  sun.shadow.camera.updateProjectionMatrix();
  sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.02;
  scene.add(sun, sun.target);
  const winLight = new THREE.RectAreaLight('#ffeedd', 2.2, ww, wh);
  winLight.position.set(wcx, wcy, WZ - 0.02); winLight.lookAt(wcx, wcy - 0.3, 2); scene.add(winLight);
  const bounce = new THREE.PointLight('#ffcf98', 0.9, 5, 2); bounce.position.set(-0.4, 0.5, 0.2); scene.add(bounce);
  const fill = new THREE.PointLight('#c9d6ea', 0.6, 7, 2); fill.position.set(1.2, 2.2, 1.6); scene.add(fill);

  // sun shafts, one per pane so the mullions show
  const beamMat = beamMaterial('#ffdcaa', 0.055);
  const beamDir = sunDir.clone().negate();
  const panes = [[WIN.x0 + 0.03, wcx - 0.025, WIN.y0 + 0.05, 1.96], [wcx + 0.025, WIN.x1 - 0.03, WIN.y0 + 0.05, 1.96], [WIN.x0 + 0.03, wcx - 0.025, 2.0, WIN.y1 - 0.05], [wcx + 0.025, WIN.x1 - 0.03, 2.0, WIN.y1 - 0.05]];
  const beamGroup = new THREE.Group(); room.add(beamGroup);
  for (const [x0, x1, y0, y1] of panes) {
    const L = 3.2, q = [[x0, y0], [x1, y0], [x1, y1], [x0, y1]].map(([x, y]) => new THREE.Vector3(x, y, sz));
    const far = q.map(v => v.clone().addScaledVector(beamDir, L));
    const pos = [], tt = [];
    for (let i = 0; i < 4; i++) {
      const a = q[i], b = q[(i + 1) % 4], c = far[(i + 1) % 4], d = far[i];
      for (const [v, k] of [[a, 0], [b, 0], [c, 1], [a, 0], [c, 1], [d, 1]]) { pos.push(v.x, v.y, v.z); tt.push(k); }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute('t', new THREE.Float32BufferAttribute(tt, 1));
    geo.computeVertexNormals();
    const m = new THREE.Mesh(geo, beamMat); m.renderOrder = 5; beamGroup.add(m); noAO.push(m);
  }

  // ---------- helpers for interactive objects ----------
  const proxyMat = new THREE.MeshBasicMaterial({ visible: false });
  const _inv = new THREE.Matrix4(), _m4 = new THREE.Matrix4(), _bx = new THREE.Box3();
  function addObject(id, root, o = {}) {
    root.updateWorldMatrix(true, true);
    _inv.copy(root.matrixWorld).invert();
    const box = new THREE.Box3();
    root.traverse(m => {
      if (!m.isMesh || m.userData.proxy) return;
      if (m.isInstancedMesh) { if (!m.boundingBox) m.computeBoundingBox(); _bx.copy(m.boundingBox); }
      else { if (!m.geometry.boundingBox) m.geometry.computeBoundingBox(); _bx.copy(m.geometry.boundingBox); }
      box.union(_bx.applyMatrix4(_m4.multiplyMatrices(_inv, m.matrixWorld)));
    });
    const c = box.getCenter(new THREE.Vector3()), s = box.getSize(new THREE.Vector3());
    root.traverse(m => {
      if (!m.isMesh || m.userData.proxy) return;
      m.userData.pid = id;
      if (!m.material || Array.isArray(m.material) && !m.material.length) return;
      const mats = Array.isArray(m.material) ? m.material : [m.material];
      const own = mats.map(mt => {
        if (!mt.emissive) return mt;
        const cl = mt.clone(); cl.userData.base = cl.emissive.clone(); (hl[id] ||= []).push(cl); return cl;
      });
      m.material = Array.isArray(m.material) ? own : own[0];
    });
    if (!o.noProxy) {
      const pad = o.pad ?? 0.03;
      const proxy = new THREE.Mesh(B(s.x + pad, s.y + pad, s.z + pad), proxyMat);
      proxy.position.copy(c); proxy.userData.id = id; proxy.userData.proxy = true;
      proxy.castShadow = proxy.receiveShadow = false;
      root.add(proxy);
    }
    if (!o.noView && !views[id]) {
      views[id] = { root, local: c, fixed: o.center ? new THREE.Vector3(...o.center) : null, size: o.size ?? Math.max(s.x, s.y, s.z), dir: new THREE.Vector3(...(o.dir || [0, 0.55, 1])).normalize() };
    }
  }
  const toggles = {}, drawers = {};
  function onFocus(id, fn) { animators.push({ id, k: 0, fn }); }

  // ---------- desk ----------
  await step(0.38, 'Setting the desk');
  const desk = new THREE.Group(); room.add(desk);
  put(RB(2.24, 0.045, 0.86, 0.012, 3), M.walnut, desk, 0, DESK - 0.0225, -1.05);
  put(RB(2.2, 0.02, 0.82, 0.006), M.walnutDark, desk, 0, DESK - 0.054, -1.05);
  const DRAWER_NAMES = { 'drawer-l1': 'Personal', 'drawer-l2': 'Letters', 'drawer-l3': 'Files A–L', 'drawer-r1': 'Tanya 5744', 'drawer-r2': 'Post', 'drawer-r3': 'Files M–Z' };
  const felt = std('#ffffff', { map: noiseTex('#22372b', 44, 0.06, 256), roughness: 1 });
  for (const sx of [-1, 1]) {
    const px = sx * 0.83, side = sx < 0 ? 'l' : 'r';
    // carcass, open at the front so each drawer slides out of a real cavity
    for (const ex of [-1, 1]) put(RB(0.022, 0.64, 0.74, 0.006), M.walnut, desk, px + ex * 0.239, 0.39, -1.07);
    put(B(0.456, 0.64, 0.02), M.walnutDark, desk, px, 0.39, -1.43);
    put(RB(0.48, 0.07, 0.72, 0.006), M.walnutDark, desk, px, 0.035, -1.07);
    put(B(0.456, 0.02, 0.72), M.walnutDark, desk, px, 0.08, -1.07);
    for (const ry of [0.2825, 0.4875]) {
      put(B(0.456, 0.012, 0.7), M.walnutDark, desk, px, ry, -1.08);
      put(B(0.456, 0.02, 0.025), M.walnut, desk, px, ry, -0.7125);
    }
    for (let i = 0; i < 3; i++) {
      const dy = 0.18 + i * 0.205, id = `drawer-${side}${3 - i}`;
      const dg = new THREE.Group(); dg.position.set(px, dy, -0.692); desk.add(dg);
      const fr = new THREE.Group(); dg.add(fr);
      put(RB(0.44, 0.185, 0.022, 0.006), M.walnut2, fr, 0, 0, 0);
      const pull = put(CY(0.006, 0.006, 0.09, 16), M.oldBrass, fr, 0, 0.04, 0.02); pull.rotation.z = Math.PI / 2;
      for (const ex of [-0.045, 0.045]) { const post = put(CY(0.005, 0.005, 0.016, 10), M.oldBrass, fr, ex, 0.04, 0.014); post.rotation.x = Math.PI / 2; }
      put(B(0.078, 0.032, 0.003), M.oldBrass, fr, 0, -0.03, 0.0125);
      put(new THREE.PlaneGeometry(0.068, 0.024), std('#ffffff', { map: labelTex(DRAWER_NAMES[id]), roughness: 0.85 }), fr, 0, -0.03, 0.0142);
      const inner = new THREE.Group(); dg.add(inner);
      for (const ex of [-1, 1]) put(B(0.012, 0.13, 0.6), M.walnut2, inner, ex * 0.2, -0.02, -0.311);
      put(B(0.412, 0.13, 0.012), M.walnut2, inner, 0, -0.02, -0.605);
      put(B(0.412, 0.008, 0.6), M.walnut2, inner, 0, -0.081, -0.311);
      if (i > 0) put(new THREE.PlaneGeometry(0.388, 0.588), felt, inner, 0, -0.0765, -0.311).rotation.x = -Math.PI / 2;
      drawers[id] = { g: dg, inner, k: 0, open: false, px, dy, low: i === 0, name: DRAWER_NAMES[id] };
      addObject(id, fr, { noView: true, noProxy: true });
      toggles[id] = () => toggleDrawer(id);
    }
  }
  put(RB(1.12, 0.07, 0.022, 0.005), M.walnut2, desk, 0, 0.695, -0.692);
  put(B(1.16, 0.52, 0.02), M.walnut, desk, 0, 0.44, -1.4);
  put(RB(0.9, 0.006, 0.5, 0.003), M.leather, desk, -0.02, DESK + 0.003, -0.98);
  for (const sx of [-1, 1]) put(RB(0.025, 0.009, 0.5, 0.003), std('#1c2a22', { roughness: 0.5 }), desk, -0.02 + sx * 0.4625, DESK + 0.0045, -0.98);

  // banker's lamp
  const lamp = new THREE.Group(); lamp.position.set(-0.98, DESK, -1.33); lamp.rotation.y = 0.35; desk.add(lamp);
  put(CY(0.075, 0.085, 0.022, 40), M.oldBrass, lamp, 0, 0.011, 0);
  put(CY(0.009, 0.009, 0.3, 16), M.oldBrass, lamp, 0, 0.17, 0);
  put(new THREE.TorusGeometry(0.05, 0.005, 8, 32, Math.PI), M.oldBrass, lamp, 0, 0.31, 0);
  const shadeMat = std('#1d5a38', { roughness: 0.12, metalness: 0.1, side: THREE.DoubleSide, emissive: '#ffcf7a', emissiveIntensity: 0.06 });
  const shade = put(CY(0.068, 0.068, 0.27, 40, true, 0, Math.PI), shadeMat, lamp, 0, 0.34, 0); shade.rotation.z = Math.PI / 2;
  const shadeIn = put(CY(0.064, 0.064, 0.265, 40, true, 0, Math.PI), std('#fff6e6', { emissive: '#ffd9a0', emissiveIntensity: 0.6, side: THREE.BackSide }), lamp, 0, 0.34, 0); shadeIn.rotation.z = Math.PI / 2;
  for (const sx of [-1, 1]) { const cap = put(CY(0.07, 0.07, 0.006, 40, false, 0, Math.PI), M.oldBrass, lamp, sx * 0.137, 0.34, 0); cap.rotation.z = Math.PI / 2; }
  const lampLight = new THREE.PointLight('#ffc27a', 0.25, 1.4, 2); lampLight.position.set(0, 0.3, 0); lamp.add(lampLight);
  const lampSpot = new THREE.SpotLight('#ffc78a', 0, 1.9, 0.95, 0.75, 2);
  lampSpot.castShadow = false; lampSpot.shadow.mapSize.set(512, 512); lampSpot.shadow.bias = -0.0008; lampSpot.shadow.normalBias = 0.01;
  lampSpot.shadow.camera.near = 0.04; lampSpot.shadow.camera.far = 2.2;
  lampSpot.position.set(0, 0.3, 0); lampSpot.target.position.set(0.15, 0, 0.41); lamp.add(lampSpot, lampSpot.target);
  const bulb = put(new THREE.SphereGeometry(0.017, 20, 14), new THREE.MeshBasicMaterial({ color: '#fff1d6' }), lamp, 0, 0.312, 0); bulb.castShadow = bulb.receiveShadow = false;
  put(CY(0.0012, 0.0012, 0.07, 6), M.brass, lamp, 0.09, 0.26, 0.04);
  put(new THREE.SphereGeometry(0.0045, 12, 8), M.brass, lamp, 0.09, 0.224, 0.04);
  let lampOn = true, lampK = 1;
  addObject('lamp', lamp, { noView: true, pad: 0.02 });
  const shadeM = shade.material, shadeInM = shadeIn.material, bulbM = bulb.material;
  toggles.lamp = (force) => { lampOn = typeof force === 'boolean' ? force : !lampOn; sfx('click'); };
  function applyLamp(k) {
    lampSpot.intensity = 6 * k; lampLight.intensity = 0.3 * k;
    shadeInM.emissiveIntensity = 0.03 + 1.6 * k; shadeM.emissiveIntensity = 0.09 * k;
    bulbM.color.set('#fff1d6').multiplyScalar(0.25 + 2.4 * k);
  }

  // Gemara, glasses → "about"
  const study = new THREE.Group(); study.position.set(-0.03, DESK + 0.006, -0.95); study.rotation.y = 0; desk.add(study);
  put(RB(0.47, 0.012, 0.31, 0.004), std('#ffffff', { map: leatherTex('#3a2418', 33), roughness: 0.6 }), study, 0, 0.006, 0);
  const pageEdge = std('#ffffff', { map: pageEdgeTex(false), roughness: 0.9 }), tEdgeD = pageEdge;
  let pageR = null;
  for (const side of [0, 1]) {
    const mats = [pageEdge, pageEdge, std('#ffffff', { map: gemaraTex(side, 50 + side), roughness: 0.88 }), pageEdge, pageEdge, pageEdge];
    const pg = put(B(0.218, 0.022, 0.29), mats, study, side ? 0.111 : -0.111, 0.023, 0);
    pg.rotation.z = side ? -0.045 : 0.045;
    if (side) pageR = pg;
  }
  // reading glasses, folded, lying on the right-hand page; they are the page's children, so they follow its slope
  const glasses = new THREE.Group(); glasses.position.set(-0.02, 0.011 + 0.0021, 0.06); glasses.rotation.y = 0.45; pageR.add(glasses);
  const wire = std('#b08a45', { metalness: 1, roughness: 0.25 });
  for (const sx of [-1, 1]) {
    put(new THREE.TorusGeometry(0.023, 0.0019, 8, 40), wire, glasses, sx * 0.03, 0, 0).rotation.x = Math.PI / 2;
    const lens = new THREE.Mesh(new THREE.CircleGeometry(0.022, 32), M.glass); lens.rotation.x = -Math.PI / 2; lens.position.set(sx * 0.03, 0.0005, 0); glasses.add(lens); noAO.push(lens);
    put(B(0.007, 0.0032, 0.004), wire, glasses, sx * 0.054, 0.0004, -0.008); // hinge
    // the temples fold in across the frame, one resting on the other
    const temple = put(CY(0.0012, 0.0012, 0.1, 6), wire, glasses, sx * 0.004, 0.0033 + (sx > 0 ? 0.0024 : 0), sx > 0 ? -0.013 : -0.007);
    temple.rotation.set(0, sx * 0.05, Math.PI / 2);
  }
  put(new THREE.TorusGeometry(0.008, 0.0016, 6, 16, Math.PI), wire, glasses, 0, 0, -0.006).rotation.x = -Math.PI / 2; // bridge
  addObject('about', study, { dir: [0.05, 1.0, 0.7] });

  // Album 1 (open on the desk), with a leaf that turns when you come close
  const a1 = new THREE.Group(); a1.position.set(-0.79, DESK, -0.93); a1.rotation.y = 0; desk.add(a1);
  const burg = std('#ffffff', { map: clothTex('#6b1e2a', 61), bumpMap: clothTex('#888', 62), bumpScale: 1, roughness: 0.85 });
  for (const sx of [-1, 1]) put(RB(0.3, 0.012, 0.35, 0.004), burg, a1, sx * 0.152, 0.006, 0);
  put(RB(0.024, 0.012, 0.35, 0.004), burg, a1, 0, 0.006, 0);
  const blackEdge = std('#2a2421', { roughness: 0.9 });
  const PB = { base: photoBase };
  const pL = photoPageTex([{ file: 'speaking-in-brazil-1961.jpg', x: 260, y: 255, w: 370, h: 280, rot: -0.02, cap: 'Brasil, 1961' }], { ...PB, seed: 20 });
  const pR = photoPageTex([{ file: 'city-hall-5737.jpg', x: 250, y: 160, w: 280, h: 190, rot: 0.03, cap: 'Câmara Municipal, 1977' }, { file: 'inauguration-5739.jpg', x: 268, y: 425, w: 280, h: 190, rot: -0.025, cap: 'Beit Chabad, 1979' }], { ...PB, seed: 21 });
  const pR2 = photoPageTex([{ file: 'bar-mitzvah-suriname.jpg', x: 255, y: 165, w: 300, h: 170, rot: -0.02, cap: 'Suriname' }, { file: 'lchaim-curitiba.jpg', x: 262, y: 425, w: 290, h: 190, rot: 0.02, cap: 'Curitiba' }], { ...PB, seed: 22 });
  const pBack = photoPageTex([{ file: 'tanya-from-the-rebbe-5750.jpg', crop: [0.027, 0, 0.032, 0], x: 260, y: 260, w: 390, h: 275, rot: 0.015, cap: 'Yud Shevat 5750' }], { ...PB, seed: 23 });
  pBack.center.set(0.5, 0.5); pBack.rotation = Math.PI;
  put(B(0.285, 0.016, 0.33), [blackEdge, blackEdge, std('#ffffff', { map: pL, roughness: 0.8 }), blackEdge, blackEdge, blackEdge], a1, -0.145, 0.02, 0).rotation.z = 0.03;
  put(B(0.285, 0.014, 0.33), [blackEdge, blackEdge, std('#ffffff', { map: pR2, roughness: 0.8 }), blackEdge, blackEdge, blackEdge], a1, 0.145, 0.019, 0).rotation.z = -0.03;
  const leafPivot = new THREE.Group(); leafPivot.position.set(0, 0.029, 0); a1.add(leafPivot);
  const leafGeo = new THREE.PlaneGeometry(0.28, 0.325); leafGeo.translate(0.14, 0, 0);
  const leafFront = put(leafGeo, std('#ffffff', { map: pR, roughness: 0.8 }), leafPivot); leafFront.rotation.x = -Math.PI / 2;
  const leafBack = put(leafGeo.clone(), std('#ffffff', { map: pBack, roughness: 0.8 }), leafPivot); leafBack.rotation.x = Math.PI / 2; leafBack.position.y = -0.001;
  addObject('albums', a1, { dir: [0.12, 1.0, 0.62] });
  onFocus('albums', k => { leafPivot.rotation.z = k * Math.PI * 0.985; });

  // desk photo frame — Mrs. Yael Alpern
  const frame = new THREE.Group(); frame.position.set(-0.6, DESK, -1.3); frame.rotation.y = 0.3; desk.add(frame);
  const fBody = new THREE.Group(); fBody.position.y = 0.0; frame.add(fBody);
  const fTilt = new THREE.Group(); fTilt.rotation.x = -0.12; fBody.add(fTilt);
  put(RB(0.2, 0.26, 0.016, 0.005), M.silver, fTilt, 0, 0.13, 0);
  put(B(0.164, 0.224, 0.002), std('#f1ece0', { roughness: 0.9 }), fTilt, 0, 0.13, 0.008);
  const yaelPhoto = put(new THREE.PlaneGeometry(0.13, 0.17), std('#ffffff', { map: printTex('woman', 74), roughness: 0.35 }), fTilt, 0, 0.135, 0.0095);
  const strut = put(B(0.03, 0.2, 0.004), M.black, fTilt, 0, 0.1, -0.05); strut.rotation.x = 0.45;
  addObject('yael', frame, { dir: [0.3, 0.22, 0.95] });
  onFocus('yael', k => { fBody.rotation.y = -k * 0.3; });

  // brass carriage clock showing São Paulo time
  const clock = new THREE.Group(); clock.position.set(-0.3, DESK, -1.37); clock.rotation.y = 0; desk.add(clock);
  put(RB(0.1, 0.13, 0.065, 0.006), M.brass, clock, 0, 0.065, 0);
  put(RB(0.11, 0.012, 0.075, 0.004), M.oldBrass, clock, 0, 0.006, 0);
  put(new THREE.TorusGeometry(0.03, 0.004, 8, 24, Math.PI), M.brass, clock, 0, 0.13, 0);
  const clockCan = document.createElement('canvas'); clockCan.width = clockCan.height = 256;
  const clockTex = new THREE.CanvasTexture(clockCan); clockTex.colorSpace = THREE.SRGBColorSpace;
  put(new THREE.CircleGeometry(0.036, 40), std('#ffffff', { map: clockTex, roughness: 0.3 }), clock, 0, 0.072, 0.0331);
  function drawClock() {
    const g = clockCan.getContext('2d'), c = 128;
    let hh = 0, mm = 0;
    try { const p = new Intl.DateTimeFormat('en-GB', { timeZone: 'America/Sao_Paulo', hour: '2-digit', minute: '2-digit', hour12: false }).formatToParts(new Date()); hh = +p.find(x => x.type === 'hour').value; mm = +p.find(x => x.type === 'minute').value; } catch { const d = new Date(); hh = d.getHours(); mm = d.getMinutes(); }
    g.fillStyle = '#f4eedf'; g.fillRect(0, 0, 256, 256);
    g.strokeStyle = '#2a2420'; g.lineWidth = 3; g.beginPath(); g.arc(c, c, 118, 0, TAU); g.stroke();
    g.fillStyle = '#2a2420'; g.font = `600 30px ${SERIF}`; g.textAlign = 'center'; g.textBaseline = 'middle';
    ['XII', 'I', 'II', 'III', 'IIII', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'].forEach((n, i) => { const a = i * TAU / 12 - Math.PI / 2; g.fillText(n, c + Math.cos(a) * 92, c + Math.sin(a) * 92); });
    const hand = (a, len, wdt) => { g.lineWidth = wdt; g.lineCap = 'round'; g.beginPath(); g.moveTo(c, c); g.lineTo(c + Math.cos(a) * len, c + Math.sin(a) * len); g.stroke(); };
    hand(((hh % 12) + mm / 60) * TAU / 12 - Math.PI / 2, 52, 7); hand(mm * TAU / 60 - Math.PI / 2, 78, 4);
    g.font = `500 14px ${SANS}`; g.fillText('São Paulo', c, c + 44);
    clockTex.needsUpdate = true;
  }
  drawClock(); setInterval(drawClock, 30000);

  // pushka
  const push = new THREE.Group(); push.position.set(-0.13, DESK, -1.37); push.rotation.y = 0; desk.add(push);
  put(RB(0.06, 0.09, 0.05, 0.004), [std('#2b5196'), std('#2b5196'), std('#2b5196'), std('#2b5196'), std('#ffffff', { map: pushkaTex(), roughness: 0.5 }), std('#2b5196')], push, 0, 0.045, 0);
  put(B(0.03, 0.002, 0.004), M.black, push, 0, 0.0905, 0);
  const coin = put(CY(0.011, 0.011, 0.0022, 28), std('#c9a24a', { metalness: 1, roughness: 0.3 }), push, 0, 0.16, 0); coin.rotation.x = Math.PI / 2; coin.visible = false; coin.castShadow = false;
  addObject('pushka', push, { noView: true, pad: 0.03 });
  let coinT = -1, coins = 0;
  toggles.pushka = () => { if (coinT >= 0) return; coinT = 0; coin.visible = true; sfx('coin'); };

  // stack of sefarim
  // squared stack of sefarim, largest at the bottom
  const stack = new THREE.Group(); stack.position.set(0.95, DESK, -1.3); desk.add(stack);
  [['#4a1c1f', 0.04, 0.2, 0.28], ['#3a2219', 0.035, 0.19, 0.27], ['#1f2a3a', 0.03, 0.18, 0.26]].reduce((y, [c, t, w, d], i) => {
    put(RB(w, t, d, 0.003), [std(c, { roughness: 0.6 }), std(c, { roughness: 0.6 }), std(c, { map: leatherTex(c, 80 + i), roughness: 0.6 }), std(c), pageEdge, std(c)], stack, 0, y + t / 2, 0);
    return y + t;
  }, 0);

  // iMac with a live screen
  const imac = new THREE.Group(); imac.position.set(0.48, DESK, -1.27); imac.rotation.y = -0.1; desk.add(imac);
  put(RB(0.56, 0.37, 0.012, 0.012, 4), M.alu, imac, 0, 0.255, 0);
  put(B(0.544, 0.305, 0.001), M.white, imac, 0, 0.278, 0.0062);
  const scr = document.createElement('canvas'); scr.width = 1024; scr.height = 576;
  const scrTex = new THREE.CanvasTexture(scr); scrTex.colorSpace = THREE.SRGBColorSpace; scrTex.anisotropy = ANISO;
  const scrMat = new THREE.MeshBasicMaterial({ map: scrTex }); scrMat.color.setScalar(1.35);
  put(new THREE.PlaneGeometry(0.522, 0.294), scrMat, imac, 0, 0.278, 0.0068).castShadow = false;
  const stand = put(RB(0.13, 0.24, 0.008, 0.003), M.alu, imac, 0, 0.12, -0.035); stand.rotation.x = -0.2;
  put(RB(0.15, 0.006, 0.14, 0.003), M.alu, imac, 0, 0.003, -0.04);
  const kb = put(RB(0.28, 0.008, 0.11, 0.004), [M.alu, M.alu, std('#ffffff', { map: keyboardTex(), roughness: 0.4 }), M.alu, M.alu, M.alu], desk, 0.46, DESK + 0.004, -1.04); kb.rotation.y = -0.1;
  const mouse = put(new THREE.SphereGeometry(0.03, 32, 20), M.white, desk, 0.68, DESK + 0.002, -1.07); mouse.scale.set(0.62, 0.22, 1.05);
  addObject('videos', imac, { dir: [-0.24, 0.18, 1], size: 0.6 });
  addObject('videos', kb, { noView: true });

  // stationery: airmail letter & fountain pen
  const letter = new THREE.Group(); letter.position.set(0.355, DESK + 0.007, -0.8); letter.rotation.y = 0; desk.add(letter);
  const envLift = new THREE.Group(); letter.add(envLift);
  const env = put(new THREE.PlaneGeometry(0.22, 0.11), std('#ffffff', { map: envelopeTex(), roughness: 0.85, side: THREE.DoubleSide }), envLift, 0, 0.001, 0); env.rotation.x = -Math.PI / 2;
  // a second, older letter squared beneath it
  const env2 = put(new THREE.PlaneGeometry(0.22, 0.11), std('#ffffff', { map: envelopeTex(1), roughness: 0.85, side: THREE.DoubleSide }), letter, 0, -0.002, 0); env2.rotation.x = -Math.PI / 2;
  addObject('letters', letter, { dir: [0, 1, 0.5], size: 0.3 });
  // pen tray: fountain pen, pencil and a ruler, laid parallel
  const pens = new THREE.Group(); pens.position.set(0.6, DESK, -0.79); desk.add(pens);
  put(RB(0.2, 0.012, 0.075, 0.004), M.walnut, pens, 0, 0.006, 0);
  for (const sz of [-1, 1]) put(RB(0.2, 0.012, 0.006, 0.002), M.walnut, pens, 0, 0.016, sz * 0.0345);
  const fp = new THREE.Group(); fp.position.set(0, 0.019, -0.018); pens.add(fp);
  put(CY(0.0062, 0.0062, 0.11, 24), std('#121212', { roughness: 0.18 }), fp, 0.008, 0, 0).rotation.z = Math.PI / 2;
  put(CY(0.0066, 0.0066, 0.012, 24), M.brass, fp, 0.036, 0, 0).rotation.z = Math.PI / 2;
  put(CY(0.0062, 0.0018, 0.026, 24), M.brass, fp, -0.06, 0, 0).rotation.z = Math.PI / 2;
  const pc = put(CY(0.0038, 0.0038, 0.15, 6), std('#c99a2e', { roughness: 0.5 }), pens, 0, 0.017, 0.002); pc.rotation.z = Math.PI / 2;
  put(CY(0.0038, 0.0008, 0.018, 12), std('#d8bf95'), pens, -0.084, 0.017, 0.002).rotation.z = Math.PI / 2;
  put(B(0.17, 0.002, 0.022), std('#ffffff', { map: rulerTex(), roughness: 0.5 }), pens, 0, 0.0135, 0.02);
  onFocus('letters', k => { envLift.position.y = k * 0.03; envLift.rotation.x = k * 0.5; });

  // archive tray with clippings and the City Hall scroll
  const tray = new THREE.Group(); tray.position.set(0.88, DESK, -0.88); tray.rotation.y = 0; desk.add(tray);
  put(RB(0.3, 0.01, 0.25, 0.003), M.walnut, tray, 0, 0.005, 0);
  for (const [x, z, w, d] of [[-0.145, 0, 0.01, 0.25], [0.145, 0, 0.01, 0.25], [0, -0.12, 0.3, 0.01]]) put(RB(w, 0.06, d, 0.003), M.walnut, tray, x, 0.03, z);
  put(RB(0.3, 0.025, 0.01, 0.003), M.walnut, tray, 0, 0.0125, 0.12);
  const clips = new THREE.Group(); tray.add(clips);
  for (let i = 0; i < 5; i++) { const s = put(B(0.21, 0.002, 0.27), [M.paper, M.paper, std('#ffffff', { map: newsTex(i), roughness: 0.9 }), M.paper, M.paper, M.paper], clips, 0, 0.012 + i * 0.003, 0.012); }
  const topClip = clips.children[4];
  const scroll = put(CY(0.022, 0.022, 0.3, 24), std('#efe6cf', { map: T.paper, roughness: 0.85 }), tray, 0, 0.05, -0.085); scroll.rotation.set(0, 0, Math.PI / 2);
  put(CY(0.0232, 0.0232, 0.018, 24), std('#9e1f2b', { roughness: 0.6 }), tray, 0, 0.05, -0.085).rotation.set(0, 0, Math.PI / 2);
  addObject('archive', tray, { dir: [0, 1, 0.65] });
  onFocus('archive', k => { topClip.position.z = 0.012 + k * 0.09; topClip.position.y = 0.024 + k * 0.03; });

  // ---------- what is kept in the drawers ----------
  const DF = -0.0755, drawerOf = {};
  const flat = (geo, mat, parent, x, y, z) => { const m = put(geo, mat, parent, x, y, z); m.rotation.x = -Math.PI / 2; return m; };
  function inDrawer(did, id, g, o = {}) { drawers[did].inner.add(g); drawerOf[id] = did; addObject(id, g, { dir: o.dir || [0, 1, 0.45], size: o.size || 0.26 }); }
  const sleeveM = new THREE.MeshPhysicalMaterial({ color: '#ffffff', transparent: true, opacity: 0.16, roughness: 0.12, clearcoat: 1, depthWrite: false });
  {
    // Personal: the Bar Mitzvah letter from the Frierdiker Rebbe, in an archival sleeve, and a magnifier
    const g = new THREE.Group(); g.position.set(-0.06, DF, -0.135);
    flat(new THREE.PlaneGeometry(0.15, 0.196), std('#ffffff', { map: letterTex(5709, { typed: true, lines: 11 }), roughness: 0.9 }), g, 0, 0.0012, 0);
    const sl = flat(new THREE.PlaneGeometry(0.162, 0.21), sleeveM, g, 0, 0.0028, 0); noAO.push(sl); sl.castShadow = false;
    flat(new THREE.PlaneGeometry(0.07, 0.026), std('#ffffff', { map: labelTex('Bar Mitzvah', '5709 · 1949'), roughness: 0.8 }), g, -0.035, 0.0034, -0.085);
    inDrawer('drawer-l1', 'barmitzvah', g);
    const mag = new THREE.Group(); mag.position.set(0.125, DF + 0.004, -0.12); mag.rotation.y = 0.0; drawers['drawer-l1'].inner.add(mag);
    put(new THREE.TorusGeometry(0.034, 0.0035, 10, 48), M.brass, mag, 0, 0, 0).rotation.x = Math.PI / 2;
    const lens = flat(new THREE.CircleGeometry(0.032, 40), M.glass, mag, 0, 0, 0); noAO.push(lens);
    put(CY(0.006, 0.0075, 0.09, 16), std('#2b1a12', { roughness: 0.4 }), mag, 0, 0, 0.083).rotation.x = Math.PI / 2;
  }
  {
    // Letters: two letters from Rebbetzin Chana, tied with a ribbon
    const g = new THREE.Group(); g.position.set(-0.04, DF, -0.13);
    flat(new THREE.PlaneGeometry(0.17, 0.105), std('#ffffff', { map: oldEnvelopeTex(31), roughness: 0.88 }), g, 0, 0.001, 0.006);
    flat(new THREE.PlaneGeometry(0.17, 0.105), std('#ffffff', { map: oldEnvelopeTex(32), roughness: 0.88 }), g, 0.004, 0.0024, -0.004);
    const rib = std('#7d93b2', { roughness: 0.55 });
    put(B(0.176, 0.0016, 0.011), rib, g, 0.004, 0.0036, -0.004); put(B(0.011, 0.0016, 0.11), rib, g, 0.03, 0.0038, -0.004);
    for (const sx of [-1, 1]) { const bw = put(new THREE.TorusGeometry(0.009, 0.0025, 8, 20), rib, g, 0.03 + sx * 0.009, 0.0048, -0.004); bw.rotation.x = Math.PI / 2; bw.scale.set(1, 0.55, 1); }
    inDrawer('drawer-l2', 'chana', g);
    const ab = put(RB(0.09, 0.016, 0.12, 0.003), [M.paper, std('#2b3a5a', { roughness: 0.5 }), std('#ffffff', { map: bookCoverTex('#2b3a5a', 'Endereços', '#d9c08a', 9), roughness: 0.5 }), M.paper, M.paper, M.paper], drawers['drawer-l2'].inner, 0.13, DF + 0.008, -0.13);
  }
  {
    // Tanya 5744: the Rebbe's hundred dollars, still in their envelope, beside a pocket Tanya
    const g = new THREE.Group(); g.position.set(-0.05, DF, -0.14);
    for (let k = 0; k < 4; k++) flat(new THREE.PlaneGeometry(0.156, 0.066), std('#ffffff', { map: billTex(k + 1), roughness: 0.75 }), g, 0.002 * k, 0.0008 + k * 0.0004, -0.045);
    flat(new THREE.PlaneGeometry(0.17, 0.09), std('#ffffff', { map: ctex(340, 180, (cg, w, h) => { const r = rng(4); agedPaper(cg, w, h, r, '#f3efe6'); cg.fillStyle = '#2a3150'; cg.font = `600 34px ${HAND}`; cg.textAlign = 'center'; cg.fillText('$100', w / 2, 74); cg.font = `600 24px ${HAND}`; cg.fillText('13 Adar I 5744', w / 2, 120); }, { scale: 2 }), roughness: 0.85 }), g, 0, 0.0032, 0);
    inDrawer('drawer-r1', 'dollars', g);
    put(RB(0.07, 0.02, 0.1, 0.003), [tEdgeD, std('#1d2b4a'), std('#ffffff', { map: tanyaCoverTex('#1d2b4a'), roughness: 0.5 }), std('#1d2b4a'), tEdgeD, tEdgeD], drawers['drawer-r1'].inner, 0.13, DF + 0.01, -0.13);
  }
  {
    // Post: a sheet of U.S. airmail stamps and envelopes ready for the airport
    const g = new THREE.Group(); g.position.set(-0.1, DF, -0.13);
    flat(new THREE.PlaneGeometry(0.1, 0.127), std('#ffffff', { map: stampsTex(), roughness: 0.6 }), g, 0, 0.0012, 0);
    for (let k = 0; k < 3; k++) flat(new THREE.PlaneGeometry(0.2, 0.1), std('#ffffff', { map: envelopeTex(), roughness: 0.85 }), g, 0.17, 0.001 + k * 0.0012, -0.005 + k * 0.003);
    inDrawer('drawer-r2', 'stamps', g);
  }
  // the two bottom drawers hold hanging files, A to Z
  for (const [did, id] of [['drawer-l3', 'files-l'], ['drawer-r3', 'files-r']]) {
    const g = new THREE.Group(); g.position.set(0, DF, 0);
    const labelsF = (files[id] || []).map(f => f[0]);
    for (const sx of [-1, 1]) put(CY(0.003, 0.003, 0.58, 8), M.brass, g, sx * 0.188, 0.142, -0.31).rotation.x = Math.PI / 2;
    labelsF.forEach((lab, k) => {
      const f = put(new THREE.PlaneGeometry(0.37, 0.145), std('#ffffff', { map: folderTex(lab, k % 3), alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.85 }), g, 0, 0.0725, -0.04 - k * 0.055);
      put(B(0.39, 0.004, 0.004), M.oldBrass, g, 0, 0.142, -0.04 - k * 0.055);
    });
    inDrawer(did, id, g, { dir: [0, 0.85, 1], size: 0.42 });
  }

  // ---------- wall: portrait, luach, map ----------
  await step(0.5, 'Hanging the pictures');
  // Frames hang on one line: their tops all sit at TOPLINE.
  const TOPLINE = 2.03;
  const moldM = std('#3b2416', { map: T.walnut2, roughness: 0.38, bumpMap: T.walnut2, bumpScale: 1 });
  const matM = std('#f1ebdd', { map: T.paper, roughness: 0.95 });
  function hangFrame(x, w, h, o = {}) {
    const g = new THREE.Group(); g.position.set(x, (o.top ?? TOPLINE) - h / 2, o.parent ? 0.002 : WZ + 0.002); (o.parent || room).add(g);
    const mw = o.mold ?? 0.045, depth = o.depth ?? 0.035, mm = o.moldMat || moldM;
    for (const [fx, fy, fw, fh] of [[0, h / 2 - mw / 2, w, mw], [0, -h / 2 + mw / 2, w, mw], [-w / 2 + mw / 2, 0, mw, h - 2 * mw], [w / 2 - mw / 2, 0, mw, h - 2 * mw]]) put(RB(fw, fh, depth, 0.006), mm, g, fx, fy, depth / 2);
    put(B(w - 2 * mw + 0.004, h - 2 * mw + 0.004, 0.006), o.mat || matM, g, 0, 0, 0.006);
    // the hanging wire's shadow line and a small brass hook
    put(new THREE.SphereGeometry(0.005, 10, 8), M.brass, g, 0, h / 2 + 0.02, 0.003);
    const pw = o.pw, ph = o.ph;
    const photo = put(new THREE.PlaneGeometry(pw, ph), std(o.placeholder ? '#ffffff' : '#b9b09e', { map: o.placeholder || null, roughness: 0.45 }), g, 0, o.py || 0, 0.0095);
    if (o.fillet) for (const [fx, fy, fw, fh] of [[0, ph / 2 + 0.004, pw + 0.012, 0.005], [0, -ph / 2 - 0.004, pw + 0.012, 0.005], [-pw / 2 - 0.004, 0, 0.005, ph + 0.012], [pw / 2 + 0.004, 0, 0.005, ph + 0.012]]) put(B(fw, fh, 0.003), M.oldBrass, g, fx, fy + (o.py || 0), 0.0105);
    const gl = new THREE.Mesh(new THREE.PlaneGeometry(w - 2 * mw, h - 2 * mw), M.glass); gl.position.z = 0.013; g.add(gl); noAO.push(gl);
    return { g, photo };
  }

  // the Rebbe handing him a Tanya, Yud Shevat 5750
  const rebbeF = hangFrame(0.78, 0.58, 0.46, { pw: 0.37, ph: 0.247, fillet: true, placeholder: printTex('portrait', 72, false) });
  const rebbePhoto = rebbeF.photo;
  const pl = new THREE.Group(); pl.position.set(0, 0.23 + 0.05, 0.05); rebbeF.g.add(pl);
  put(CY(0.014, 0.014, 0.26, 24), M.brass, pl, 0, 0, 0.02).rotation.z = Math.PI / 2;
  put(CY(0.005, 0.005, 0.07, 10), M.brass, pl, 0, -0.02, -0.02).rotation.x = Math.PI / 2;
  const picLight = new THREE.SpotLight('#ffd7a0', 0.45, 1.2, 0.8, 0.7, 2);
  picLight.position.set(0.78, TOPLINE + 0.1, WZ + 0.12); picLight.target.position.set(0.78, TOPLINE - 0.3, WZ); scene.add(picLight, picLight.target);
  addObject('rebbe', rebbeF.g, { dir: [0, 0.04, 1] });

  // the Sheva Brachos still, 1960
  const wedF = hangFrame(1.27, 0.34, 0.3, { mold: 0.028, depth: 0.025, moldMat: std('#161412', { roughness: 0.35 }), pw: 0.22, ph: 0.165, py: 0.01, placeholder: printTex('couple', 71) });
  const wedPhoto = wedF.photo;
  put(new THREE.PlaneGeometry(0.16, 0.014), std('#ffffff', { map: captionTex('Sheva Brachos · 17 Kislev 5721'), roughness: 0.9 }), wedF.g, 0, -0.105, 0.0095);
  addObject('wedding', wedF.g, { dir: [0, 0.04, 1] });

  // the route map
  const mapCtl = makeMap(stops);
  const MPW = 0.94, MPH = 0.62;
  const mapG = new THREE.Group(); mapG.position.set(2.04, TOPLINE - MPH / 2, WZ + 0.002); room.add(mapG);
  for (const [x, y, w, h] of [[0, MPH / 2 - 0.0125, MPW, 0.025], [0, -MPH / 2 + 0.0125, MPW, 0.025], [-MPW / 2 + 0.0125, 0, 0.025, MPH - 0.05], [MPW / 2 - 0.0125, 0, 0.025, MPH - 0.05]]) put(RB(w, h, 0.03, 0.005), std('#1b1a18', { roughness: 0.42 }), mapG, x, y, 0.015);
  put(new THREE.PlaneGeometry(MPW - 0.05, MPH - 0.05), std('#ffffff', { map: mapCtl.tex, roughness: 0.85 }), mapG, 0, 0, 0.006);
  const mglass = new THREE.Mesh(new THREE.PlaneGeometry(MPW - 0.05, MPH - 0.05), M.glass); mglass.position.z = 0.02; mapG.add(mglass); noAO.push(mglass);
  addObject('map', mapG, { dir: [0, 0.04, 1] });

  // the luach, hung square on its nail
  const cal = new THREE.Group(); cal.position.set(2.72, TOPLINE - 0.17, WZ + 0.004); room.add(cal);
  const calPage = put(B(0.2, 0.31, 0.004), [M.paper, M.paper, M.paper, M.paper, std('#ffffff', { map: calendarTex(), roughness: 0.92 }), M.paper], cal, 0, 0, 0.004);
  put(B(0.21, 0.016, 0.008), std('#7a1f2b', { roughness: 0.6 }), cal, 0, 0.155, 0.006);
  put(new THREE.SphereGeometry(0.005, 10, 8), M.brass, cal, 0, 0.19, 0.002);
  addObject('timeline', cal, { dir: [0, 0.04, 1] });
  onFocus('timeline', k => { calPage.rotation.x = Math.sin(k * Math.PI) * 0.15; });

  // compass on the sill, part of the map
  const comp = new THREE.Group(); comp.position.set(-0.02, WIN.y0, WZ + 0.04); room.add(comp);
  put(CY(0.04, 0.042, 0.018, 40), M.oldBrass, comp, 0, 0.009, 0);
  put(new THREE.CircleGeometry(0.034, 40), std('#efe6cf', { roughness: 0.5 }), comp, 0, 0.0185, 0).rotation.x = -Math.PI / 2;
  const needle = put(B(0.05, 0.002, 0.006), std('#9e1f2b'), comp, 0, 0.02, 0); needle.rotation.y = 0.6;
  addObject('map', comp, { noView: true });

  // potted plant on the sill
  const plant = new THREE.Group(); plant.position.set(-1.26, WIN.y0, WZ + 0.0); room.add(plant);
  put(new THREE.LatheGeometry([V2(0, 0), V2(0.06, 0), V2(0.075, 0.12), V2(0.08, 0.125), V2(0.08, 0.14), V2(0.07, 0.14), V2(0, 0.13)], 32), std('#ffffff', { roughness: 0.85, map: noiseTex('#b4643e', 3, 0.08, 128) }), plant);
  const leafShape = new THREE.Shape(); leafShape.moveTo(0.5, 0); leafShape.bezierCurveTo(0.9, 0.12, 0.98, 0.7, 0.5, 1); leafShape.bezierCurveTo(0.02, 0.7, 0.1, 0.12, 0.5, 0);
  const leafG = new THREE.ShapeGeometry(leafShape, 12); leafG.translate(-0.5, 0, 0);
  const leafM = std('#ffffff', { map: leafTex(), roughness: 0.55, side: THREE.DoubleSide });
  const lr = rng(99);
  for (let i = 0; i < 16; i++) {
    const a = i * 2.4, h = 0.16 + lr() * 0.28, rad = 0.05 + lr() * 0.16, s = 0.06 + lr() * 0.06;
    const end = new THREE.Vector3(Math.sin(a) * rad, h, Math.cos(a) * rad);
    const curve = new THREE.QuadraticBezierCurve3(new THREE.Vector3(0, 0.13, 0), new THREE.Vector3(end.x * 0.3, h * 0.8, end.z * 0.3), end);
    put(new THREE.TubeGeometry(curve, 8, 0.0025, 5), std('#4c6b35'), plant);
    const lf = put(leafG, leafM, plant, end.x, end.y, end.z); lf.scale.setScalar(s); lf.rotation.set(0.7 + lr() * 0.6, a, 0, 'YXZ');
  }

  // ---------- bookcase ----------
  await step(0.6, 'Shelving the books');
  const bc = new THREE.Group(); room.add(bc);
  const bx0 = -2.86, bx1 = -1.8, bw = bx1 - bx0, bd = 0.36, bh = 2.2, bcx = (bx0 + bx1) / 2, bcz = WZ + bd / 2 + 0.005;
  for (const x of [bx0 + 0.015, bx1 - 0.015]) put(RB(0.03, bh, bd, 0.006), M.walnut, bc, x, bh / 2, bcz);
  put(RB(bw + 0.04, 0.05, bd + 0.04, 0.01), M.walnut, bc, bcx, bh + 0.025, bcz + 0.01);
  put(RB(bw, 0.1, bd, 0.006), M.walnutDark, bc, bcx, 0.05, bcz);
  put(B(bw, bh, 0.01), M.walnut2, bc, bcx, bh / 2, WZ + 0.01);
  const shelves = [0.1, 0.52, 0.94, 1.36, 1.78];
  for (const y of shelves) put(RB(bw - 0.05, 0.025, bd - 0.02, 0.004), M.walnut, bc, bcx, y + 0.0125, bcz);
  // Sets are shelved together, tallest first, spines flush with the shelf edge.
  const front = bcz + bd / 2 - 0.012, cnBoxes = [], mtx = new THREE.Matrix4(), q = new THREE.Quaternion(), col = new THREE.Color();
  const bookBox = new THREE.BoxGeometry(1, 1, 1), pageTop = std('#ffffff', { map: pageEdgeTex(true), roughness: 0.9 });
  function bookSet(x, surf, n, w, h, d, color, title, o = {}) {
    const spine = std('#ffffff', { map: spineSetTex(color, title, o.band || '#c9a75a', o.light), roughness: 0.55, metalness: 0.05 });
    const cover = std(color, { roughness: 0.6 }), pages = pageTop;
    const im = new THREE.InstancedMesh(bookBox, [cover, cover, pages, pages, spine, cover], n);
    im.castShadow = im.receiveShadow = true;
    for (let k = 0; k < n; k++) {
      mtx.compose(new THREE.Vector3(x + k * (w + 0.0015) + w / 2, surf + h / 2, front - d / 2), q.identity(), new THREE.Vector3(w, h, d));
      im.setMatrixAt(k, mtx);
    }
    bc.add(im);
    return x + n * (w + 0.0015);
  }
  function bookend(x, surf) {
    put(B(0.012, 0.16, 0.12), M.oldBrass, bc, x, surf + 0.08, front - 0.07);
    put(B(0.06, 0.004, 0.12), M.oldBrass, bc, x - 0.024, surf + 0.002, front - 0.07);
    return x + 0.016;
  }
  const S0 = shelves.map(y => y + 0.025), L = bx0 + 0.04;
  // bottom: Talmud Bavli
  bookSet(L, S0[0], 20, 0.044, 0.34, 0.25, '#4b1a1e', 'ש״ס');
  // Likkutei Sichos and Igros Kodesh
  let x = bookSet(L, S0[1], 16, 0.031, 0.27, 0.2, '#1f2c46', 'ליקוטי שיחות');
  bookSet(x + 0.006, S0[1], 13, 0.03, 0.25, 0.19, '#2a2420', 'אגרות קודש');
  // Mishneh Torah, then the Rebbe's maamarim
  x = bookSet(L, S0[2], 14, 0.034, 0.28, 0.21, '#3b2418', 'רמב״ם');
  bookSet(x + 0.006, S0[2], 12, 0.028, 0.24, 0.19, '#5a1e22', 'תורת מנחם');
  // labelled archive boxes, then binders
  x = L;
  [['Chabad News', '1973–79'], ['Chabad News', '1980–88'], ['Chabad News', '1989–95'], ['Chabad News', '1996–2002']].forEach(([t, y]) => {
    const m = std('#ffffff', { map: boxLabelTex(t, y), roughness: 0.6 });
    const g = std('#25402f', { roughness: 0.6 });
    cnBoxes.push(put(RB(0.085, 0.3, 0.25, 0.004), [g, g, g, g, m, g], bc, x + 0.0425, S0[3] + 0.15, front - 0.125));
    x += 0.088;
  });
  x += 0.01;
  [['Correspondência', '1961–1973', '#7a1f2b'], ['Tanya 5744', '100 cidades', '#1f2c46'], ['Felicidade', 'desde 2001', '#b8892f']].forEach(([t, y, c]) => {
    const m = std('#ffffff', { map: binderTex(t, y, c), roughness: 0.5 });
    const g = std(c, { roughness: 0.45 });
    put(RB(0.07, 0.29, 0.24, 0.006), [g, g, g, g, m, g], bc, x + 0.035, S0[3] + 0.145, front - 0.12);
    x += 0.073;
  });
  // top: Tanya editions and Portuguese titles, held by a brass bookend
  x = bookSet(L, S0[4], 12, 0.024, 0.22, 0.15, '#1d2b4a', 'תניא', { band: '#d9c08a' });
  x = bookSet(x + 0.006, S0[4], 9, 0.03, 0.2, 0.15, '#e6dccb', 'Breves Conceitos', { band: '#7a1f2b', light: true });
  bookend(x + 0.008, S0[4]);
  addObject('writings', bc, { dir: [0.4, 0.1, 1], size: 1.25, center: [bcx, 1.35, bcz] });
  const cnBox = cnBoxes[1], cnZ = cnBox.position.z;
  onFocus('writings', k => { cnBox.position.z = cnZ + k * 0.09; });

  // ---------- side table: telephone & Antarctica plate ----------
  await step(0.7, 'Dialling the telephone');
  const st = new THREE.Group(); st.position.set(-1.45, 0, -1.18); room.add(st);
  put(CY(0.21, 0.21, 0.025, 48), M.walnut, st, 0, 0.6125, 0);
  put(CY(0.03, 0.04, 0.58, 20), M.walnut, st, 0, 0.31, 0);
  put(CY(0.14, 0.16, 0.025, 40), M.walnutDark, st, 0, 0.0125, 0);
  const phone = new THREE.Group(); phone.position.set(-0.03, 0.625, -0.04); phone.rotation.y = 0.55; st.add(phone);
  const cream = std('#e7dcc4', { roughness: 0.3 });
  put(RB(0.17, 0.06, 0.2, 0.02, 3), cream, phone, 0, 0.03, 0);
  const slope = put(RB(0.15, 0.05, 0.1, 0.015, 3), cream, phone, 0, 0.07, 0.035); slope.rotation.x = 0.45;
  const dial = put(CY(0.042, 0.042, 0.006, 40), [cream, std('#ffffff', { map: dialTex(), roughness: 0.35 }), cream], phone, 0, 0.092, 0.05); dial.rotation.x = 0.45;
  const handset = new THREE.Group(); handset.position.set(0, 0.11, -0.03); phone.add(handset);
  put(CY(0.012, 0.012, 0.19, 16), cream, handset, 0, 0.012, 0).rotation.z = Math.PI / 2;
  for (const sx of [-1, 1]) put(RB(0.05, 0.03, 0.055, 0.012, 3), cream, handset, sx * 0.085, 0, 0);
  const coil = [];
  for (let i = 0; i <= 160; i++) { const t = i / 160, a = t * TAU * 22; coil.push(new THREE.Vector3(-0.09 - t * 0.12 + Math.cos(a) * 0.008, 0.02 - t * 0.02 + Math.sin(a) * 0.008, -0.02 + t * 0.06)); }
  put(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(coil), 400, 0.0022, 6), cream, phone);
  const plate = new THREE.Group(); plate.position.set(0.08, 0.625, 0.09); plate.rotation.y = -0.4; st.add(plate);
  const plMesh = put(RB(0.15, 0.11, 0.006, 0.002), [M.brass, M.brass, M.brass, M.brass, std('#ffffff', { map: plateTex(), metalness: 0.85, roughness: 0.35 }), M.brass], plate, 0, 0.05, 0); plMesh.rotation.x = -0.35;
  put(B(0.1, 0.012, 0.03), M.walnutDark, plate, 0, 0.006, -0.02);
  addObject('antarctica', st, { dir: [0.5, 0.75, 1], size: 0.5, center: [-1.45, 0.7, -1.18] });
  onFocus('antarctica', k => { handset.position.y = 0.11 + k * 0.05; handset.rotation.z = k * 0.25; handset.rotation.x = -k * 0.2; });

  // ---------- credenza ----------
  await step(0.78, 'Dusting the credenza');
  const cr = new THREE.Group(); room.add(cr);
  const cx0 = 1.3, cx1 = 2.6, ccx = (cx0 + cx1) / 2, cw = cx1 - cx0, cdz = WZ + 0.245;
  put(RB(cw, 0.68, 0.47, 0.01), M.walnut, cr, ccx, 0.08 + 0.34, cdz);
  put(RB(cw + 0.05, 0.04, 0.52, 0.01), M.walnut, cr, ccx, 0.78, cdz + 0.01);
  for (const [x, z] of [[cx0 + 0.05, cdz - 0.19], [cx1 - 0.05, cdz - 0.19], [cx0 + 0.05, cdz + 0.19], [cx1 - 0.05, cdz + 0.19]]) put(CY(0.02, 0.014, 0.08, 12), M.walnutDark, cr, x, 0.04, z);
  for (let i = 0; i < 3; i++) {
    const dx = cx0 + cw / 6 + i * cw / 3;
    put(RB(cw / 3 - 0.02, 0.6, 0.016, 0.005), M.walnut2, cr, dx, 0.42, cdz + 0.24);
    put(RB(cw / 3 - 0.12, 0.48, 0.012, 0.004), M.walnut2, cr, dx, 0.42, cdz + 0.252);
    put(new THREE.SphereGeometry(0.012, 16, 12), M.oldBrass, cr, dx + (i === 1 ? 0 : (i ? -1 : 1) * (cw / 6 - 0.05)), 0.46, cdz + 0.262);
  }
  const TOP = 0.8;

  // glass cloche: mashke bottle and kiddush cup
  const clo = new THREE.Group(); clo.position.set(1.48, TOP, WZ + 0.14); room.add(clo);
  put(CY(0.1, 0.105, 0.025, 48), M.walnut, clo, 0, 0.0125, 0);
  const bottle = put(new THREE.LatheGeometry([V2(0, 0), V2(0.028, 0), V2(0.03, 0.006), V2(0.03, 0.1), V2(0.026, 0.12), V2(0.012, 0.142), V2(0.011, 0.172), V2(0.0135, 0.175), V2(0.0135, 0.185), V2(0, 0.186)], 40), std('#3b1d07', { roughness: 0.08, transparent: true, opacity: 0.88 }), clo, -0.032, 0.025, 0);
  put(CY(0.0305, 0.0305, 0.045, 40, true), std('#ffffff', { map: bookCoverTex('#efe4c8', 'L\'chaim', '#5a1e22', 3), roughness: 0.8 }), clo, -0.032, 0.085, 0);
  put(new THREE.LatheGeometry([V2(0, 0), V2(0.024, 0), V2(0.024, 0.004), V2(0.008, 0.012), V2(0.006, 0.04), V2(0.012, 0.046), V2(0.022, 0.06), V2(0.025, 0.09), V2(0.0235, 0.09), V2(0.02, 0.062), V2(0, 0.058)], 40), M.silver, clo, 0.045, 0.029, 0.01);
  put(CY(0.036, 0.036, 0.004, 40), M.silver, clo, 0.045, 0.027, 0.01);
  const dome = new THREE.Group(); clo.add(dome);
  const domeMat = new THREE.MeshPhysicalMaterial({ color: '#ffffff', transparent: true, opacity: 0.16, roughness: 0.03, clearcoat: 1, depthWrite: false, side: THREE.DoubleSide });
  const d1 = new THREE.Mesh(CY(0.088, 0.088, 0.2, 48, true), domeMat); d1.position.y = 0.125; dome.add(d1);
  const d2 = new THREE.Mesh(new THREE.SphereGeometry(0.088, 48, 16, 0, TAU, 0, Math.PI / 2), domeMat); d2.position.y = 0.225; dome.add(d2);
  const knob = put(new THREE.SphereGeometry(0.012, 16, 12), M.brass, dome, 0, 0.318, 0);
  noAO.push(d1, d2);
  addObject('blessings', clo, { dir: [-0.15, 0.3, 1] });
  onFocus('blessings', k => { dome.position.y = k * 0.13; });

  // Album 2 — Beit Chabad Central (closed, on the credenza)
  function closedAlbum(parent, x, y, z, ry, bg, title, sub, seed, leather, first) {
    const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; parent.add(g);
    const W = 0.3, D = 0.24, cloth = std('#ffffff', { map: leather ? leatherTex(bg, seed) : clothTex(bg, seed), roughness: leather ? 0.55 : 0.85 });
    put(RB(W, 0.008, D, 0.003), cloth, g, 0, 0.004, 0);
    const firstM = std('#ffffff', { map: photoPageTex([first], { base: photoBase, w: 600, h: 480, seed }), roughness: 0.8 });
    put(B(W - 0.02, 0.034, D - 0.016), [pageEdge, cloth, firstM, pageEdge, pageEdge, pageEdge], g, 0.006, 0.025, 0);
    put(CY(0.021, 0.021, D, 20, false, Math.PI, Math.PI), cloth, g, -W / 2, 0.025, 0).rotation.x = Math.PI / 2;
    const hinge = new THREE.Group(); hinge.position.set(-W / 2, 0.044, 0); g.add(hinge);
    const coverMats = [cloth, cloth, std('#ffffff', { map: coverTex(bg, title, sub, seed, leather), roughness: leather ? 0.5 : 0.8 }), std('#ffffff', { map: endpaperTex(title, seed), roughness: 0.9 }), cloth, cloth];
    put(RB(W, 0.008, D, 0.003), coverMats, hinge, W / 2, 0, 0);
    return { g, hinge };
  }
  const al2 = closedAlbum(room, 1.66, TOP, WZ + 0.36, -0.16, '#1d2b4a', 'Beit Chabad', 'Central · São Paulo', 63, false, { file: 'beit-chabad-central.jpg', x: 330, y: 238, w: 230, h: 290 });
  addObject('album-2', al2.g, { dir: [-0.15, 1, 0.75] });
  onFocus('album-2', k => { al2.hinge.rotation.z = k * 2.5; });

  // architectural model of Beit Chabad Central (after 770)
  const mdl = new THREE.Group(); mdl.position.set(1.98, TOP, WZ + 0.18); mdl.rotation.y = -0.12; room.add(mdl);
  put(RB(0.4, 0.02, 0.28, 0.004), std('#f0ece2', { roughness: 0.7 }), mdl, 0, 0.01, 0);
  put(B(0.38, 0.003, 0.08), std('#7f9a6a', { roughness: 0.9 }), mdl, 0, 0.021, 0.095);
  const brickF = std('#ffffff', { map: brickTex('front'), roughness: 0.85 }), brickS = std('#ffffff', { map: brickTex('side'), roughness: 0.85 });
  put(B(0.3, 0.13, 0.17), [brickS, brickS, std('#4a4f55'), brickS, brickF, brickS], mdl, 0, 0.02 + 0.065, -0.01);
  const gtex = brickTex('gable'); gtex.wrapS = gtex.wrapT = THREE.RepeatWrapping; gtex.repeat.set(10, 10);
  const gable = new THREE.Shape(); gable.moveTo(0, 0); gable.lineTo(0.1, 0); gable.lineTo(0.05, 0.072); gable.closePath();
  const gGeo = new THREE.ExtrudeGeometry(gable, { depth: 0.17, bevelEnabled: false });
  const slate = std('#ffffff', { roughness: 0.6, map: noiseTex('#4a4f57', 21, 0.08, 128) });
  for (let i = 0; i < 3; i++) put(gGeo, [std('#ffffff', { map: gtex, roughness: 0.85 }), slate], mdl, -0.15 + i * 0.1, 0.15, -0.095);
  for (let i = 0; i < 3; i++) put(B(0.08 - i * 0.012, 0.008, 0.014), std('#d9d3c7'), mdl, 0, 0.024 + i * 0.008, 0.082 - i * 0.008);
  put(plaqueGeo(), std('#ffffff', { map: plaqueTex('Beit Chabad Central · 5739'), metalness: 0.7, roughness: 0.4 }), mdl, 0, 0.011, 0.1405);
  function plaqueGeo() { const g = new THREE.PlaneGeometry(0.16, 0.012); return g; }
  addObject('building', mdl, { dir: [-0.3, 0.42, 1] });

  // acrylic case: 100 Tanyas on the map of Brazil
  const tc = new THREE.Group(); tc.position.set(2.38, TOP, WZ + 0.16); tc.rotation.y = -0.18; room.add(tc);
  put(RB(0.42, 0.03, 0.12, 0.004), M.walnut, tc, 0, 0.015, 0);
  put(new THREE.PlaneGeometry(0.22, 0.022), std('#ffffff', { map: plaqueTex('100 Tanyas · 33 days · 5744'), metalness: 0.7, roughness: 0.4 }), tc, 0, 0.015, 0.0605);
  const acr = new THREE.Mesh(B(0.4, 0.42, 0.1), new THREE.MeshPhysicalMaterial({ color: '#ffffff', transparent: true, opacity: 0.1, roughness: 0.02, clearcoat: 1, depthWrite: false }));
  acr.position.y = 0.03 + 0.21; tc.add(acr); noAO.push(acr);
  const edges = new THREE.LineSegments(new THREE.EdgesGeometry(acr.geometry), new THREE.LineBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.35 }));
  edges.position.copy(acr.position); tc.add(edges);
  const brazil = [[-51.6, 4.2], [-50.4, 1.9], [-49.9, 1.0], [-50.6, -0.2], [-48.4, -0.8], [-47.0, -0.7], [-44.6, -1.6], [-44.3, -2.6], [-42.0, -2.8], [-39.9, -2.9], [-38.4, -3.7], [-37.1, -4.9], [-35.3, -5.3], [-34.8, -7.2], [-35.1, -9.0], [-36.4, -10.5], [-37.6, -12.0], [-38.5, -13.0], [-39.0, -15.0], [-39.0, -17.8], [-39.7, -19.6], [-40.9, -21.6], [-42.0, -22.9], [-43.2, -23.0], [-44.7, -23.4], [-46.3, -24.0], [-47.9, -25.0], [-48.6, -26.4], [-48.7, -28.4], [-49.8, -29.4], [-51.0, -31.0], [-52.2, -32.3], [-53.4, -33.7], [-53.6, -32.6], [-55.4, -31.0], [-57.6, -30.2], [-55.8, -28.2], [-54.6, -27.4], [-53.8, -26.4], [-54.6, -25.6], [-54.3, -24.0], [-55.4, -23.9], [-55.8, -22.3], [-57.8, -22.1], [-58.0, -20.2], [-58.2, -17.5], [-58.4, -16.3], [-60.2, -16.2], [-60.5, -13.9], [-62.3, -13.0], [-63.9, -12.5], [-65.3, -11.0], [-65.4, -9.8], [-66.6, -9.9], [-68.0, -10.7], [-69.6, -11.0], [-70.6, -9.5], [-72.2, -10.0], [-73.0, -9.2], [-73.9, -7.4], [-73.0, -6.6], [-72.9, -5.2], [-70.6, -4.2], [-69.9, -4.2], [-69.4, -1.1], [-69.8, 0.6], [-69.3, 1.1], [-67.3, 2.0], [-66.9, 1.2], [-65.5, 0.8], [-64.0, 1.6], [-63.4, 2.2], [-64.0, 4.0], [-62.8, 4.0], [-61.4, 4.4], [-60.7, 5.2], [-59.9, 4.0], [-59.8, 2.9], [-59.6, 1.8], [-58.0, 1.5], [-56.5, 1.9], [-55.0, 2.3], [-54.0, 2.2], [-52.9, 2.2]];
  const S = 0.0088, LO = -54.4, LA = -14.2;
  const bpts = brazil.map(([lo, la]) => V2((lo - LO) * S, (la - LA) * S));
  const bShape = new THREE.Shape(bpts);
  const bMesh = put(new THREE.ExtrudeGeometry(bShape, { depth: 0.008, bevelEnabled: true, bevelThickness: 0.002, bevelSize: 0.002, bevelSegments: 2 }), std('#2f6b45', { roughness: 0.55 }), tc, 0, 0.24, -0.035);
  const inside = (x, y) => { let c = false; for (let i = 0, j = bpts.length - 1; i < bpts.length; j = i++) { const a = bpts[i], b = bpts[j]; if ((a.y > y) !== (b.y > y) && x < (b.x - a.x) * (y - a.y) / (b.y - a.y) + a.x) c = !c; } return c; };
  let pts = [], bookW = 0.016;
  for (let sp = 0.03; sp > 0.012; sp -= 0.0004) {
    pts = [];
    for (let y = -0.2; y < 0.2; y += sp * 1.25) for (let x = -0.2; x < 0.2; x += sp) if (inside(x, y)) pts.push([x, y]);
    if (pts.length >= 100) { bookW = sp; break; }
  }
  const pick = []; for (let i = 0; i < 100; i++) pick.push(pts[Math.floor(i * pts.length / 100)]);
  const tEdge = std('#ffffff', { map: pageEdgeTex(false), roughness: 0.85 });
  const tSets = ['#1d2b4a', '#5a1e22'].map(c => { const sp = std(c, { roughness: 0.5 }); const m = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), [tEdge, sp, tEdge, tEdge, std('#ffffff', { map: tanyaCoverTex(c), roughness: 0.5 }), sp], 100); m.castShadow = true; m.n = 0; tc.add(m); return m; });
  pick.forEach(([x, y], i) => { const m = tSets[i % 7 === 0 ? 1 : 0]; mtx.compose(new THREE.Vector3(x, 0.24 + y, -0.018), q.identity(), new THREE.Vector3(bookW * 0.7, bookW * 0.98, 0.014)); m.setMatrixAt(m.n++, mtx); });
  for (const m of tSets) { m.count = m.n; m.instanceMatrix.needsUpdate = true; }
  addObject('tanyas', tc, { dir: [-0.2, 0.12, 1] });

  // map frame above credenza already placed; now the visitor table: keepsake box, family album, Memórias
  await step(0.86, 'Opening the albums');
  const vt = new THREE.Group(); vt.position.set(1.48, 0, -0.26); vt.rotation.y = -0.08; room.add(vt);
  put(RB(0.92, 0.035, 0.5, 0.008), M.walnut, vt, 0, 0.4225, 0);
  for (const [x, z] of [[-0.42, -0.2], [0.42, -0.2], [-0.42, 0.2], [0.42, 0.2]]) put(CY(0.018, 0.012, 0.405, 12), M.walnut, vt, x, 0.2025, z);
  const VT = 0.44;
  const kb2 = new THREE.Group(); kb2.position.set(-0.22, VT, 0.02); kb2.rotation.y = 0.3; vt.add(kb2);
  const paint = std('#ffffff', { roughness: 0.6, map: noiseTex('#2d8a96', 5, 0.05, 128) });
  put(RB(0.24, 0.085, 0.16, 0.006), paint, kb2, 0, 0.0425, 0);
  const lidPivot = new THREE.Group(); lidPivot.position.set(0, 0.085, -0.082); kb2.add(lidPivot);
  put(RB(0.25, 0.022, 0.168, 0.006), [paint, paint, std('#ffffff', { map: lidTex(), roughness: 0.55 }), paint, paint, paint], lidPivot, 0, 0.011, 0.083);
  const ribbon = put(new THREE.PlaneGeometry(0.018, 0.08), std('#c9343e', { side: THREE.DoubleSide }), kb2, 0.06, 0.06, 0.083); ribbon.rotation.x = 0.2;
  const mem = put(RB(0.15, 0.022, 0.21, 0.004), [pageEdge, std('#8d2f2a'), std('#ffffff', { map: bookCoverTex('#8d2f2a', 'Memórias do Coração', '#f3e9d6', 4), roughness: 0.7 }), std('#8d2f2a'), pageEdge, pageEdge], vt, -0.02, VT + 0.011, 0.09); mem.rotation.y = -0.25;
  addObject('felicidade', kb2, { dir: [-0.3, 0.9, 0.85], size: 0.32 });
  addObject('felicidade', mem, { noView: true });
  onFocus('felicidade', k => { lidPivot.rotation.x = -k * 1.2; });
  const fam = closedAlbum(vt, 0.22, VT, -0.02, 0.12, '#2a3d2c', 'The Alpern Family', 'Children · grandchildren', 64, true, { file: 'haggadah-tzuf-amarim.jpg', x: 330, y: 238, w: 215, h: 300 });
  addObject('family', fam.g, { dir: [-0.2, 1, 0.8] });
  onFocus('family', k => { fam.hinge.rotation.z = k * 2.5; });

  // ---------- dust in the sunlight ----------
  const DUST = 260, dpos = new Float32Array(DUST * 3), dseed = new Float32Array(DUST);
  const dr = rng(5);
  for (let i = 0; i < DUST; i++) {
    const sx = WIN.x0 + dr() * ww, sy = WIN.y0 + 0.15 + dr() * (wh - 0.15), t = 0.1 + dr() * Math.min(2.6, (sy - 0.86) / -beamDir.y);
    dpos[i * 3] = sx + beamDir.x * t; dpos[i * 3 + 1] = sy + beamDir.y * t; dpos[i * 3 + 2] = sz + beamDir.z * t; dseed[i] = dr() * 100;
  }
  const dgeo = new THREE.BufferGeometry(); dgeo.setAttribute('position', new THREE.BufferAttribute(dpos.slice(), 3));
  const dotTex = ctex(32, 32, (g) => { const rg = g.createRadialGradient(16, 16, 0, 16, 16, 16); rg.addColorStop(0, 'rgba(255,255,255,1)'); rg.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = rg; g.fillRect(0, 0, 32, 32); });
  const dust = new THREE.Points(dgeo, new THREE.PointsMaterial({ size: 0.0035, map: dotTex, color: '#ffe7c0', transparent: true, opacity: 0.45, depthWrite: false, blending: THREE.AdditiveBlending }));
  room.add(dust);

  // ---------- the other three walls ----------
  await step(0.88, 'Hanging the photographs');
  const wallPhotos = [], blackMold = std('#161412', { roughness: 0.35 });
  function wallPhoto(key, parent, x, top, w, h, pw, ph, dir, o = {}) {
    const f = hangFrame(x, w, h, { parent, top, pw, ph, mold: o.mold ?? 0.03, depth: 0.028, moldMat: o.moldMat || blackMold, fillet: o.fillet });
    addObject('photo-' + key, f.g, { dir });
    wallPhotos.push([f.photo, photos[key]?.src, pw / ph, photos[key]?.crop]);
    return f;
  }

  // left wall: the lateral file cabinet, and the building above it
  const cab = new THREE.Group(); cab.position.set(MZ - 0.5, 0, 0); leftW.add(cab);
  const CW = 1.6, CD = 0.45, CH = 1.02;
  put(RB(CW, CH - 0.06, CD, 0.008), M.walnut, cab, 0, 0.06 + (CH - 0.06) / 2, CD / 2 + 0.01);
  put(RB(CW + 0.04, 0.035, CD + 0.03, 0.008), M.walnut, cab, 0, CH + 0.0175, CD / 2 + 0.02);
  put(RB(CW - 0.04, 0.06, CD - 0.03, 0.006), M.walnutDark, cab, 0, 0.03, CD / 2);
  const cabLabels = [['Correspondência', '1961–1979'], ['Correspondência', '1980–1999'], ['Correspondência', '2000–'], ['Imprensa', 'recortes'], ['Projetos', 'Felicidade · Lev'], ['Eventos', 'Kinus · jantares']];
  for (let r = 0; r < 3; r++) for (let c = 0; c < 2; c++) {
    const fx = (c - 0.5) * CW / 2, fy = 0.0625 + 0.1525 + (2 - r) * 0.305;
    put(RB(CW / 2 - 0.03, 0.29, 0.02, 0.006), M.walnut2, cab, fx, fy, CD + 0.02);
    put(CY(0.006, 0.006, 0.12, 12), M.oldBrass, cab, fx, fy + 0.06, CD + 0.045).rotation.z = Math.PI / 2;
    for (const ex of [-0.055, 0.055]) put(CY(0.005, 0.005, 0.016, 10), M.oldBrass, cab, fx + ex, fy + 0.06, CD + 0.037).rotation.x = Math.PI / 2;
    put(B(0.12, 0.048, 0.003), M.oldBrass, cab, fx, fy - 0.035, CD + 0.0315);
    put(new THREE.PlaneGeometry(0.106, 0.038), std('#ffffff', { map: labelTex(...cabLabels[r * 2 + c]), roughness: 0.8 }), cab, fx, fy - 0.035, CD + 0.0333);
  }
  [['Shluchim', 'Brasil', '#1f2c46'], ['Kinus', '5760–5779', '#7a1f2b'], ['Suriname', 'Bar Mitzvah', '#25402f'], ['Chanucá', 'praças', '#b8892f'], ['Doações', 'recibos', '#3b2418']].forEach(([t, y, c], i) => {
    const m = std('#ffffff', { map: binderTex(t, y, c), roughness: 0.5 }), g = std(c, { roughness: 0.45 });
    put(RB(0.062, 0.29, 0.24, 0.005), [g, g, g, g, m, g], cab, -0.68 + i * 0.066, CH + 0.035 + 0.145, CD / 2 + 0.06);
  });
  put(B(0.012, 0.16, 0.12), M.oldBrass, cab, -0.68 + 5 * 0.066 - 0.025, CH + 0.115, CD / 2 + 0.1);
  addObject('cabinet', cab, { dir: [1, 0.45, 0], size: 1.2 });
  wallPhoto('facade', leftW, MZ - 0.5, 2.2, 0.7, 0.86, 0.48, 0.6, [1, 0.04, 0], { moldMat: moldM, mold: 0.05, fillet: true });
  wallPhoto('office', leftW, MZ - 0.5 - 0.75, 1.98, 0.54, 0.43, 0.4, 0.29, [1, 0.04, 0]);
  wallPhoto('tanyas', leftW, MZ - 0.5 + 0.75, 1.98, 0.54, 0.43, 0.4, 0.29, [1, 0.04, 0]);
  const wallClock = new THREE.Group(); wallClock.position.set(MZ - 2.45, 1.98, 0); leftW.add(wallClock);
  {
    const rim = put(new THREE.TorusGeometry(0.17, 0.022, 20, 72), M.walnut, wallClock, 0, 0, 0.03);
    put(CY(0.175, 0.175, 0.05, 72), M.walnutDark, wallClock, 0, 0, 0.025).rotation.x = Math.PI / 2;
    put(new THREE.CircleGeometry(0.165, 72), std('#ffffff', { map: clockDialTex(), roughness: 0.6 }), wallClock, 0, 0, 0.0505);
    const glass = put(new THREE.SphereGeometry(0.4, 48, 12, 0, TAU, 0, 0.43), M.glass, wallClock, 0, 0, -0.31); glass.rotation.x = Math.PI / 2; glass.castShadow = false;
    rim.castShadow = true;
  }
  const hand = (len, w, mat, z) => { const h = new THREE.Group(); h.position.z = z; wallClock.add(h); const m = put(B(w, len, 0.002), mat, h, 0, len * 0.38, 0); m.castShadow = false; return h; };
  const blackHand = std('#111', { roughness: 0.4, metalness: 0.3 });
  const hHour = hand(0.13, 0.011, blackHand, 0.054), hMin = hand(0.19, 0.008, blackHand, 0.056), hSec = hand(0.2, 0.003, std('#8a1c22', { roughness: 0.5 }), 0.058);
  put(CY(0.008, 0.008, 0.01, 16), M.oldBrass, wallClock, 0, 0, 0.06).rotation.x = Math.PI / 2;
  let lastSec = -1;
  let spFmt = null; try { spFmt = new Intl.DateTimeFormat('en-GB', { timeZone: 'America/Sao_Paulo', hour: '2-digit', minute: '2-digit', hour12: false }); } catch (e) { }
  function tickClock() {
    const d = new Date(), s = d.getSeconds();
    if (s === lastSec) return; lastSec = s;
    let hh = d.getHours(), mm = d.getMinutes();
    try { const p = spFmt.formatToParts(d); hh = +p.find(x => x.type === 'hour').value; mm = +p.find(x => x.type === 'minute').value; } catch (e) { }
    const m = mm + s / 60, h = (hh % 12) + m / 60;
    hSec.rotation.z = -s / 60 * TAU; hMin.rotation.z = -m / 60 * TAU; hHour.rotation.z = -h / 12 * TAU;
  }
  tickClock();

  // right wall: a gallery of photographs, squared in two rows, and a reading chair
  [['inauguration', 'city-hall', 'curitiba'], ['suriname', 'meeting', 'ceremony']].forEach((row, r) => row.forEach((key, c) => {
    wallPhoto(key, rightW, -0.62 + c * 0.6, 2.06 - r * 0.47, 0.46, 0.37, 0.34, 0.25, [-1, 0.04, 0]);
  }));
  const ac = new THREE.Group(); ac.position.set(1.55, 0, 0.62); ac.rotation.y = -0.6; rightW.add(ac);
  const ox = std('#ffffff', { map: leatherTex('#4a1a17', 41), bumpMap: T.leather, bumpScale: 1, roughness: 0.46 });
  put(RB(0.8, 0.3, 0.78, 0.04, 3), ox, ac, 0, 0.27, 0);
  put(RB(0.6, 0.12, 0.62, 0.05, 3), ox, ac, 0, 0.47, 0.06);
  for (const sx of [-1, 1]) put(RB(0.13, 0.34, 0.8, 0.06, 3), ox, ac, sx * 0.335, 0.57, 0);
  const cback = put(RB(0.8, 0.62, 0.16, 0.06, 3), ox, ac, 0, 0.73, -0.32); cback.rotation.x = -0.1;
  for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) put(new THREE.SphereGeometry(0.009, 12, 8), ox, cback, -0.24 + i * 0.16, -0.02 + j * 0.17, 0.081);
  for (const [x, z] of [[-0.34, -0.33], [0.34, -0.33], [-0.34, 0.33], [0.34, 0.33]]) put(CY(0.022, 0.016, 0.12, 12), M.walnutDark, ac, x, 0.06, z);
  const fl = new THREE.Group(); fl.position.set(0.82, 0, 0.32); rightW.add(fl);
  put(CY(0.13, 0.15, 0.025, 40), M.oldBrass, fl, 0, 0.0125, 0);
  put(CY(0.011, 0.011, 1.45, 16), M.oldBrass, fl, 0, 0.75, 0);
  const flShadeM = std('#efe4cc', { roughness: 0.9, side: THREE.DoubleSide, emissive: '#ffd49a', emissiveIntensity: 0.02 });
  put(CY(0.13, 0.21, 0.28, 48, true), flShadeM, fl, 0, 1.5, 0).castShadow = false;
  const flLight = new THREE.PointLight('#ffcf94', 0, 3.2, 2); flLight.position.set(0, 1.42, 0); fl.add(flLight);

  // front wall: the door, the coat stand, the light switch and his portrait
  const door = new THREE.Group(); door.position.set(2.3, 0, 0); frontW.add(door);
  put(RB(0.86, 2.06, 0.045, 0.004), M.walnut2, door, 0, 1.03, 0.025);
  for (const [px, py, pw, ph] of [[-0.2, 1.52, 0.3, 0.86], [0.2, 1.52, 0.3, 0.86], [-0.2, 0.52, 0.3, 0.74], [0.2, 0.52, 0.3, 0.74]]) put(RB(pw, ph, 0.016, 0.006), M.walnut, door, px, py, 0.054);
  put(RB(1.08, 0.1, 0.035, 0.006), M.trim, door, 0, 2.11, 0.0175);
  for (const sx of [-1, 1]) put(RB(0.1, 2.16, 0.035, 0.006), M.trim, door, sx * 0.48, 1.08, 0.0175);
  put(CY(0.032, 0.032, 0.012, 32), M.brass, door, -0.33, 1.0, 0.053).rotation.x = Math.PI / 2;
  put(new THREE.SphereGeometry(0.027, 24, 16), M.brass, door, -0.33, 1.0, 0.085);
  const sw = new THREE.Group(); sw.position.set(1.72, 1.2, 0); frontW.add(sw);
  put(RB(0.075, 0.12, 0.008, 0.003), M.oldBrass, sw, 0, 0, 0.004);
  const lever = put(RB(0.014, 0.03, 0.014, 0.004), std('#efe6d2', { roughness: 0.4 }), sw, 0, 0, 0.012);
  addObject('switch', sw, { noView: true, pad: 0.06 });
  const coat = new THREE.Group(); coat.position.set(-2.93, 0, FZ - 0.34); coat.rotation.y = -Math.PI / 2; room.add(coat);
  const ebony = std('#1d1713', { map: T.walnut2, roughness: 0.4 });
  put(CY(0.17, 0.2, 0.035, 40), ebony, coat, 0, 0.0175, 0);
  put(CY(0.016, 0.02, 1.8, 20), ebony, coat, 0, 0.92, 0);
  put(new THREE.SphereGeometry(0.03, 20, 14), ebony, coat, 0, 1.83, 0);
  for (let i = 0; i < 4; i++) { const hk = put(new THREE.TorusGeometry(0.04, 0.006, 8, 20, Math.PI), M.oldBrass, coat, Math.cos(i * TAU / 4) * 0.04, 1.7, Math.sin(i * TAU / 4) * 0.04); hk.rotation.set(0, -i * TAU / 4, Math.PI / 2); }
  const felt2 = std('#0f0f11', { roughness: 0.82 });
  const hat = new THREE.Group(); hat.position.set(0, 1.86, 0); hat.rotation.set(0.12, 0.4, -0.08); coat.add(hat);
  const brim = put(CY(0.17, 0.17, 0.008, 48), felt2, hat, 0, 0, 0); brim.scale.set(1, 1, 0.88);
  const crown = put(new THREE.LatheGeometry([V2(0, 0.135), V2(0.06, 0.128), V2(0.092, 0.11), V2(0.1, 0.07), V2(0.104, 0.02), V2(0.1, 0)], 40), felt2, hat, 0, 0.004, 0); crown.scale.set(1, 1, 0.84);
  put(CY(0.1045, 0.105, 0.026, 40, true), std('#050506', { roughness: 0.3 }), hat, 0, 0.018, 0).scale.set(1, 1, 0.845);
  const coatM = new THREE.MeshPhysicalMaterial({ color: '#ffffff', map: noiseTex('#1e1e23', 61, 0.03, 256), roughness: 0.86, sheen: 1, sheenColor: new THREE.Color('#6a6a78'), sheenRoughness: 0.5, side: THREE.DoubleSide });
  {
    const prof = [[0.255, 0], [0.245, 0.1], [0.22, 0.3], [0.19, 0.5], [0.172, 0.62], [0.178, 0.76], [0.192, 0.88], [0.196, 0.96], [0.178, 1.01], [0.12, 1.055], [0.06, 1.085], [0.032, 1.1]].map(([r, y]) => V2(r, y));
    const geo = new THREE.LatheGeometry(prof, 72), pa = geo.attributes.position, v = new THREE.Vector3();
    for (let i = 0; i < pa.count; i++) {
      v.fromBufferAttribute(pa, i);
      const a = Math.atan2(v.z, v.x), drop = Math.pow(Math.max(0, 1 - v.y / 0.95), 1.4);
      const fold = 1 + drop * (0.07 * Math.sin(a * 7 + 0.6) + 0.035 * Math.sin(a * 13 + 2.1)) + 0.01 * Math.sin(a * 5 + v.y * 9);
      v.x *= fold; v.z *= fold * 0.46;
      pa.setXYZ(i, v.x, v.y, v.z);
    }
    geo.computeVertexNormals();
    put(geo, coatM, coat, 0, 0.62, -0.12);
    for (const sx of [-1, 1]) {
      const sl = put(CY(0.052, 0.068, 0.64, 20, 1, true), coatM, coat, sx * 0.172, 1.33, -0.1);
      sl.rotation.z = sx * 0.06; sl.scale.z = 0.8;
      put(new THREE.SphereGeometry(0.052, 20, 10, 0, TAU, 0, Math.PI / 2), coatM, coat, sx * 0.17, 1.64, -0.1).scale.set(1.1, 0.6, 0.8);
    }
    put(CY(0.05, 0.075, 0.05, 32, 1, true), coatM, coat, 0, 1.705, -0.11).scale.z = 0.6;
  }
  // on the wall facing his desk: his portrait, lit; the sanctuary he built; the street named for Chabad
  wallPhoto('portrait', frontW, -0.45, 2.1, 0.58, 0.68, 0.4, 0.47, [0, 0.04, -1], { moldMat: moldM, mold: 0.045, fillet: true });
  wallPhoto('sanctuary', frontW, 0.66, 1.99, 1.06, 0.5, 0.92, 0.352, [0, 0.04, -1], { moldMat: moldM, mold: 0.04 });
  const pl2 = new THREE.Group(); pl2.position.set(-0.45, 2.16, 0.07); frontW.add(pl2);
  put(CY(0.014, 0.014, 0.28, 24), M.brass, pl2, 0, 0, 0).rotation.z = Math.PI / 2;
  put(CY(0.005, 0.005, 0.07, 10), M.brass, pl2, 0, -0.02, -0.035).rotation.x = Math.PI / 2;
  wallPhoto('rua-chabad', frontW, -1.5, 2.01, 0.66, 0.54, 0.52, 0.4, [0, 0.04, -1]);

  // the ceiling light; with the switch it turns the study to evening
  const pendant = new THREE.Group(); pendant.position.set(0, RH, 2.75); room.add(pendant);
  put(CY(0.09, 0.09, 0.02, 40), M.oldBrass, pendant, 0, -0.01, 0);
  put(CY(0.006, 0.006, 0.56, 12), M.oldBrass, pendant, 0, -0.3, 0);
  put(CY(0.03, 0.05, 0.06, 32), M.oldBrass, pendant, 0, -0.6, 0);
  const globe = put(new THREE.SphereGeometry(0.14, 48, 32), std('#f6efe2', { roughness: 0.35, emissive: '#ffd59a', emissiveIntensity: 0.03 }), pendant, 0, -0.74, 0); globe.castShadow = false;
  addObject('pendant', pendant, { noView: true, pad: 0.04 });
  const globeM = globe.material;
  const pendLight = new THREE.PointLight('#ffcf94', 0, 8, 2); pendLight.position.set(0, RH - 0.8, 2.75); scene.add(pendLight);
  let eveOn = false, eveK = 0;
  const skyDay = sky.material.color.clone(), skyEve = new THREE.Color(0.16, 0.2, 0.36), winDay = winLight.color.clone(), winEve = new THREE.Color('#7f95c8');
  function applyEvening(k) {
    sun.intensity = 3.1 * (1 - k);
    winLight.intensity = 2.2 * (1 - k) + 0.3 * k; winLight.color.copy(winDay).lerp(winEve, k);
    beamMat.uniforms.intensity.value = 0.055 * (1 - k);
    dust.material.opacity = 0.45 * (1 - k);
    sky.material.color.copy(skyDay).lerp(skyEve, k);
    scene.environmentIntensity = 0.3 - 0.13 * k;
    bounce.intensity = 0.9 * (1 - k) + 0.12 * k;
    pendLight.intensity = 2.6 * k; globeM.emissiveIntensity = 0.03 + 2.2 * k;
    flLight.intensity = 1.1 * k; flShadeM.emissiveIntensity = 0.02 + 0.9 * k;
  }
  toggles.switch = toggles.pendant = () => { eveOn = !eveOn; if (eveOn) lampOn = true; lever.rotation.x = eveOn ? 0.4 : -0.4; sfx('click'); };
  lever.rotation.x = -0.4;

  // ---------- photographs, when supplied ----------
  const loader = new THREE.TextureLoader();
  function fitPhoto(mesh, file, aspect, crop) {
    if (!file) return;
    const [ct = 0, cr = 0, cb = 0, cl = 0] = crop || [];
    photoWaits.push(new Promise(res => loader.load(photoBase + file, (t) => {
      t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = ANISO;
      let rx = 1 - cl - cr, ry = 1 - ct - cb, ox = cl, oy = cb;
      const a = (t.image.width * rx) / (t.image.height * ry);
      if (a > aspect) { const k = aspect / a; ox += rx * (1 - k) / 2; rx *= k; } else { const k = a / aspect; oy += ry * (1 - k) / 2; ry *= k; }
      t.repeat.set(rx, ry); t.offset.set(ox, oy);
      mesh.material.map = t; mesh.material.color.set('#ffffff'); mesh.material.needsUpdate = true;
      res();
    }, undefined, res)));
  }
  fitPhoto(wedPhoto, photos.wedding?.src, 0.22 / 0.165);
  fitPhoto(rebbePhoto, photos.rebbe?.src, 0.37 / 0.247, photos.rebbe?.crop);
  fitPhoto(yaelPhoto, photos.yael?.src, 0.13 / 0.17);
  for (const [m, f, asp, cr] of wallPhotos) fitPhoto(m, f, asp, cr);

  // ---------- post-processing ----------
  await step(0.93, 'Letting the light in');
  let composer = null, gtao = null, bloom = null, finish = null;
  try {
    const rt = new THREE.WebGLRenderTarget(innerWidth * DPR, innerHeight * DPR, { type: THREE.HalfFloatType, samples: DPR > 1.3 ? 2 : 4 });
    composer = new EffectComposer(renderer, rt);
    composer.setPixelRatio(DPR); composer.setSize(innerWidth, innerHeight);
    composer.addPass(new RenderPass(scene, camera));
    gtao = new GTAOPass(scene, camera, innerWidth, innerHeight);
    gtao.updateGtaoMaterial({ radius: 0.18, distanceExponent: 1.2, thickness: 1.2, scale: 1.1, samples: PHONE ? 8 : 16 });
    gtao.blendIntensity = 0.9;
    if (typeof gtao.overrideVisibility === 'function') {
      const ov = gtao.overrideVisibility.bind(gtao);
      gtao.overrideVisibility = function () { ov(); for (const o of noAO) o.visible = false; dust.visible = false; };
    }
    composer.addPass(gtao);
    bloom = new UnrealBloomPass(new THREE.Vector2(innerWidth, innerHeight), 0.22, 0.65, 0.95);
    composer.addPass(bloom);
    composer.addPass(new OutputPass());
    finish = new ShaderPass(FinishShader);
    composer.addPass(finish);
  } catch (e) { console.warn('Post-processing unavailable', e); composer = null; }

  // ---------- iMac screen ----------
  let screenInfo = null;
  function drawScreen(t) {
    const g = scr.getContext('2d'), w = scr.width, h = scr.height;
    const wp = g.createLinearGradient(0, 0, w, h); wp.addColorStop(0, '#355a7c'); wp.addColorStop(0.55, '#7e8fa0'); wp.addColorStop(1, '#d1a275');
    g.fillStyle = wp; g.fillRect(0, 0, w, h);
    g.fillStyle = 'rgba(246,246,246,.82)'; g.fillRect(0, 0, w, 22);
    g.fillStyle = '#222'; g.font = `600 13px ${SANS}`; g.textAlign = 'left'; g.fillText('QuickTime Player    File    Edit    View    Window', 18, 15);
    g.textAlign = 'right'; g.fillText('Histórias com o Rebe', w - 18, 15);
    const X = 96, Y = 48, W = w - 192, H = h - 132;
    g.save(); g.shadowColor = 'rgba(0,0,0,.45)'; g.shadowBlur = 26; g.shadowOffsetY = 10;
    g.fillStyle = '#0f1512'; roundRect(g, X, Y, W, H, 12); g.fill(); g.restore();
    g.save(); roundRect(g, X, Y, W, H, 12); g.clip();
    const slide = screenInfo ? null : loop[Math.floor(t / 5) % loop.length];
    const local = screenInfo ? 0.5 : (t % 5) / 5;
    const [big, small] = screenInfo ? [screenInfo.era, screenInfo.title] : slide;
    const bg = g.createRadialGradient(X + W * 0.4, Y + H * 0.4, 20, X + W / 2, Y + H / 2, W * 0.7);
    bg.addColorStop(0, '#22382c'); bg.addColorStop(1, '#0c1410'); g.fillStyle = bg; g.fillRect(X, Y, W, H);
    const fade = screenInfo ? 1 : Math.min(1, local * 5, (1 - local) * 5);
    const zoom = 1 + local * 0.06;
    g.globalAlpha = fade;
    g.translate(X + W / 2, Y + H / 2); g.scale(zoom, zoom);
    g.textAlign = 'center'; g.fillStyle = '#d9b158'; g.font = `700 ${big.length > 6 ? 88 : 150}px ${SERIF}`; g.fillText(big, 0, 20);
    g.fillStyle = '#efe8da'; g.font = `500 34px ${SANS}`; g.fillText(small, 0, 82);
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1;
    g.fillStyle = 'rgba(0,0,0,.45)'; roundRect(g, X + W / 2 - 200, Y + H - 62, 400, 42, 10); g.fill();
    g.fillStyle = '#fff'; g.beginPath(); g.moveTo(X + W / 2 - 180, Y + H - 50); g.lineTo(X + W / 2 - 166, Y + H - 41); g.lineTo(X + W / 2 - 180, Y + H - 32); g.fill();
    g.fillStyle = 'rgba(255,255,255,.3)'; g.fillRect(X + W / 2 - 150, Y + H - 43, 300, 4);
    const prog = screenInfo ? 0.5 : ((t / 5) % loop.length) / loop.length;
    g.fillStyle = '#fff'; g.fillRect(X + W / 2 - 150, Y + H - 43, 300 * prog, 4);
    g.restore();
    g.fillStyle = '#d0d0d0'; roundRect(g, X, Y, W, 26, 12); g.fill(); g.fillRect(X, Y + 13, W, 13);
    [['#ff5f57', 0], ['#febc2e', 1], ['#28c840', 2]].forEach(([c, i]) => { g.fillStyle = c; g.beginPath(); g.arc(X + 18 + i * 20, Y + 13, 6, 0, TAU); g.fill(); });
    g.fillStyle = '#333'; g.font = `600 13px ${SANS}`; g.textAlign = 'center'; g.fillText('Rabbi Shabsi Alpern — a life of shlichus.mov', X + W / 2, Y + 18);
    g.fillStyle = 'rgba(255,255,255,.35)'; roundRect(g, w / 2 - 170, h - 58, 340, 48, 14); g.fill();
    ['#3d7bd9', '#e3a52f', '#58a55c', '#c94c4c', '#7a5bc4', '#e0e0e0'].forEach((c, i) => { g.fillStyle = c; roundRect(g, w / 2 - 150 + i * 52, h - 50, 40, 34, 9); g.fill(); });
    scrTex.needsUpdate = true;
  }

  // ---------- camera ----------
  const camPos = new THREE.Vector3(0, 2.2, 6.2), camTarget = new THREE.Vector3(0, 1.1, -1);
  let tw = null, focusedId = null;
  let mode = { kind: 'home', id: null, side: 'none', frac: 0 };
  const par = new THREE.Vector2(), parT = new THREE.Vector2();
  const ease = k => k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;

  let baseFov = 40, zoom = 1, zoomT = 1, manual = false;
  function fitFov() {
    const a = camera.aspect;
    baseFov = a >= 1.25 ? 40 : Math.min(62, 40 + (1.25 - a) * 30);
    camera.fov = baseFov * zoom;
    camera.updateProjectionMatrix();
  }
  function shiftFor(pos, target, dist, side, frac) {
    const fov = THREE.MathUtils.degToRad(baseFov);
    const fwd = target.clone().sub(pos).normalize();
    const right = new THREE.Vector3().crossVectors(fwd, UP).normalize();
    const up = new THREE.Vector3().crossVectors(right, fwd);
    const visH = 2 * dist * Math.tan(fov / 2), visW = visH * camera.aspect;
    const s = new THREE.Vector3();
    if (side === 'right') s.copy(right).multiplyScalar(visW * frac / 2);
    if (side === 'bottom') s.copy(up).multiplyScalar(-visH * frac / 2);
    pos.add(s); target.add(s);
  }
  function homeView(side, frac) {
    const fov = THREE.MathUtils.degToRad(baseFov), a = camera.aspect, tf = Math.tan(fov / 2);
    const target = new THREE.Vector3(-0.05, 1.14, -1.05);
    const dir = new THREE.Vector3(0, 0.13, 1).normalize();
    const needW = THREE.MathUtils.clamp(1.25 + (a - 0.6) * 0.95, 1.25, 2.25), availW = side === 'right' ? 1 - frac : 1, availH = side === 'bottom' ? 1 - frac : 1;
    const dist = Math.max(1.05 / (tf * availH), needW / (tf * a * availW));
    const pos = target.clone().addScaledVector(dir, Math.min(dist, (FZ - 0.35 - target.z) / dir.z));
    shiftFor(pos, target, dist, side, frac);
    return { pos, target };
  }
  function objView(id, side, frac) {
    const v = views[id];
    const fov = THREE.MathUtils.degToRad(baseFov), a = camera.aspect, tf = Math.tan(fov / 2);
    const half = v.size * 0.62;
    const availW = side === 'right' ? 1 - frac : 1, availH = side === 'bottom' ? 1 - frac : 1;
    const dist = Math.max(0.32, half / (tf * availH), half / (tf * a * availW));
    const target = (v.fixed || v.root.localToWorld(v.local.clone())), pos = target.clone().addScaledVector(v.dir, dist);
    shiftFor(pos, target, dist, side, frac);
    return { pos, target };
  }
  function apply(instant, dur = 1.5) {
    const v = mode.kind === 'obj' && views[mode.id] ? objView(mode.id, mode.side, mode.frac) : mode.kind === 'pose' ? { pos: mode.pose.pos.clone(), target: mode.pose.target.clone() } : homeView(mode.side, mode.frac);
    zoomT = 1;
    if (instant || reduced) { camPos.copy(v.pos); camTarget.copy(v.target); tw = null; return; }
    tw = { p0: camPos.clone(), t0: camTarget.clone(), p1: v.pos, t1: v.target, k: 0, dur, arc: Math.min(0.35, camPos.distanceTo(v.pos) * 0.08) };
  }

  // ---------- picking ----------
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
  let ptr = null, hoverId = null, hoverCb = () => {}, pickCb = () => {}, toggleCb = () => {};
  const noPick = new Set(noAO);
  function pickAt(x, y) {
    const r = canvas.getBoundingClientRect();
    ndc.set((x - r.left) / r.width * 2 - 1, -((y - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    let proxyId = null;
    for (const h of ray.intersectObject(room, true)) {
      const o = h.object;
      if (!o.isMesh || noPick.has(o) || o.userData.noPick || o === sky) continue;
      if (o.userData.proxy) { proxyId ||= o.userData.id; continue; }
      return o.userData.pid || proxyId;
    }
    return proxyId;
  }
  function sfx(kind) {
    try {
      actx ||= new (window.AudioContext || window.webkitAudioContext)();
      const t = actx.currentTime, out = actx.createGain(); out.connect(actx.destination);
      if (kind === 'coin') {
        for (const [f, d] of [[2637, 0.5], [3951, 0.56]]) { const o = actx.createOscillator(), g = actx.createGain(); o.frequency.value = f; g.gain.setValueAtTime(0, t + d); g.gain.linearRampToValueAtTime(0.05, t + d + 0.005); g.gain.exponentialRampToValueAtTime(0.0001, t + d + 0.45); o.connect(g).connect(out); o.start(t + d); o.stop(t + d + 0.5); }
        return;
      }
      const len = kind === 'drawer' ? 0.35 : 0.03, buf = actx.createBuffer(1, Math.ceil(actx.sampleRate * len), actx.sampleRate), d = buf.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
      const src = actx.createBufferSource(), f = actx.createBiquadFilter(), g = actx.createGain();
      src.buffer = buf; f.type = kind === 'drawer' ? 'lowpass' : 'bandpass'; f.frequency.value = kind === 'drawer' ? 500 : 2200;
      g.gain.value = kind === 'drawer' ? 0.12 : 0.25; src.connect(f).connect(g).connect(out); src.start(t);
    } catch { /* sound is optional */ }
  }
  let actx = null;
  function drawerView(d) {
    const c = d.g.parent.localToWorld(new THREE.Vector3(d.px, d.dy - 0.03, -0.692 + 0.33 - 0.13));
    const dir = new THREE.Vector3(...(d.low ? [0, 0.8, 1] : [0, 1, 0.55])).normalize();
    return { pos: c.clone().addScaledVector(dir, d.low ? 0.62 : 0.52), target: c };
  }
  function toggleDrawer(id, force) {
    const d = drawers[id];
    d.open = typeof force === 'boolean' ? force : !d.open;
    sfx('drawer');
    if (!d.open) return;
    for (const k in drawers) if (k !== id) drawers[k].open = false;
    const v = drawerView(d);
    mode = { kind: 'pose', id: null, side: 'none', frac: 0, pose: v }; focusedId = null;
    tw = { p0: camPos.clone(), t0: camTarget.clone(), p1: v.pos, t1: v.target, k: 0, dur: 1.2, arc: 0.05 };
  }
  // ---------- looking around ----------
  const touches = new Map(), lookQ = new THREE.Vector2(), keys = new Set();
  let down = null, lastXY = null, dragged = false, pinch = 0, ptrDirty = true;
  canvas.style.touchAction = 'none';
  function lookBy(dyaw, dpitch) {
    const d = camTarget.clone().sub(camPos), len = d.length(), dist = Math.max(0.5, len);
    let yaw = Math.atan2(d.x, d.z), pitch = Math.asin(THREE.MathUtils.clamp(d.y / len, -1, 1));
    yaw += dyaw; pitch = THREE.MathUtils.clamp(pitch + dpitch, -1.25, 1.2);
    camTarget.set(camPos.x + Math.sin(yaw) * Math.cos(pitch) * dist, camPos.y + Math.sin(pitch) * dist, camPos.z + Math.cos(yaw) * Math.cos(pitch) * dist);
  }
  function goManual() { manual = true; tw = null; }
  canvas.addEventListener('pointerdown', e => {
    touches.set(e.pointerId, [e.clientX, e.clientY]);
    if (touches.size === 1) { down = [e.clientX, e.clientY]; lastXY = [e.clientX, e.clientY]; dragged = false; }
    else if (touches.size === 2) { const [a, b] = [...touches.values()]; pinch = Math.hypot(a[0] - b[0], a[1] - b[1]); dragged = true; }
    try { canvas.setPointerCapture(e.pointerId); } catch { /* not needed */ }
  });
  canvas.addEventListener('pointermove', e => {
    ptr = e; ptrDirty = true;
    parT.set(e.clientX / innerWidth * 2 - 1, e.clientY / innerHeight * 2 - 1);
    if (!touches.has(e.pointerId)) return;
    touches.set(e.pointerId, [e.clientX, e.clientY]);
    if (touches.size === 2) {
      const [a, b] = [...touches.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]);
      if (pinch > 0 && canMove()) zoomT = THREE.MathUtils.clamp(zoomT * pinch / d, 0.45, 1.15);
      pinch = d; return;
    }
    const dx = e.clientX - lastXY[0], dy = e.clientY - lastXY[1]; lastXY = [e.clientX, e.clientY];
    if (!dragged && Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 6) { dragged = true; canvas.classList.add('grabbing'); hoverCb(null); }
    if (dragged && canMove()) { const k = 0.0042 * (camera.fov / 40); lookQ.x += dx * k; lookQ.y += dy * k; goManual(); }
  });
  const lift = e => { touches.delete(e.pointerId); if (!touches.size) canvas.classList.remove('grabbing'); };
  canvas.addEventListener('pointerup', lift); canvas.addEventListener('pointercancel', lift);
  canvas.addEventListener('pointerleave', () => { ptr = null; if (hoverId) { hoverId = null; hoverCb(null); } });
  canvas.addEventListener('wheel', e => {
    if (!canMove()) return;
    e.preventDefault();
    zoomT = THREE.MathUtils.clamp(zoomT * Math.exp(e.deltaY * 0.0011), 0.45, 1.15);
  }, { passive: false });
  addEventListener('keydown', e => {
    if (e.target.closest?.('input, textarea') || e.metaKey || e.ctrlKey || e.altKey) return;
    const k = e.key.toLowerCase();
    if (!['arrowleft', 'arrowright', 'arrowup', 'arrowdown', 'w', 'a', 's', 'd'].includes(k)) return;
    if (k.startsWith('arrow') && !arrowsFree()) return;
    if (!canMove()) return;
    keys.add(k); if (k.startsWith('arrow')) e.preventDefault();
  });
  addEventListener('keyup', e => keys.delete(e.key.toLowerCase()));
  addEventListener('blur', () => keys.clear());
  canvas.addEventListener('click', e => {
    if (dragged) return;
    const id = pickAt(e.clientX, e.clientY);
    if (id && toggles[id]) { toggles[id](); toggleCb(id); }
    else pickCb(id || null);
  });

  // ---------- loop ----------
  const hlColor = new THREE.Color('#ffd49a');
  const hlAmt = {};
  let last = performance.now(), t0 = last, frames = 0, degraded = 0, lastScreen = 0;
  const perf = { t: 0, n: 0 };
  renderer.shadowMap.needsUpdate = true;
  drawScreen(0);
  applyLamp(1);

  function tick(now) {
    if (lost) { last = now; requestAnimationFrame(tick); return; }
    const rawDt = (now - last) / 1000, dt = Math.min(0.05, rawDt); last = now;
    const t = (now - t0) / 1000;
    if (tw) {
      tw.k = Math.min(1, tw.k + dt / tw.dur);
      const k = ease(tw.k);
      camPos.lerpVectors(tw.p0, tw.p1, k); camTarget.lerpVectors(tw.t0, tw.t1, k);
      camPos.y += Math.sin(Math.PI * k) * tw.arc;
      if (tw.k >= 1) tw = null;
    }
    if (lookQ.x || lookQ.y) {
      const f = reduced ? 1 : Math.min(1, dt * 18);
      lookBy(lookQ.x * f, lookQ.y * f); lookQ.multiplyScalar(1 - f);
      if (Math.abs(lookQ.x) + Math.abs(lookQ.y) < 1e-5) lookQ.set(0, 0);
      ptrDirty = true;
    }
    const turn = (keys.has('arrowleft') || keys.has('a') ? 1 : 0) - (keys.has('arrowright') || keys.has('d') ? 1 : 0);
    const tilt = (keys.has('arrowup') || keys.has('w') ? 1 : 0) - (keys.has('arrowdown') || keys.has('s') ? 1 : 0);
    if (turn || tilt) { lookBy(turn * dt * 1.3, tilt * dt * 0.8); goManual(); ptrDirty = true; }
    if (Math.abs(zoomT - zoom) > 1e-4) {
      zoom += (zoomT - zoom) * Math.min(1, dt * 9); if (Math.abs(zoomT - zoom) < 1e-4) zoom = zoomT;
      camera.fov = baseFov * zoom; camera.updateProjectionMatrix(); ptrDirty = true;
    }
    const pf = manual ? 0 : mode.kind === 'home' && mode.side === 'none' ? 1 : 0.25;
    par.lerp(parT, Math.min(1, dt * 2.5));
    const breathe = reduced ? 0 : Math.sin(t * 0.5) * 0.006;
    camera.position.copy(camPos);
    camera.position.x += par.x * 0.14 * pf;
    camera.position.y += -par.y * 0.07 * pf + breathe;
    camera.lookAt(camTarget);
    const moving0 = !!tw;
    tickClock();

    if (ptr && ptr.pointerType === 'mouse' && !touches.size && (ptrDirty || tw || moving0)) {
      ptrDirty = false;
      const id = pickAt(ptr.clientX, ptr.clientY);
      if (id !== hoverId) { hoverId = id; canvas.style.cursor = id ? 'pointer' : ''; }
      const dl = id === 'switch' || id === 'pendant' ? (eveOn ? 'Light switch · back to daylight' : 'Light switch · evening') : id === 'lamp' ? `Desk lamp · switch ${lampOn ? 'off' : 'on'}` : drawers[id] ? `Drawer · ${drawers[id].name} · ${drawers[id].open ? 'close' : 'open'}` : id === 'pushka' && coins ? `Tzedakah box · ${coins} coin${coins > 1 ? 's' : ''} given` : null;
      hoverCb(id, dl || labels[id], ptr.clientX, ptr.clientY);
    }
    for (const id in hl) {
      const tgt = id === hoverId && id !== focusedId ? 1 : 0;
      const a = hlAmt[id] = (hlAmt[id] || 0) + (tgt - (hlAmt[id] || 0)) * Math.min(1, dt * 8);
      if (a < 0.001 && tgt === 0 && !hl[id]._dirty) continue;
      hl[id]._dirty = a > 0.001;
      for (const m of hl[id]) m.emissive.copy(m.userData.base).lerp(hlColor, a * 0.16);
    }
    let moving = false;
    for (const an of animators) {
      const tgt = an.id === focusedId ? 1 : 0;
      if (Math.abs(tgt - an.k) < 0.0005) continue;
      an.k += (tgt - an.k) * Math.min(1, dt * (reduced ? 30 : 2.6));
      if (Math.abs(tgt - an.k) < 0.0005) an.k = tgt;
      an.fn(ease(an.k)); moving = true;
    }
    const lt = lampOn ? 1 : 0;
    if (lampK !== lt) { lampK += (lt - lampK) * Math.min(1, dt * 14); if (Math.abs(lt - lampK) < 0.002) lampK = lt; applyLamp(lampK); }
    for (const id in drawers) {
      const d = drawers[id], dt2 = d.open ? 1 : 0;
      if (d.k === dt2) continue;
      d.k += (dt2 - d.k) * Math.min(1, dt * (reduced ? 30 : 5)); if (Math.abs(dt2 - d.k) < 0.001) d.k = dt2;
      d.g.position.z = -0.692 + ease(d.k) * (d.low ? 0.36 : 0.33); moving = true;
    }
    const et = eveOn ? 1 : 0;
    if (eveK !== et) { eveK += (et - eveK) * Math.min(1, dt * 2.2); if (Math.abs(et - eveK) < 0.002) eveK = et; applyEvening(eveK); }
    if (coinT >= 0) {
      coinT += dt; const ck = Math.min(1, coinT / 0.55);
      coin.position.y = 0.16 - ck * ck * 0.075; coin.rotation.y = ck * 2;
      if (ck >= 1) { coin.visible = false; coinT = -1; coins++; }
    }
    if (moving) renderer.shadowMap.needsUpdate = true;
    if (!reduced) {
      const p = dgeo.attributes.position.array;
      for (let i = 0; i < DUST; i++) {
        const s = dseed[i];
        p[i * 3] = dpos[i * 3] + Math.sin(t * 0.13 + s) * 0.05;
        p[i * 3 + 1] = dpos[i * 3 + 1] + Math.sin(t * 0.09 + s * 1.7) * 0.06 + Math.sin(t * 0.021 + s * 2.3) * 0.07; // slow drift, no jumps
        p[i * 3 + 2] = dpos[i * 3 + 2] + Math.cos(t * 0.11 + s * 0.6) * 0.05;
      }
      dgeo.attributes.position.needsUpdate = true;
      beamMat.uniforms.time.value = t;
    }
    if (now - lastScreen > 50) { drawScreen(t); lastScreen = now; }
    if (composer) { finish.uniforms.time.value = t; composer.render(); } else renderer.render(scene, camera);

    // Adapt quality to the device: measure only while the page is really on screen.
    frames++;
    if (degraded < 2 && frames > 45 && document.visibilityState === 'visible' && rawDt < 0.25) {
      perf.t += rawDt; perf.n++;
      if (perf.n >= 90) {
        const avg = perf.t / perf.n; perf.t = 0; perf.n = 0;
        if (avg > 0.034) {
          degraded++;
          if (degraded === 1) { DPR = Math.min(DPR, 1); renderer.setPixelRatio(DPR); composer?.setPixelRatio(DPR); gtao?.updateGtaoMaterial({ samples: 8 }); resize(); }
          else { if (gtao) gtao.enabled = false; if (bloom) bloom.enabled = false; }
        } else degraded = 2;
      }
    }
    requestAnimationFrame(tick);
  }

  function resize() {
    const w = innerWidth, h = innerHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h; fitFov();
    if (composer) composer.setSize(w, h);
    if (!(manual && mode.kind !== 'obj')) apply(true);
  }
  addEventListener('resize', resize);

  camera.aspect = innerWidth / innerHeight; fitFov();
  if (/[?&]debug/.test(location.search)) window.__dbg = { PHONE, THREE, scene, camera, renderer, sun, composer, gtao, bloom, views, camPos, camTarget, toggles, drawers, pickAt, room, get degraded() { return degraded; }, get eve() { return eveK; }, get lamp() { return lampK; } };
  await step(0.94, 'Framing the photographs');
  await Promise.race([Promise.allSettled(photoWaits), new Promise(r => setTimeout(r, 6000))]);
  await step(0.95, 'Preparing the textures');
  const texs = new Set();
  scene.traverse(o => { const ms = o.material ? (Array.isArray(o.material) ? o.material : [o.material]) : []; for (const m of ms) for (const k of ['map', 'bumpMap', 'alphaMap']) if (m[k]) texs.add(m[k]); });
  let ti = 0;
  for (const tx of texs) { renderer.initTexture(tx); if (++ti % 10 === 0) await step(0.95 + 0.03 * ti / texs.size, 'Preparing the textures'); }
  await step(0.985, 'Warming up the lights');
  apply(true);
  if (DEBUG) window.__loadLog.push(['compile start', Math.round(performance.now())]);
  try { if (renderer.compileAsync) await renderer.compileAsync(scene, camera); } catch { /* compiled on the first frame instead */ }
  if (DEBUG) window.__loadLog.push(['compiled', Math.round(performance.now())]);
  camera.position.copy(camPos); camera.lookAt(camTarget);
  renderer.shadowMap.needsUpdate = true;
  if (composer) composer.render(); else renderer.render(scene, camera);
  await step(1, 'Ready');

  return {
    start(intro = true) {
      // Wait just outside the room; the first home() flies in.
      apply(true);
      if (intro && !reduced) { camPos.add(new THREE.Vector3(0.45, 0.3, 0.5)); camPos.z = Math.min(camPos.z, FZ - 0.3); camTarget.y -= 0.08; }
      requestAnimationFrame(tick);
    },
    focus(id, side = 'none', frac = 0) {
      const back = mode.kind === 'pose' ? mode.pose : (mode.back || (manual && mode.kind !== 'obj' ? { pos: camPos.clone(), target: camTarget.clone() } : null));
      if (drawerOf[id]) { const d = drawers[drawerOf[id]]; if (!d.open) { d.open = true; sfx('drawer'); } }
      mode = views[id] ? { kind: 'obj', id, side, frac, back } : { kind: 'home', id: null, side, frac };
      focusedId = views[id] ? id : null;
      apply(false);
    },
    home(side = 'none', frac = 0, dur = 1.5) { const b = side === 'none' && mode.back; mode = b ? { kind: 'pose', id: null, side, frac, pose: b } : { kind: 'home', id: null, side, frac }; if (!b) for (const k in drawers) drawers[k].open = false; focusedId = null; apply(false, dur); },
    reframe(side, frac) { mode.side = side; mode.frac = frac; apply(false, 0.6); },
    setScreen(info) { screenInfo = info; drawScreen(0); },
    setMapStops(ids) { mapCtl.draw(ids); },
    onHover(fn) { hoverCb = fn; },
    onPick(fn) { pickCb = fn; },
    onToggle(fn) { toggleCb = fn; },
    reset() { mode = { kind: 'home', id: null, side: 'none', frac: 0 }; manual = false; focusedId = null; for (const k in drawers) drawers[k].open = false; apply(false, 1.4); },
    has(id) { return !!views[id]; },
  };
}
