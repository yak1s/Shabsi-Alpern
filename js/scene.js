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
import { CSS3DRenderer, CSS3DObject } from 'three/addons/renderers/CSS3DRenderer.js';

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

// coastlines, coarse, for the map on the wall and the award of the Americas
const LAND = [
  [[-168, 65], [-140, 70], [-120, 70], [-95, 72], [-80, 73], [-62, 66], [-55, 52], [-66, 45], [-70, 42], [-76, 38], [-81, 31], [-80, 25], [-82, 28], [-84, 30], [-90, 29], [-97, 27], [-97, 22], [-92, 18], [-88, 21], [-87, 15], [-83, 10], [-79, 8], [-82, 8], [-86, 12], [-92, 14], [-96, 16], [-105, 20], [-110, 24], [-112, 30], [-117, 32], [-121, 36], [-124, 42], [-124, 48], [-130, 55], [-140, 60], [-152, 59], [-162, 60]],
  [[-79, 8], [-72, 12], [-62, 10], [-52, 5], [-50, 0], [-44, -2], [-35, -5], [-35, -9], [-39, -15], [-40, -21], [-44, -23], [-48, -26], [-53, -33], [-58, -35], [-57, -38], [-62, -39], [-65, -42], [-66, -47], [-68, -51], [-69, -55], [-72, -53], [-74, -48], [-74, -42], [-73, -37], [-71, -30], [-70, -20], [-75, -15], [-80, -6], [-81, -3], [-80, 1], [-77, 4], [-78, 7]],
  [[-10, 36], [-9, 43], [-2, 44], [-5, 48], [-1, 49], [4, 52], [8, 54], [9, 57], [11, 59], [5, 59], [5, 62], [14, 67], [20, 70], [28, 71], [40, 68], [55, 68], [55, 45], [40, 45], [30, 46], [28, 41], [26, 38], [22, 37], [20, 40], [16, 38], [12, 44], [8, 44], [3, 43], [0, 38], [-5, 36]],
  [[-5, 50], [1, 51], [2, 53], [-1, 55], [-2, 58], [-5, 58], [-6, 56], [-5, 54], [-3, 53]],
  [[-17, 15], [-17, 21], [-13, 28], [-9, 32], [-5, 36], [10, 37], [11, 33], [20, 31], [32, 31], [35, 28], [43, 12], [51, 12], [48, 5], [40, -3], [40, -11], [35, -20], [33, -26], [28, -33], [20, -35], [18, -32], [12, -18], [13, -10], [9, -2], [9, 4], [4, 6], [-4, 5], [-8, 4], [-13, 8]],
  [[-50, 60], [-44, 60], [-40, 65], [-22, 70], [-20, 77], [-35, 83], [-60, 82], [-70, 78], [-55, 69]],
  [[-130, -72], [-75, -72], [-62, -65], [-57, -63.4], [-59, -66], [-63, -70], [-40, -75], [0, -70], [60, -68], [60, -90], [-130, -90]],
];
const AMERICAS = LAND.slice(0, 2);
const BRAZIL = [[-51.6, 4.2], [-50.4, 1.9], [-49.9, 1.0], [-50.6, -0.2], [-48.4, -0.8], [-47.0, -0.7], [-44.6, -1.6], [-44.3, -2.6], [-42.0, -2.8], [-39.9, -2.9], [-38.4, -3.7], [-37.1, -4.9], [-35.3, -5.3], [-34.8, -7.2], [-35.1, -9.0], [-36.4, -10.5], [-37.6, -12.0], [-38.5, -13.0], [-39.0, -15.0], [-39.0, -17.8], [-39.7, -19.6], [-40.9, -21.6], [-42.0, -22.9], [-43.2, -23.0], [-44.7, -23.4], [-46.3, -24.0], [-47.9, -25.0], [-48.6, -26.4], [-48.7, -28.4], [-49.8, -29.4], [-51.0, -31.0], [-52.2, -32.3], [-53.4, -33.7], [-53.6, -32.6], [-55.4, -31.0], [-57.6, -30.2], [-55.8, -28.2], [-54.6, -27.4], [-53.8, -26.4], [-54.6, -25.6], [-54.3, -24.0], [-55.4, -23.9], [-55.8, -22.3], [-57.8, -22.1], [-58.0, -20.2], [-58.2, -17.5], [-58.4, -16.3], [-60.2, -16.2], [-60.5, -13.9], [-62.3, -13.0], [-63.9, -12.5], [-65.3, -11.0], [-65.4, -9.8], [-66.6, -9.9], [-68.0, -10.7], [-69.6, -11.0], [-70.6, -9.5], [-72.2, -10.0], [-73.0, -9.2], [-73.9, -7.4], [-73.0, -6.6], [-72.9, -5.2], [-70.6, -4.2], [-69.9, -4.2], [-69.4, -1.1], [-69.8, 0.6], [-69.3, 1.1], [-67.3, 2.0], [-66.9, 1.2], [-65.5, 0.8], [-64.0, 1.6], [-63.4, 2.2], [-64.0, 4.0], [-62.8, 4.0], [-61.4, 4.4], [-60.7, 5.2], [-59.9, 4.0], [-59.8, 2.9], [-59.6, 1.8], [-58.0, 1.5], [-56.5, 1.9], [-55.0, 2.3], [-54.0, 2.2], [-52.9, 2.2]];

// The route map on the front wall. Every stop is numbered in the order of the journey and labelled with its
// years; the family's moves are drawn as one bold line with arrows, his journeys from São Paulo dashed.
// Choosing a stop lights it and opens a card with what happened there.
function makeMap(stops) {
  const c = document.createElement('canvas'); c.width = 2048; c.height = 1331;
  const g = c.getContext('2d');
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = ANISO;
  const L0 = -125, L1 = 55, T = 72, BT = -72;
  const P = (lon, lat) => [(lon - L0) / (L1 - L0) * c.width, (T - lat) / (T - BT) * c.height];
  const at = Object.fromEntries(stops.map(s => [s.id, s]));
  const num = Object.fromEntries(stops.map((s, i) => [s.id, i + 1]));
  // where each label card sits, relative to its point (the three American towns are close together)
  const place = { dokshitz: [-40, 60], cincinnati: [-300, 70], worcester: [70, -130], brooklyn: [150, 40], rio: [70, -20], saopaulo: [-330, 60], suriname: [90, -40], antarctica: [80, -50] };
  const route = [['dokshitz', 'cincinnati'], ['cincinnati', 'worcester'], ['worcester', 'brooklyn'], ['brooklyn', 'rio'], ['rio', 'saopaulo']];
  const trips = [['saopaulo', 'suriname'], ['saopaulo', 'antarctica']];
  const INK = '#2b2014', RED = '#8a1f2c', GOLD = '#b8892f', PAPER = 'rgba(247,241,226,.95)';
  function curve(a, b, bulge) {
    const [x1, y1] = P(at[a].lon, at[a].lat), [x2, y2] = P(at[b].lon, at[b].lat);
    const dx = x2 - x1, dy = y2 - y1, len = Math.hypot(dx, dy), k = Math.min(180, len * bulge);
    return [x1, y1, (x1 + x2) / 2 - dy / len * k, (y1 + y2) / 2 + dx / len * k, x2, y2];
  }
  function arc(a, b, bulge, lit, dashed) {
    const [x1, y1, qx, qy, x2, y2] = curve(a, b, bulge);
    g.lineCap = 'round';
    if (lit && !dashed) { g.strokeStyle = 'rgba(247,241,226,.8)'; g.lineWidth = 12; g.beginPath(); g.moveTo(x1, y1); g.quadraticCurveTo(qx, qy, x2, y2); g.stroke(); }
    g.strokeStyle = lit ? RED : 'rgba(90,70,50,.35)'; g.lineWidth = lit ? (dashed ? 4.5 : 6.5) : 3;
    g.setLineDash(dashed ? [14, 12] : []);
    g.beginPath(); g.moveTo(x1, y1); g.quadraticCurveTo(qx, qy, x2, y2); g.stroke(); g.setLineDash([]);
    // an arrow just past the middle, pointing the way they went
    const t = 0.56, bx = (1 - t) * (1 - t) * x1 + 2 * (1 - t) * t * qx + t * t * x2, by = (1 - t) * (1 - t) * y1 + 2 * (1 - t) * t * qy + t * t * y2;
    const tx = 2 * (1 - t) * (qx - x1) + 2 * t * (x2 - qx), ty = 2 * (1 - t) * (qy - y1) + 2 * t * (y2 - qy), ang = Math.atan2(ty, tx), s = lit ? 20 : 13;
    g.fillStyle = lit ? RED : 'rgba(90,70,50,.4)';
    g.beginPath(); g.moveTo(bx + Math.cos(ang) * s, by + Math.sin(ang) * s); g.lineTo(bx + Math.cos(ang + 2.5) * s, by + Math.sin(ang + 2.5) * s); g.lineTo(bx + Math.cos(ang - 2.5) * s, by + Math.sin(ang - 2.5) * s); g.closePath(); g.fill();
  }
  function card(x, y, w, h) {
    g.fillStyle = 'rgba(60,45,25,.18)'; roundRect(g, x + 4, y + 5, w, h, 10); g.fill();
    g.fillStyle = PAPER; roundRect(g, x, y, w, h, 10); g.fill();
    g.strokeStyle = 'rgba(91,74,48,.7)'; g.lineWidth = 2; roundRect(g, x, y, w, h, 10); g.stroke();
  }
  function badge(x, y, n, lit, r = 19) {
    g.fillStyle = lit ? RED : '#8c8270'; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill();
    g.fillStyle = '#fff8ea'; g.font = `700 ${Math.round(r * 1.15)}px ${SANS}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(n, x, y + 1); g.textBaseline = 'alphabetic';
  }
  function draw(active) {
    const sel = active && active.length === 1 ? active[0] : null;
    const on = id => !active || active.includes(id);
    const r = rng(3);
    const sea = g.createLinearGradient(0, 0, c.width, c.height); sea.addColorStop(0, '#e2dbc5'); sea.addColorStop(1, '#d2c9ae');
    g.fillStyle = sea; g.fillRect(0, 0, c.width, c.height);
    for (let i = 0; i < 40000; i++) { g.fillStyle = `rgba(90,70,40,${r() * 0.045})`; g.fillRect(r() * c.width, r() * c.height, 2, 2); }
    g.strokeStyle = 'rgba(120,105,75,.3)'; g.lineWidth = 1.4;
    for (let lon = -120; lon <= 50; lon += 15) { const [x] = P(lon, 0); g.beginPath(); g.moveTo(x, 0); g.lineTo(x, c.height); g.stroke(); }
    for (let lat = -60; lat <= 60; lat += 15) { const [, y] = P(0, lat); g.beginPath(); g.moveTo(0, y); g.lineTo(c.width, y); g.stroke(); }
    const [, eq] = P(0, 0); g.strokeStyle = 'rgba(122,31,43,.35)'; g.setLineDash([5, 7]); g.beginPath(); g.moveTo(0, eq); g.lineTo(c.width, eq); g.stroke(); g.setLineDash([]);
    g.fillStyle = 'rgba(91,74,48,.75)'; g.font = `italic 500 24px ${SERIF}`; g.textAlign = 'left'; g.fillText('Equator', 14, eq - 10);
    for (const poly of LAND) {
      g.beginPath(); poly.forEach(([lo, la], i) => { const [x, y] = P(lo, la); i ? g.lineTo(x, y) : g.moveTo(x, y); }); g.closePath();
      g.fillStyle = '#cbbb93'; g.fill(); g.strokeStyle = '#7f6c48'; g.lineWidth = 2.4; g.stroke();
      g.save(); g.clip(); g.strokeStyle = 'rgba(110,90,55,.16)'; g.lineWidth = 1.2;
      for (let x = -c.height; x < c.width; x += 11) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x + c.height, c.height); g.stroke(); }
      g.restore();
    }
    // ocean names, quietly
    g.fillStyle = 'rgba(91,74,48,.5)'; g.font = `italic 500 34px ${SERIF}`; g.textAlign = 'center';
    g.fillText('A T L A N T I C', ...P(-24, 34)); g.fillText('O C E A N', ...P(-22, 28.5));
    // with one stop chosen, the way there stays lit
    route.forEach(([a, b]) => arc(a, b, 0.16, (on(a) && on(b)) || b === sel, false));
    trips.forEach(([a, b]) => arc(a, b, 0.24, (on(a) && on(b)) || b === sel, true));
    // the stops: a glow for the chosen one, then points, leader lines and label cards
    for (const s of stops) {
      const [x, y] = P(s.lon, s.lat), lit = on(s.id), chosen = s.id === sel;
      if (chosen) {
        const gl = g.createRadialGradient(x, y, 0, x, y, 90); gl.addColorStop(0, 'rgba(255,214,120,.85)'); gl.addColorStop(0.45, 'rgba(255,196,90,.35)'); gl.addColorStop(1, 'rgba(255,196,90,0)');
        g.fillStyle = gl; g.beginPath(); g.arc(x, y, 90, 0, TAU); g.fill();
        g.strokeStyle = RED; g.lineWidth = 4; g.beginPath(); g.arc(x, y, 30, 0, TAU); g.stroke();
      }
      const [ox, oy] = place[s.id] || [40, -20];
      const name = s.name, yrs = s.years;
      g.font = `700 ${chosen ? 38 : 32}px ${SERIF}`; const nw = g.measureText(name).width;
      g.font = `500 ${chosen ? 27 : 23}px ${SANS}`; const yw = g.measureText(yrs).width;
      const cw = Math.max(nw, yw) + 96, ch = chosen ? 100 : 86, cx = x + ox, cy = y + oy;
      g.strokeStyle = lit ? 'rgba(91,74,48,.8)' : 'rgba(91,74,48,.35)'; g.lineWidth = 2;
      g.beginPath(); g.moveTo(x, y); g.lineTo(Math.min(Math.max(x, cx), cx + cw), Math.min(Math.max(y, cy), cy + ch)); g.stroke();
      g.globalAlpha = lit ? 1 : 0.5;
      card(cx, cy, cw, ch); if (chosen) { g.strokeStyle = RED; g.lineWidth = 4; roundRect(g, cx, cy, cw, ch, 10); g.stroke(); }
      badge(cx + 36, cy + ch / 2, num[s.id], lit, chosen ? 23 : 20);
      g.textAlign = 'left'; g.fillStyle = INK; g.font = `700 ${chosen ? 38 : 32}px ${SERIF}`; g.fillText(name, cx + 70, cy + (chosen ? 46 : 39));
      g.fillStyle = '#6b5636'; g.font = `500 ${chosen ? 27 : 23}px ${SANS}`; g.fillText(yrs, cx + 70, cy + (chosen ? 80 : 69));
      g.globalAlpha = 1;
      g.fillStyle = lit ? GOLD : '#9c917b'; g.strokeStyle = '#3d3020'; g.lineWidth = 3;
      g.beginPath(); g.arc(x, y, chosen ? 15 : lit ? 12 : 9, 0, TAU); g.fill(); g.stroke();
    }
    // the title, the key and the compass
    card(56, 48, 640, 150);
    g.fillStyle = INK; g.textAlign = 'left'; g.font = `italic 600 50px ${SERIF}`; g.fillText('From Dokshitz to São Paulo', 86, 116);
    g.font = `500 25px ${SANS}`; g.fillStyle = '#5b4a30'; g.fillText('1936 – today · the family route, and his journeys', 88, 160);
    card(56, 222, 470, 112);
    g.lineCap = 'round'; g.strokeStyle = RED; g.lineWidth = 6.5; g.beginPath(); g.moveTo(84, 262); g.lineTo(164, 262); g.stroke();
    g.lineWidth = 4.5; g.setLineDash([14, 12]); g.beginPath(); g.moveTo(84, 304); g.lineTo(164, 304); g.stroke(); g.setLineDash([]);
    g.fillStyle = INK; g.font = `500 24px ${SANS}`; g.fillText('Where the family lived', 184, 271); g.fillText('Journeys from São Paulo', 184, 313);
    const cx = 150, cy = 1180; g.strokeStyle = '#4b3c26'; g.fillStyle = '#4b3c26'; g.lineWidth = 2.4;
    g.beginPath(); g.arc(cx, cy, 70, 0, TAU); g.stroke(); g.beginPath(); g.arc(cx, cy, 56, 0, TAU); g.stroke();
    for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2; g.beginPath(); g.moveTo(cx + Math.cos(a) * 90, cy + Math.sin(a) * 90); g.lineTo(cx + Math.cos(a + 0.5) * 18, cy + Math.sin(a + 0.5) * 18); g.lineTo(cx + Math.cos(a - 0.5) * 18, cy + Math.sin(a - 0.5) * 18); g.closePath(); g.fill(); }
    g.font = `700 28px ${SERIF}`; g.textAlign = 'center'; g.fillText('N', cx, cy - 100);
    // the chosen stop, in a card of its own
    if (sel && at[sel]) {
      const s = at[sel], x = 1190, w = 830, pad = 36;
      g.font = `500 36px ${SANS}`;
      const words = s.text.replace(/\*/g, '').split(' '), lines = []; let line = '';
      for (const wd of words) { const t = line ? line + ' ' + wd : wd; if (g.measureText(t).width > w - pad * 2 && line) { lines.push(line); line = wd; } else line = t; }
      if (line) lines.push(line);
      const h = 156 + lines.length * 46, y0 = 1300 - h;
      card(x, y0, w, h);
      g.strokeStyle = RED; g.lineWidth = 4; roundRect(g, x, y0, w, h, 10); g.stroke();
      badge(x + pad + 26, y0 + 56, num[sel], true, 27);
      g.textAlign = 'left'; g.fillStyle = INK; g.font = `700 50px ${SERIF}`; g.fillText(s.name, x + pad + 70, y0 + 72);
      g.fillStyle = RED; g.font = `600 32px ${SANS}`; g.fillText(s.years, x + pad, y0 + 126);
      g.fillStyle = INK; g.font = `500 36px ${SANS}`; lines.forEach((l, i) => g.fillText(l, x + pad, y0 + 176 + i * 46));
    }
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
  uniforms: { tDiffuse: { value: null }, time: { value: 0 }, amount: { value: 1 }, texel: { value: new THREE.Vector2(1 / 1920, 1 / 1080) }, sharp: { value: 0.32 } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: `
    uniform sampler2D tDiffuse; uniform float time; uniform float amount; uniform vec2 texel; uniform float sharp; varying vec2 vUv;
    float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
    void main(){
      vec4 c = texture2D(tDiffuse, vUv);
      vec3 nb = texture2D(tDiffuse, vUv + vec2(texel.x, 0.0)).rgb + texture2D(tDiffuse, vUv - vec2(texel.x, 0.0)).rgb + texture2D(tDiffuse, vUv + vec2(0.0, texel.y)).rgb + texture2D(tDiffuse, vUv - vec2(0.0, texel.y)).rgb;
      c.rgb = max(c.rgb + (c.rgb - nb * 0.25) * sharp, 0.0);
      vec2 d = vUv - 0.5; d.x *= 1.15;
      float v = smoothstep(0.92, 0.2, length(d));
      c.rgb *= mix(0.74, 1.0, mix(1.0, v, amount));
      float n = h(gl_FragCoord.xy + fract(time) * 97.0) - 0.5;
      c.rgb += n * 0.014 * amount;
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

// ---------- his real office: materials drawn from photographs of it ----------

// Polished granite, as on the floor of the shul at Beit Chabad Central: a warm light grey stone
// of cream and white feldspar, grey quartz and black mica, laid in 60 cm tiles with tight joints.
// Drawn as a mosaic of grains (a jittered Voronoi), so it reads as crystals, not noise. Tiles seamlessly.
function graniteTex(seed, tiles = 2) {
  return ctex(1536, 1536, (g) => {
    const cv = g.canvas, W = cv.width, H = cv.height, r = rng(seed);
    const cs = Math.max(2.2, 5.4 * W / 1536), gw = Math.max(8, Math.round(W / cs)), gh = Math.max(8, Math.round(H / cs));
    const sx = W / gw, sy = H / gh, n = gw * gh;
    const px = new Float32Array(n), py = new Float32Array(n), cr = new Uint8ClampedArray(n * 3);
    // a coarse, wrapping cloud field so the dark minerals gather in loose drifts, as they do in stone
    const L = 12, lat = new Float32Array(L * L); for (let i = 0; i < L * L; i++) lat[i] = r();
    const cloud = (u, v) => { const x = u * L, y = v * L, x0 = Math.floor(x), y0 = Math.floor(y), fx = x - x0, fy = y - y0, s = t => t * t * (3 - 2 * t), a = (i, j) => lat[((j % L + L) % L) * L + ((i % L + L) % L)]; return (a(x0, y0) * (1 - s(fx)) + a(x0 + 1, y0) * s(fx)) * (1 - s(fy)) + (a(x0, y0 + 1) * (1 - s(fx)) + a(x0 + 1, y0 + 1) * s(fx)) * s(fy); };
    // the shul's granite: a cream ground with light-brown and dark-brown grains, black mica, grey quartz and a few rust-red ones
    const MIN = [[[226, 214, 192], 0.26], [[238, 230, 214], 0.1], [[196, 164, 124], 0.17], [[168, 128, 92], 0.1], [[160, 152, 140], 0.1], [[46, 38, 33], 0.075], [[96, 64, 44], 0.085], [[138, 84, 62], 0.03]];
    for (let j = 0; j < gh; j++) for (let i = 0; i < gw; i++) {
      const k = j * gw + i;
      px[k] = (i + 0.12 + r() * 0.76) * sx; py[k] = (j + 0.12 + r() * 0.76) * sy;
      const cl = cloud(i / gw, j / gh), dark = 0.55 + cl * 0.9;
      let t = r() * (1 + 0.15 * (dark - 1)), m = 0;
      for (; m < MIN.length - 1; m++) { const p = MIN[m][1] * (m === 5 || m === 6 ? dark : 1); if (t < p) break; t -= p; }
      if (m === MIN.length - 1 && r() < 0.6) m = 0; // the rest is mostly ground
      const c = MIN[m][0], v = 0.93 + r() * 0.14;
      cr[k * 3] = c[0] * v; cr[k * 3 + 1] = c[1] * v; cr[k * 3 + 2] = c[2] * v;
    }
    const img = g.createImageData(W, H), d = img.data;
    for (let y = 0; y < H; y++) {
      const cj = Math.floor(y / sy);
      for (let x = 0; x < W; x++) {
        const ci = Math.floor(x / sx);
        let b1 = 1e9, b2 = 1e9, bk = 0;
        for (let dj = -1; dj <= 1; dj++) {
          const jj = cj + dj, wj = (jj + gh) % gh, oy = jj < 0 ? -H : jj >= gh ? H : 0;
          for (let di = -1; di <= 1; di++) {
            const ii = ci + di, wi = (ii + gw) % gw, ox = ii < 0 ? -W : ii >= gw ? W : 0, k = wj * gw + wi;
            const ddx = px[k] + ox - x, ddy = py[k] + oy - y, dd = ddx * ddx + ddy * ddy;
            if (dd < b1) { b2 = b1; b1 = dd; bk = k; } else if (dd < b2) b2 = dd;
          }
        }
        const edge = Math.min(1, (Math.sqrt(b2) - Math.sqrt(b1)) / (0.9 * W / 1536 + 0.4));
        const f = 0.9 + 0.1 * edge, o = (y * W + x) * 4;
        d[o] = cr[bk * 3] * f; d[o + 1] = cr[bk * 3 + 1] * f; d[o + 2] = cr[bk * 3 + 2] * f; d[o + 3] = 255;
      }
    }
    // per-tile tone (no two tiles quite alike) and fine black mica specks
    const T = W / tiles, tone = []; for (let i = 0; i < tiles * tiles; i++) tone.push(0.94 + r() * 0.1);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const o = (y * W + x) * 4, k = tone[Math.floor(y / T) * tiles + Math.floor(x / T)]; d[o] *= k; d[o + 1] *= k; d[o + 2] *= k; }
    for (let i = 0; i < W * H * 0.004; i++) { const o = (Math.floor(r() * H) * W + Math.floor(r() * W)) * 4, v = 30 + r() * 30; d[o] = v; d[o + 1] = v * 0.95; d[o + 2] = v * 0.9; }
    g.putImageData(img, 0, 0);
    // joints: a hairline of grout with the faint bevel of the tile edge
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0);
    const jw = Math.max(2, 3 * W / 1536);
    for (let k = 0; k < tiles; k++) {
      const p = k * T;
      g.fillStyle = 'rgba(62,52,42,.6)'; g.fillRect(p - jw, 0, jw * 3, H); g.fillRect(0, p - jw, W, jw * 3);
      g.fillStyle = 'rgba(88,76,62,.95)'; g.fillRect(p, 0, jw, H); g.fillRect(0, p, W, jw);
      g.fillStyle = 'rgba(255,250,240,.22)'; g.fillRect(p + jw * 2, 0, jw * 0.8, H); g.fillRect(0, p + jw * 2, W, jw * 0.8);
    }
    g.restore();
  }, { repeat: [1, 1] });
}

// The Beit Chabad emblem in the windows: a menorah of straight arms, its seven lights burning,
// lifted by hands, inside a rose-washed roundel. Drawn after the glass in his office.
function drawEmblem(g, cx, cy, R, r) {
  g.save(); g.beginPath(); g.arc(cx, cy, R, 0, TAU); g.clip();
  const rg = g.createRadialGradient(cx, cy - R * 0.1, R * 0.15, cx, cy, R);
  rg.addColorStop(0, '#fbf3f1'); rg.addColorStop(0.55, '#f5d7dc'); rg.addColorStop(0.85, '#e9a2ae'); rg.addColorStop(1, '#de7f92');
  g.fillStyle = rg; g.fillRect(cx - R, cy - R, R * 2, R * 2);
  for (let i = 0; i < 60; i++) { const a = r() * TAU, d = R * (0.45 + r() * 0.55), s = R * (0.06 + r() * 0.16); const m = g.createRadialGradient(cx + Math.cos(a) * d, cy + Math.sin(a) * d, 0, cx + Math.cos(a) * d, cy + Math.sin(a) * d, s); m.addColorStop(0, `rgba(214,96,118,${0.08 + r() * 0.14})`); m.addColorStop(1, 'rgba(214,96,118,0)'); g.fillStyle = m; g.fillRect(cx - R, cy - R, R * 2, R * 2); }
  const fill = '#dcdbeb', ink = '#4b4559', lw = R * 0.028;
  const stroke = (pts, w) => { g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(cx + x * R, cy + y * R) : g.moveTo(cx + x * R, cy + y * R)); g.strokeStyle = ink; g.lineWidth = w + lw * 2; g.stroke(); g.strokeStyle = fill; g.lineWidth = w; g.stroke(); };
  const shape = (pts) => { g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(cx + x * R, cy + y * R) : g.moveTo(cx + x * R, cy + y * R)); g.closePath(); g.fillStyle = fill; g.fill(); g.strokeStyle = ink; g.lineWidth = lw; g.stroke(); };
  // hands rising from below, fingers like flames
  for (const s of [-1, 1]) {
    const hx = s * 0.47, hb = 0.98;
    const pts = [[hx - s * 0.2, hb], [hx - s * 0.24, 0.62], [hx - s * 0.31, 0.3], [hx - s * 0.17, 0.5], [hx - s * 0.13, 0.18], [hx - s * 0.03, 0.44], [hx + s * 0.04, 0.12], [hx + s * 0.1, 0.42], [hx + s * 0.2, 0.2], [hx + s * 0.2, 0.55], [hx + s * 0.12, hb]];
    shape(pts);
  }
  // the menorah: a central stem and three straight arms on each side
  const top = -0.5, aw = R * 0.07;
  stroke([[0, 0.92], [0, top]], aw);
  for (let i = 1; i <= 3; i++) for (const s of [-1, 1]) stroke([[0, 0.62 - i * 0.12], [s * i * 0.19, top]], aw);
  for (let i = -3; i <= 3; i++) {
    const x = i * 0.19, y = top - 0.03;
    g.beginPath(); g.moveTo(cx + x * R, cy + (y - 0.15) * R); g.quadraticCurveTo(cx + (x + 0.05) * R, cy + (y - 0.05) * R, cx + x * R, cy + y * R); g.quadraticCurveTo(cx + (x - 0.05) * R, cy + (y - 0.05) * R, cx + x * R, cy + (y - 0.15) * R);
    g.fillStyle = '#fff8ec'; g.fill(); g.strokeStyle = ink; g.lineWidth = lw; g.stroke();
  }
  g.restore();
  g.beginPath(); g.arc(cx, cy, R, 0, TAU); g.strokeStyle = '#2c2724'; g.lineWidth = R * 0.05; g.stroke();
}

// One leaf of his stained-glass windows (0.9 × 1.9 m), as photographed: amber and peach strips
// either side of a lilac one, two mauve bands each with a red diamond on white, and the emblem
// about two-thirds of the way up, with plain strips continuing above it.
function drawGlass(g, w, h, r, basket = false) {
  const X = [0, 0.16, 0.4, 0.6, 0.84, 1].map(f => f * w), C = ['#d3a463', '#f3cf9f', '#b2acd4', '#f3cf9f', '#d3a463'];
  for (let i = 0; i < 5; i++) { g.fillStyle = C[i]; g.fillRect(X[i], 0, X[i + 1] - X[i], h); }
  // cathedral glass: streaks and seeds, a little uneven in tone
  for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(${r() < 0.5 ? '255,250,235' : '120,80,40'},${r() * 0.05})`; g.fillRect(r() * w, r() * h, 1 + r() * 3, 6 + r() * 40); }
  for (let i = 0; i < 1600; i++) { g.fillStyle = `rgba(255,255,255,${r() * 0.18})`; g.beginPath(); g.arc(r() * w, r() * h, 0.4 + r() * 1.1, 0, TAU); g.fill(); }
  const lead = '#2b2622', LW = w * 0.011;
  const bands = [0.22, 0.44], bh = h * 0.032;
  for (const b of bands) {
    const y = h * (1 - b) - bh / 2;
    g.fillStyle = '#a2899a'; g.fillRect(0, y, w, bh);
    for (const i of [1, 3]) { g.fillStyle = '#7d6677'; g.fillRect(X[i], y, X[i + 1] - X[i], bh); }
    const s = X[3] - X[2], cx = (X[2] + X[3]) / 2;
    g.fillStyle = '#f2eee7'; g.fillRect(X[2], y + bh / 2 - s / 2, s, s);
    g.fillStyle = '#c11f2d'; g.beginPath(); g.moveTo(cx, y + bh / 2 - s * 0.42); g.lineTo(cx + s * 0.3, y + bh / 2); g.lineTo(cx, y + bh / 2 + s * 0.42); g.lineTo(cx - s * 0.3, y + bh / 2); g.closePath(); g.fill();
    g.strokeStyle = lead; g.lineWidth = LW; g.strokeRect(X[2], y + bh / 2 - s / 2, s, s); g.beginPath(); g.moveTo(cx, y + bh / 2 - s * 0.42); g.lineTo(cx + s * 0.3, y + bh / 2); g.lineTo(cx, y + bh / 2 + s * 0.42); g.lineTo(cx - s * 0.3, y + bh / 2); g.closePath(); g.stroke();
    g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.moveTo(0, y + bh); g.lineTo(w, y + bh); g.stroke();
  }
  g.strokeStyle = lead; g.lineWidth = LW;
  for (let i = 1; i < 5; i++) { g.beginPath(); g.moveTo(X[i], 0); g.lineTo(X[i], h); g.stroke(); }
  // the pieces are cut to length: a few cross leads in each strip
  for (let i = 0; i < 5; i++) for (const f of [0.07, 0.15 + (i % 2) * 0.02, 0.32 + (i % 2) * 0.015, 0.86 + (i % 2) * 0.02, 0.94]) { const y = h * (1 - f); g.beginPath(); g.moveTo(X[i], y); g.lineTo(X[i + 1], y); g.stroke(); }
  if (basket) drawBasket(g, w / 2, h * (1 - 0.66), w * 0.62, r); else drawEmblem(g, w / 2, h * (1 - 0.66), w * 0.36, r);
}

// A painted panel set into the right-hand window: a wicker basket heaped with grapes and leaves on white
// glass, in a leaded square, as it shows behind him in his films.
function drawBasket(g, cx, cy, S, r) {
  const x0 = cx - S / 2, y0 = cy - S / 2;
  g.save(); g.beginPath(); g.rect(x0, y0, S, S); g.clip();
  const bg = g.createRadialGradient(cx, cy, S * 0.1, cx, cy, S * 0.75); bg.addColorStop(0, '#fbfcfb'); bg.addColorStop(1, '#e3ecef');
  g.fillStyle = bg; g.fillRect(x0, y0, S, S);
  const U = S / 100, P = (x, y) => [cx + x * U, cy + y * U];
  // vine leaves behind the fruit
  const leaf = (x, y, s, a, col) => {
    g.save(); g.translate(...P(x, y)); g.rotate(a); g.scale(s * U, s * U);
    g.beginPath(); g.moveTo(0, 0);
    for (let i = 0; i <= 5; i++) { const t = -Math.PI / 2 - 1.2 + i * 0.48, rr = i % 2 ? 0.75 : 1; g.lineTo(Math.cos(t) * rr, Math.sin(t) * rr - 0.2); }
    g.closePath(); g.fillStyle = col; g.fill(); g.strokeStyle = 'rgba(40,70,40,.7)'; g.lineWidth = 0.06; g.stroke();
    g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -1.05); g.stroke(); g.restore();
  };
  for (const [x, y, s, a] of [[-26, -6, 15, -0.9], [24, -10, 16, 0.8], [-6, -24, 13, -0.1], [10, -22, 12, 0.4], [-34, 8, 11, -1.4], [33, 6, 11, 1.3]])
    leaf(x, y, s, a, r() < 0.5 ? '#7fae6a' : '#93bd76');
  // the grapes: blue-violet bunches with a pale highlight on each
  const grape = (x, y, s) => {
    const [px, py] = P(x, y), gr = g.createRadialGradient(px - s * U * 0.3, py - s * U * 0.35, 0.5, px, py, s * U);
    gr.addColorStop(0, '#cfe3f6'); gr.addColorStop(0.35, '#6f8fd0'); gr.addColorStop(1, '#2f3f8c');
    g.fillStyle = gr; g.beginPath(); g.arc(px, py, s * U, 0, TAU); g.fill(); g.strokeStyle = 'rgba(25,30,70,.55)'; g.lineWidth = 0.5 * U; g.stroke();
  };
  for (const [bx, by, n] of [[-14, -4, 4], [12, -6, 4], [0, -12, 3]])
    for (let row = 0; row < n; row++) for (let k = 0; k <= n - row; k++) grape(bx - (n - row) * 2.6 + k * 5.2 + (r() - 0.5), by + row * 4.4 + (r() - 0.5), 2.9);
  // the basket: a woven bowl under a rolled rim, and a looped handle over the fruit
  g.strokeStyle = '#8a6a3c'; g.lineWidth = 2.2 * U; g.beginPath(); g.ellipse(...P(0, 4), 30 * U, 30 * U, 0, Math.PI * 1.04, Math.PI * 1.96); g.stroke();
  g.beginPath(); g.moveTo(...P(-32, 6)); g.bezierCurveTo(...P(-30, 34), ...P(30, 34), ...P(32, 6)); g.closePath();
  const bk = g.createLinearGradient(...P(0, 6), ...P(0, 32)); bk.addColorStop(0, '#d8b077'); bk.addColorStop(1, '#a87e45');
  g.fillStyle = bk; g.fill();
  g.save(); g.clip(); g.strokeStyle = 'rgba(110,78,36,.75)'; g.lineWidth = 0.7 * U;
  for (let y = 9; y < 34; y += 4.2) { g.beginPath(); g.moveTo(...P(-34, y)); g.lineTo(...P(34, y)); g.stroke(); }
  for (let x = -34; x < 34; x += 5) for (let y = 9; y < 34; y += 8.4) { g.beginPath(); g.moveTo(...P(x + (y % 2) * 2.5, y)); g.lineTo(...P(x + 2.5, y + 4.2)); g.stroke(); }
  g.restore();
  g.fillStyle = '#c99a5a'; g.beginPath(); g.ellipse(...P(0, 6.5), 33 * U, 3.2 * U, 0, 0, TAU); g.fill(); g.strokeStyle = 'rgba(100,70,30,.8)'; g.lineWidth = 0.6 * U; g.stroke();
  // the painter's small signature down the right side
  g.fillStyle = 'rgba(60,50,40,.45)'; for (let i = 0; i < 9; i++) g.fillRect(...P(42, -26 + i * 4.2), 1.2 * U, (1.6 + r() * 1.6) * U);
  g.restore();
  g.strokeStyle = '#2b2622'; g.lineWidth = S * 0.022; g.strokeRect(x0, y0, S, S);
}

function glassTex() {
  return ctex(424, 1000, (g, w, h) => drawGlass(g, w, h, rng(17)), { scale: 1.6 });
}

// The same glass as a slide for the sunlight, drawn where the window's corners fall in the sun's view
// (q: top-left, top-right, bottom-left as seen from inside the room, in 0–1 slide coordinates).
// Seen from outside the glass is mirrored; placing the corners this way takes care of that.
function glassSlide(q) {
  const c = document.createElement('canvas'), S = PHONE ? 256 : 512; c.width = c.height = S;
  const g = c.getContext('2d');
  g.fillStyle = '#000'; g.fillRect(0, 0, S, S);
  const gc = document.createElement('canvas'); gc.width = 212; gc.height = 500; drawGlass(gc.getContext('2d'), 212, 500, rng(17));
  const [tl, tr, bl] = q.map(([u, v]) => [u * S, v * S]);
  g.setTransform((tr[0] - tl[0]) / 212, (tr[1] - tl[1]) / 212, (bl[0] - tl[0]) / 500, (bl[1] - tl[1]) / 500, tl[0], tl[1]);
  g.filter = `blur(${S / 400}px) saturate(1.7)`; g.drawImage(gc, 0, 0);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

// the orange pocket luach for 5786: the small English–Hebrew calendar printed every year
function pocketLuachTex() {
  return ctex(300, 520, (g, w, h) => {
    const r = rng(86);
    g.fillStyle = '#ef7d1a'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 2500; i++) { g.fillStyle = `rgba(${r() < .5 ? '255,255,255' : '120,40,0'},${r() * 0.05})`; g.fillRect(r() * w, r() * h, 2, 2); }
    g.fillStyle = '#fff6ea'; g.textAlign = 'center';
    g.font = `600 24px ${SERIF}`; g.fillText('לוח השנה', w / 2, 70);
    g.font = `600 17px ${SANS}`; g.fillText('POCKET CALENDAR', w / 2, 98);
    g.font = `700 104px ${SANS}`; g.fillText('5786', w / 2, 210);
    g.font = `500 21px ${SANS}`; g.fillText('2025 · 2026', w / 2, 250);
    g.globalAlpha = 0.85; g.fillRect(w / 2 - 70, 274, 140, 2); g.globalAlpha = 1;
    g.font = `500 15px ${SANS}`; ['English · עברית', 'Shabbat · Yom Tov'].forEach((t, i) => g.fillText(t, w / 2, 304 + i * 22));
    g.strokeStyle = '#fff6ea'; g.lineWidth = 2.5; g.beginPath(); g.arc(w / 2, h - 82, 18, 0, TAU); g.stroke();
    g.fillRect(w / 2 - 1.5, h - 94, 3, 24); g.fillRect(w / 2 - 9, h - 88, 18, 3);
  }, { scale: 2 });
}

// an engraved brass plate: lines of lettering too small to read at a distance
function engravedTex(seed, rows = 6) {
  return ctex(512, 300, (g, w, h) => {
    const r = rng(seed);
    const gr = g.createLinearGradient(0, 0, w, h); gr.addColorStop(0, '#e2bf6b'); gr.addColorStop(0.5, '#b88d3c'); gr.addColorStop(1, '#dcb45f');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 700; i++) { g.strokeStyle = `rgba(${r() < .5 ? '255,240,200' : '70,45,10'},${r() * 0.1})`; const y = r() * h; g.beginPath(); g.moveTo(0, y); g.lineTo(w, y + (r() - .5) * 3); g.stroke(); }
    g.strokeStyle = 'rgba(70,45,12,.6)'; g.lineWidth = 2; g.strokeRect(14, 14, w - 28, h - 28);
    g.fillStyle = 'rgba(60,38,10,.78)';
    for (let i = 0; i < rows; i++) { const lw = (i === 0 ? 0.36 : i === 1 ? 0.7 : 0.5 + r() * 0.3) * (w - 80), y = 50 + i * (h - 90) / (rows - 1); let x = w / 2 - lw / 2; while (x < w / 2 + lw / 2) { const ww = 6 + r() * 22; g.fillRect(x, y, Math.min(ww, w / 2 + lw / 2 - x), i === 1 ? 7 : 5); x += ww + 5; } }
  }, { scale: 1.5 });
}

// woven upholstery for the beige sofa and armchair
function upholsteryTex(color, seed) {
  return ctex(256, 256, (g, w, h) => {
    const r = rng(seed);
    g.fillStyle = color; g.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 2) for (let x = 0; x < w; x += 2) { const v = ((x + y) / 2) % 2 ? 0.05 : -0.04; g.fillStyle = v > 0 ? `rgba(255,250,240,${v + r() * 0.04})` : `rgba(60,45,30,${-v + r() * 0.04})`; g.fillRect(x, y, 2, 2); }
    for (let i = 0; i < 400; i++) { g.fillStyle = `rgba(90,70,50,${r() * 0.05})`; g.fillRect(r() * w, r() * h, 3 + r() * 10, 1); }
  }, { repeat: [5, 5] });
}

// the hexagonal wooden tzedakah box on his desk
function tzedakahTex() {
  return ctex(160, 256, (g, w, h) => {
    const r = rng(613);
    g.fillStyle = '#b88a57'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 40; i++) { g.strokeStyle = `rgba(80,45,15,${0.05 + r() * 0.1})`; g.lineWidth = 0.6 + r() * 1.6; const x = r() * w; g.beginPath(); g.moveTo(x, 0); g.bezierCurveTo(x + (r() - .5) * 8, h / 3, x + (r() - .5) * 8, h * 2 / 3, x + (r() - .5) * 6, h); g.stroke(); }
    g.fillStyle = 'rgba(60,32,10,.75)'; g.font = `700 38px ${SERIF}`; g.textAlign = 'center'; g.fillText('צדקה', w / 2, h / 2 + 12);
    g.fillStyle = 'rgba(40,20,5,.35)'; g.fillRect(0, 0, w, 6); g.fillRect(0, h - 6, w, 6);
  }, { scale: 2, repeat: [6, 1] });
}

// smooth painted plaster: only broad, faint unevenness, as on freshly painted walls
function paintTex(seed) {
  return ctex(512, 512, (g, w, h) => {
    const r = rng(seed);
    g.fillStyle = '#f2f2f2'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 40; i++) {
      const x = r() * w, y = r() * h, rad = 40 + r() * 120, col = `rgba(${r() < .5 ? '255,255,255' : '0,0,0'},${0.012 + r() * 0.02})`;
      for (const dx of [-w, 0, w]) for (const dy of [-h, 0, h]) {
        const cx = x + dx, cy = y + dy;
        if (cx + rad < 0 || cx - rad > w || cy + rad < 0 || cy - rad > h) continue;
        const rg = g.createRadialGradient(cx, cy, 0, cx, cy, rad); rg.addColorStop(0, col); rg.addColorStop(1, 'rgba(0,0,0,0)');
        g.fillStyle = rg; g.fillRect(cx - rad, cy - rad, rad * 2, rad * 2);
      }
    }
    for (let i = 0; i < 2500; i++) { g.fillStyle = `rgba(0,0,0,${r() * 0.025})`; g.fillRect(r() * w, r() * h, 1, 1); }
  }, { repeat: [1, 1] });
}

// box UVs measured in metres, so a texture keeps its scale on walls of any size
function metricUV(geo, tile = 1) {
  const p = geo.attributes.position, n = geo.attributes.normal, uv = geo.attributes.uv;
  for (let i = 0; i < p.count; i++) {
    const ax = Math.abs(n.getX(i)), ay = Math.abs(n.getY(i));
    const [u, v] = ax > 0.5 ? [p.getZ(i), p.getY(i)] : ay > 0.5 ? [p.getX(i), p.getZ(i)] : [p.getX(i), p.getY(i)];
    uv.setXY(i, u / tile, v / tile);
  }
  uv.needsUpdate = true;
  return geo;
}

// a spine with its title running up it, for the Portuguese books
function spineTitleTex(color, title, fg = '#f3e9d2', band = null) {
  return ctex(64, 512, (g, w, h) => {
    const r = rng(title.length * 31 + 7);
    g.fillStyle = color; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(${r() < .5 ? '255,255,255' : '0,0,0'},${r() * 0.05})`; g.fillRect(r() * w, r() * h, 1.5, 1.5); }
    if (band) { g.fillStyle = band; for (const y of [18, 26, h - 30, h - 22]) g.fillRect(0, y, w, 3); }
    g.save(); g.translate(w / 2, h / 2); g.rotate(-Math.PI / 2);
    let fs = 30; g.font = `700 ${fs}px ${SERIF}`;
    while (g.measureText(title).width > h * 0.78 && fs > 12) { fs -= 1; g.font = `700 ${fs}px ${SERIF}`; }
    g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(title, 0, 1);
    g.restore();
  }, { scale: 2 });
}

// the label on the front of a magazine file (the face is about a third as wide as it is tall)
function holderLabelTex(title, sub, color) {
  return ctex(124, 400, (g, w, h) => {
    g.fillStyle = color; g.fillRect(0, 0, w, h);
    g.fillStyle = 'rgba(255,255,255,.05)'; for (let i = 0; i < h; i += 4) g.fillRect(0, i, w, 1);
    g.fillStyle = '#f5f0e3'; g.fillRect(12, 40, w - 24, 170);
    g.strokeStyle = 'rgba(0,0,0,.25)'; g.lineWidth = 2; g.strokeRect(12, 40, w - 24, 170);
    g.fillStyle = '#23271f'; g.textAlign = 'center'; g.font = `700 21px ${SERIF}`;
    wrapText(g, title, w / 2, 86, w - 32, 25);
    g.font = `500 13px ${SANS}`; g.fillStyle = '#5b4a30'; g.fillText(sub, w / 2, 192);
    g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.arc(w / 2, 320, 13, 0, TAU); g.fill();
  }, { scale: 2 });
}

// a magazine's front cover: masthead, a picture block, the issue line
function magCoverTex(title, sub, bg, fg, seed, issue, foot = '') {
  return ctex(420, 560, (g, w, h) => {
    const r = rng(seed);
    g.fillStyle = bg; g.fillRect(0, 0, w, h);
    g.fillStyle = fg; g.textAlign = 'center';
    let fs = 64; g.font = `700 ${fs}px ${SERIF}`;
    while (g.measureText(title).width > w - 50 && fs > 26) { fs -= 2; g.font = `700 ${fs}px ${SERIF}`; }
    g.fillText(title, w / 2, 92);
    g.fillRect(40, 112, w - 80, 2);
    g.font = `500 17px ${SANS}`; g.fillText(sub, w / 2, 140);
    // the picture: soft shapes in muted tones, like a photograph seen from across the room
    const px = 34, py = 162, pw = w - 68, ph = 300;
    const gr = g.createLinearGradient(0, py, 0, py + ph); gr.addColorStop(0, `hsl(${30 + r() * 30},25%,${62 + r() * 10}%)`); gr.addColorStop(1, `hsl(${20 + r() * 20},20%,${32 + r() * 10}%)`);
    g.fillStyle = gr; g.fillRect(px, py, pw, ph);
    for (let i = 0; i < 7; i++) { g.fillStyle = `hsla(${r() * 50},${15 + r() * 20}%,${15 + r() * 40}%,.55)`; const fx = px + r() * pw * 0.85, fw = 30 + r() * 60; g.beginPath(); g.ellipse(fx + fw / 2, py + ph * (0.35 + r() * 0.15), fw * 0.28, fw * 0.32, 0, 0, TAU); g.fill(); g.fillRect(fx + fw * 0.1, py + ph * 0.5, fw * 0.8, ph * 0.5); }
    g.fillStyle = fg; g.font = `600 20px ${SANS}`; g.fillText(issue, w / 2, h - 52);
    if (foot) { g.font = `500 15px ${SANS}`; g.globalAlpha = 0.8; g.fillText(foot, w / 2, h - 26); g.globalAlpha = 1; }
  }, { scale: 1.5 });
}

// the cover of his book on the history of Beit Chabad do Brasil, shown face out
function heroCoverTex() {
  return ctex(400, 540, (g, w, h) => {
    const r = rng(573);
    const bg = g.createLinearGradient(0, 0, w, h); bg.addColorStop(0, '#1f3d30'); bg.addColorStop(1, '#14281f');
    g.fillStyle = bg; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 4000; i++) { g.fillStyle = `rgba(${r() < .5 ? '255,255,255' : '0,0,0'},${r() * 0.05})`; g.fillRect(r() * w, r() * h, 2, 2); }
    g.strokeStyle = '#c9a75a'; g.lineWidth = 3; g.strokeRect(22, 22, w - 44, h - 44); g.lineWidth = 1.5; g.strokeRect(32, 32, w - 64, h - 64);
    g.fillStyle = '#d9bd7a'; g.textAlign = 'center';
    g.font = `600 20px ${SANS}`; g.fillText('RABINO SHABSI ALPERN', w / 2, 96);
    g.fillRect(w / 2 - 60, 116, 120, 2);
    g.font = `700 50px ${SERIF}`; g.fillText('Beit Chabad', w / 2, 220); g.fillText('do Brasil', w / 2, 280);
    g.font = `italic 500 34px ${SERIF}`; g.fillText('Uma Trajetória', w / 2, 340);
    g.beginPath(); g.arc(w / 2, 420, 30, 0, TAU); g.lineWidth = 2.5; g.strokeStyle = '#d9bd7a'; g.stroke();
    for (let i = -3; i <= 3; i++) { g.beginPath(); g.moveTo(w / 2, 438); g.lineTo(w / 2 + i * 7, 402); g.stroke(); }
  }, { scale: 1.5 });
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
  ANISO = Math.min(16, renderer.capabilities.getMaxAnisotropy());

  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#1d221e');
  const camera = new THREE.PerspectiveCamera(40, innerWidth / innerHeight, 0.03, 80);
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.3;

  // His study at Beit Chabad Central, after photographs of the room: longer than it is wide, cream walls,
  // three tall stained-glass windows behind the desk and a polished granite floor like the shul's.
  const WZ = -2.6, FZ = 3.4, RW = 2.45, RH = 3.1, DESK = 0.76;
  const DZ = FZ - WZ, MZ = (FZ + WZ) / 2;
  const WINS = [[-2.2, -1.3], [-0.45, 0.45], [1.3, 2.2]].map(([x0, x1]) => ({ x0, x1, y0: 0.95, y1: 2.85, cx: (x0 + x1) / 2, cy: 1.9 }));
  const GZ = WZ - 0.11; // the plane of the glass, set back in the deep window opening
  const room = new THREE.Group(); scene.add(room);
  const proxies = [], views = {}, hl = {}, animators = [], noAO = [];
  // floor footprints the visitor walks around: [x0, x1, z0, z1]
  const blockers = [];
  const block = (x0, x1, z0, z1) => blockers.push([Math.min(x0, x1), Math.max(x0, x1), Math.min(z0, z1), Math.max(z0, z1)]);

  await step(0.18, 'Mixing the paint');
  const T = {
    walnut: woodTex('#5e3c25', '#24130a', 11),
    walnut2: woodTex('#553420', '#1e0f06', 12, { w: 512, h: 512 }),
    honey: woodTex('#b9853f', '#5b3510', 21),
    honey2: woodTex('#ab753a', '#4f2c0c', 22, { w: 512, h: 512 }),
    granite: graniteTex(41, 2),
    plaster: paintTex(5),
    leather: leatherTex('#24392d', 6),
    paper: noiseTex('#eee6d3', 8, 0.04),
  };
  // the granite comes in 60 cm tiles; the texture holds a 2 × 2 block of them
  T.granite.repeat.set(RW * 2 / 1.2, DZ / 1.2);
  const M = {
    walnut: std('#ffffff', { map: T.walnut, bumpMap: T.walnut, bumpScale: 1.2, roughness: 0.46 }),
    walnut2: std('#e9dfd6', { map: T.walnut2, bumpMap: T.walnut2, bumpScale: 1.2, roughness: 0.5 }),
    walnutDark: std('#8b7c70', { map: T.walnut, roughness: 0.6 }),
    honey: std('#ffffff', { map: T.honey, bumpMap: T.honey, bumpScale: 0.8, roughness: 0.36 }),
    honey2: std('#f3e4d0', { map: T.honey2, bumpMap: T.honey2, bumpScale: 0.8, roughness: 0.4 }),
    honeyDark: std('#a3866a', { map: T.honey, roughness: 0.55 }),
    floor: PHONE ? std('#ffffff', { map: T.granite, roughness: 0.2 })
      : new THREE.MeshPhysicalMaterial({ color: '#ffffff', map: T.granite, roughness: 0.24, metalness: 0, clearcoat: 0.75, clearcoatRoughness: 0.06, bumpMap: T.granite, bumpScale: 0.2 }),
    wall: std('#f3e4c2', { map: T.plaster, bumpMap: T.plaster, bumpScale: 0.6, roughness: 0.9 }),
    trim: std('#f6f2e9', { roughness: 0.45, bumpMap: T.paper, bumpScale: 0.3 }),
    ceiling: std('#f4efe6', { roughness: 0.95, bumpMap: noiseTex('#888', 15, 0.05, 256, [10, 8]), bumpScale: 0.4 }),
    sash: std('#2b2522', { roughness: 0.4, metalness: 0.08 }),
    chrome: std('#e6e8ea', { metalness: 1, roughness: 0.13 }),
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
  // wall pieces carry their texture by the metre; each is offset by its position so the plaster runs on across them
  const wallGeo = (w, h, d, x, y, z) => { const g = metricUV(B(w, h, d), 1.6); g.translate(x, y, z); metricUV(g, 1.6); g.translate(-x, -y, -z); return g; };
  const wallBox = (x0, x1, y0, y1) => put(wallGeo(x1 - x0, y1 - y0, 0.16, (x0 + x1) / 2, (y0 + y1) / 2, WZ - 0.08), M.wall, room, (x0 + x1) / 2, (y0 + y1) / 2, WZ - 0.08);
  // the back wall: under the sills, over the window heads, and the two piers between the windows
  wallBox(-RW - 0.12, RW + 0.12, 0, WINS[0].y0); wallBox(-RW - 0.12, RW + 0.12, WINS[0].y1, RH + 0.1);
  for (let i = 0; i < 2; i++) wallBox(WINS[i].x1, WINS[i + 1].x0, WINS[0].y0 - 0.01, WINS[0].y1 + 0.01);
  // the short piers at each corner
  wallBox(-RW - 0.12, WINS[0].x0, WINS[0].y0 - 0.01, WINS[0].y1 + 0.01); wallBox(WINS[2].x1, RW + 0.12, WINS[0].y0 - 0.01, WINS[0].y1 + 0.01);
  // a closed room: four walls, floor and ceiling meet with no gaps
  for (const sx of [-1, 1]) put(wallGeo(0.12, RH + 0.24, DZ + 0.55, sx * (RW + 0.06), RH / 2, MZ - 0.12), M.wall, room, sx * (RW + 0.06), RH / 2, MZ - 0.12);
  put(wallGeo(RW * 2 + 0.24, RH + 0.24, 0.12, 0, RH / 2, FZ + 0.06), M.wall, room, 0, RH / 2, FZ + 0.06);
  const floor = put(new THREE.PlaneGeometry(RW * 2, DZ), M.floor, room, 0, 0, MZ); floor.rotation.x = -Math.PI / 2; floor.castShadow = false; floor.userData.floor = true;
  put(B(RW * 2 + 0.3, 0.12, DZ + 0.6), M.ceiling, room, 0, RH + 0.06, MZ - 0.1);
  // daylight behind the glass, in case any seam of the frames lets it show
  const outside = new THREE.Mesh(new THREE.PlaneGeometry(RW * 2 + 0.4, RH), new THREE.MeshBasicMaterial({ color: '#fff1dc' }));
  outside.position.set(0, RH / 2, WZ - 0.32); room.add(outside); noAO.push(outside);

  // Each wall gets its own frame: x runs along it from left to right as you face it, z comes out into the room.
  const wallGroup = (x, z, ry) => { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; room.add(g); return g; };
  const leftW = wallGroup(-RW, MZ, Math.PI / 2), rightW = wallGroup(RW, MZ, -Math.PI / 2), frontW = wallGroup(0, FZ, Math.PI), backW = wallGroup(0, WZ, 0);
  const LU = z => MZ - z, RU = z => z - MZ, FU = x => -x; // world position → place along the wall
  function crown(g, len) {
    put(RB(len, 0.11, 0.022, 0.006), M.trim, g, 0, RH - 0.055, 0.011);
    put(RB(len, 0.035, 0.075, 0.01), M.trim, g, 0, RH - 0.0175, 0.0375);
    put(RB(len, 0.022, 0.045, 0.006), M.trim, g, 0, RH - 0.122, 0.0225);
  }
  function baseboard(g, a0, a1, skip = []) {
    let a = a0; const segs = [];
    for (const [s0, s1] of skip) { if (s0 > a) segs.push([a, s0]); a = Math.max(a, s1); }
    if (a < a1) segs.push([a, a1]);
    for (const [s0, s1] of segs) put(RB(s1 - s0, 0.1, 0.014, 0.004), M.trim, g, (s0 + s1) / 2, 0.05, 0.007).castShadow = false;
  }
  crown(leftW, DZ); crown(rightW, DZ); crown(frontW, RW * 2); crown(backW, RW * 2);
  const DOOR_U = LU(-0.36);
  baseboard(leftW, -DZ / 2, DZ / 2, [[DOOR_U - 0.48, DOOR_U + 0.48]]); baseboard(rightW, -DZ / 2, DZ / 2); baseboard(frontW, -RW, RW); baseboard(backW, -RW, RW);

  // ---------- the three stained-glass windows ----------
  const glassT = glassTex();
  const glassM = new THREE.MeshBasicMaterial({ map: glassT }); glassM.color.setScalar(1.55);
  const glassM2 = new THREE.MeshBasicMaterial({ map: ctex(424, 1000, (g, w, h) => drawGlass(g, w, h, rng(17), true), { scale: 1.6 }) }); glassM2.color.setScalar(1.55);
  const glassPanes = [], FWD = 0.05, SWD = 0.042;
  for (const w of WINS) {
    const ww = w.x1 - w.x0, wh = w.y1 - w.y0;
    // the deep opening is lined in white, like the window reveals in his office
    for (const sx of [-1, 1]) { const ex = sx < 0 ? w.x0 : w.x1; put(B(0.012, wh, 0.13), M.trim, room, ex - sx * 0.006, w.cy, WZ - 0.065).castShadow = false; }
    put(B(ww, 0.012, 0.13), M.trim, room, w.cx, w.y1 - 0.006, WZ - 0.065).castShadow = false;
    put(RB(ww, 0.03, 0.17, 0.006), M.trim, room, w.cx, w.y0 + 0.015, WZ - 0.055);
    // the painted frame, and inside it the single opening leaf
    for (const [x, y, bw, bh] of [[w.cx, w.y1 - FWD / 2, ww, FWD], [w.cx, w.y0 + 0.03 + FWD / 2, ww, FWD], [w.x0 + FWD / 2, w.cy, FWD, wh], [w.x1 - FWD / 2, w.cy, FWD, wh]]) put(B(bw, bh, 0.07), M.sash, room, x, y, GZ);
    const ix0 = w.x0 + FWD, ix1 = w.x1 - FWD, iy0 = w.y0 + 0.03 + FWD, iy1 = w.y1 - FWD, iw = ix1 - ix0, ih = iy1 - iy0, icy = (iy0 + iy1) / 2;
    for (const [x, y, bw, bh] of [[w.cx, iy1 - SWD / 2, iw, SWD], [w.cx, iy0 + SWD / 2, iw, SWD], [ix0 + SWD / 2, icy, SWD, ih - 2 * SWD], [ix1 - SWD / 2, icy, SWD, ih - 2 * SWD]]) put(RB(bw, bh, 0.05, 0.004), M.sash, room, x, y, GZ + 0.035);
    // the latch on the leaf's left stile
    const latch = new THREE.Group(); latch.position.set(ix0 + SWD / 2, 1.81, GZ + 0.062); room.add(latch);
    const iron = std('#4a4440', { metalness: 0.7, roughness: 0.38 });
    put(RB(0.03, 0.085, 0.008, 0.002), iron, latch, 0, 0, 0);
    put(RB(0.014, 0.09, 0.014, 0.004), iron, latch, 0.004, -0.02, 0.011).rotation.z = 0.12;
    put(CY(0.007, 0.007, 0.02, 12), iron, latch, 0, 0.03, 0.01).rotation.x = Math.PI / 2;
    const gw = iw - 2 * SWD + 0.004, gh = ih - 2 * SWD + 0.004;
    const gl = new THREE.Mesh(new THREE.PlaneGeometry(gw, gh), w === WINS[2] ? glassM2 : glassM); gl.position.set(w.cx, icy, GZ + 0.03); room.add(gl); noAO.push(gl);
    glassPanes.push({ mesh: gl, x0: w.cx - gw / 2, x1: w.cx + gw / 2, y0: icy - gh / 2, y1: icy + gh / 2, z: GZ + 0.03 });
  }

  // ---------- light ----------
  const hemi = new THREE.HemisphereLight('#f4ecdc', '#8d7d6a', 0.42); scene.add(hemi);
  // Afternoon sun through each window. The light carries the colours of the glass onto the desk and the floor.
  const SUN = new THREE.Vector3(0.3, -0.62, 0.72).normalize(); // the way the sunlight travels
  const suns = [];
  {
    const R = new THREE.Matrix4(), v = new THREE.Vector3();
    for (const p of glassPanes) {
      const c = new THREE.Vector3((p.x0 + p.x1) / 2, (p.y0 + p.y1) / 2, p.z);
      const s = new THREE.SpotLight('#ffe6c4', 3.4, 0, 0.3, 0.02, 0);
      s.position.copy(c).addScaledVector(SUN, -9); s.target.position.copy(c);
      s.castShadow = true;
      const ms = PHONE ? 512 : 1024; s.shadow.mapSize.set(ms, ms);
      s.shadow.bias = -0.0005; s.shadow.normalBias = 0.025;
      s.shadow.camera.near = 6.5; s.shadow.camera.far = 15;
      // fit the cone, and the slide of the glass inside it, to the window as the sun sees it
      R.lookAt(s.position, c, UP).transpose();
      const q = [[p.x0, p.y1], [p.x1, p.y1], [p.x0, p.y0], [p.x1, p.y0]].map(([x, y]) => { v.set(x, y, p.z).sub(s.position).applyMatrix4(R); return [v.x / -v.z, v.y / -v.z]; });
      let t = 0; for (const [x, y] of q) t = Math.max(t, Math.abs(x), Math.abs(y)); t *= 1.05;
      let rmax = 0; for (const [x, y] of q) rmax = Math.max(rmax, Math.hypot(x, y) / t);
      const aMap = Math.atan(t), aCone = Math.atan(t * rmax * 1.05);
      s.angle = aCone; s.shadow.focus = aMap / aCone;
      s.map = glassSlide(q.map(([x, y]) => [(x / t + 1) / 2, (1 - y / t) / 2]));
      scene.add(s, s.target); suns.push(s);
    }
  }
  // the windows also glow softly into the room
  const winLights = WINS.map(w => {
    const l = new THREE.RectAreaLight('#ffe2c2', 1.6, w.x1 - w.x0 - 0.12, w.y1 - w.y0 - 0.12);
    l.position.set(w.cx, w.cy, WZ - 0.02); l.lookAt(w.cx, w.cy - 0.5, 3); scene.add(l); return l;
  });
  const bounce = new THREE.PointLight('#ffd2a0', 0.7, 4.5, 2); bounce.position.set(0.2, 0.5, 0.35); scene.add(bounce);
  const fill = new THREE.PointLight('#dde5f1', 0.5, 9, 2); fill.position.set(0.3, 2.5, 1.5); scene.add(fill);
  // recessed downlights, for the evening
  const downs = [];
  for (const [x, z] of [[-1.15, -1.3], [1.15, -1.3], [-1.15, 0.55], [1.15, 0.55], [-1.15, 2.4], [1.15, 2.4]]) {
    put(CY(0.075, 0.075, 0.012, 32), M.trim, room, x, RH - 0.006, z).castShadow = false;
    const disc = new THREE.Mesh(new THREE.CircleGeometry(0.055, 32), new THREE.MeshBasicMaterial({ color: '#cfc9be' }));
    disc.rotation.x = Math.PI / 2; disc.position.set(x, RH - 0.0125, z); room.add(disc); noAO.push(disc);
    downs.push({ m: disc.material });
  }
  // one real light for each pair of fittings is enough for the evening, and keeps the shaders small
  for (const z of [-1.3, 0.55, 2.4]) {
    const l = new THREE.SpotLight('#ffd9a8', 0, 0, 1.15, 0.7, 2); l.position.set(0, RH - 0.02, z); l.target.position.set(0, 0, z + 0.15); scene.add(l, l.target);
    downs.push({ l });
  }

  // shafts of sunlight in the air, one per window
  const beamMat = beamMaterial('#ffd9a8', 0.04);
  const beamGroup = new THREE.Group(); room.add(beamGroup);
  for (const p of glassPanes) {
    const L = 3.1, qd = [[p.x0, p.y0], [p.x1, p.y0], [p.x1, p.y1], [p.x0, p.y1]].map(([x, y]) => new THREE.Vector3(x, y, p.z));
    const far = qd.map(v => v.clone().addScaledVector(SUN, L));
    const pos = [], tt = [];
    for (let i = 0; i < 4; i++) {
      const a = qd[i], b = qd[(i + 1) % 4], c = far[(i + 1) % 4], d = far[i];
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
      let fr = root; while (fr && !fr.userData.dirFrame) fr = fr.parent;
      const dir = new THREE.Vector3(...(o.dir || [0, 0.55, 1])).normalize();
      let fixed = o.center ? new THREE.Vector3(...o.center) : null;
      if (fr) { fr.updateWorldMatrix(true, false); dir.applyQuaternion(fr.getWorldQuaternion(new THREE.Quaternion())); if (fixed) fixed = fr.localToWorld(fixed); }
      views[id] = { root, local: c, fixed, size: o.size ?? Math.max(s.x, s.y, s.z), frame: o.frame, dir };
    }
  }
  const toggles = {}, drawers = {};
  function onFocus(id, fn) { animators.push({ id, k: 0, fn }); }

  // ---------- desk ----------
  await step(0.38, 'Setting the desk');
  // Honey-coloured wood with a large black leather top, as in the photograph of him at work.
  // He sits with his back to the windows; everything on it is laid out for him, so the group is turned to face the room.
  const desk = new THREE.Group(); desk.position.set(0, 0, -2.25); desk.rotation.y = Math.PI; desk.userData.dirFrame = true; room.add(desk);
  desk.updateMatrixWorld(true);
  // 2.3 m long: the extra length is on his left, the side of the sofa (local -x is world +x)
  const DX = -0.15;
  block(-1.0, 1.3, -1.63, -0.77);
  put(RB(2.3, 0.045, 0.86, 0.012, 3), M.honey, desk, DX, DESK - 0.0225, -1.05);
  put(RB(2.26, 0.02, 0.82, 0.006), M.honeyDark, desk, DX, DESK - 0.054, -1.05);
  {
    const inlay = ctex(1212, 400, (g, w, h) => {
      const r = rng(77);
      g.fillStyle = '#121112'; g.fillRect(0, 0, w, h);
      for (let i = 0; i < 9000; i++) { g.fillStyle = `rgba(${r() < .5 ? '255,255,255' : '0,0,0'},${0.02 + r() * 0.03})`; g.fillRect(r() * w, r() * h, 1 + r() * 2, 1 + r() * 2); }
      g.strokeStyle = 'rgba(196,160,92,.7)'; g.lineWidth = 2; g.strokeRect(14, 14, w - 28, h - 28);
      g.strokeStyle = 'rgba(196,160,92,.35)'; g.lineWidth = 1; g.strokeRect(22, 22, w - 44, h - 44);
    }, { scale: 1.5 });
    put(RB(1.94, 0.004, 0.64, 0.002), std('#ffffff', { map: inlay, bumpMap: leatherTex('#777', 7), bumpScale: 0.6, roughness: 0.55 }), desk, DX, DESK - 0.0008, -1.06).castShadow = false;
  }
  const DRAWER_NAMES = { 'drawer-l1': 'Personal', 'drawer-l2': 'Letters', 'drawer-l3': 'Files A–L', 'drawer-r1': 'Tanya 5744', 'drawer-r2': 'Post', 'drawer-r3': 'Files M–Z' };
  const felt = std('#ffffff', { map: noiseTex('#22372b', 44, 0.06, 256), roughness: 1 });
  const chromePull = M.chrome;
  for (const sx of [-1, 1]) {
    const px = sx < 0 ? -1.03 : 0.73, side = sx < 0 ? 'l' : 'r';
    // carcass, open at the front so each drawer slides out of a real cavity
    for (const ex of [-1, 1]) put(RB(0.022, 0.64, 0.74, 0.006), M.honey, desk, px + ex * 0.239, 0.39, -1.07);
    put(B(0.456, 0.64, 0.02), M.honeyDark, desk, px, 0.39, -1.43);
    put(RB(0.48, 0.07, 0.72, 0.006), M.honeyDark, desk, px, 0.035, -1.07);
    put(B(0.456, 0.02, 0.72), M.honeyDark, desk, px, 0.08, -1.07);
    // the side facing visitors is panelled
    put(RB(0.36, 0.5, 0.014, 0.005), M.honey2, desk, px, 0.39, -1.447);
    for (const ry of [0.2825, 0.4875]) {
      put(B(0.456, 0.012, 0.7), M.honeyDark, desk, px, ry, -1.08);
      put(B(0.456, 0.02, 0.025), M.honey, desk, px, ry, -0.7125);
    }
    for (let i = 0; i < 3; i++) {
      const dy = 0.18 + i * 0.205, id = `drawer-${side}${3 - i}`;
      const dg = new THREE.Group(); dg.position.set(px, dy, -0.692); desk.add(dg);
      const fr = new THREE.Group(); dg.add(fr);
      put(RB(0.44, 0.185, 0.022, 0.006), M.honey2, fr, 0, 0, 0);
      const pull = put(CY(0.006, 0.006, 0.12, 16), chromePull, fr, 0, 0.04, 0.022); pull.rotation.z = Math.PI / 2;
      for (const ex of [-0.055, 0.055]) { const post = put(CY(0.005, 0.005, 0.02, 10), chromePull, fr, ex, 0.04, 0.014); post.rotation.x = Math.PI / 2; }
      put(B(0.078, 0.032, 0.003), M.chrome, fr, 0, -0.03, 0.0125);
      put(new THREE.PlaneGeometry(0.068, 0.024), std('#ffffff', { map: labelTex(DRAWER_NAMES[id]), roughness: 0.85 }), fr, 0, -0.03, 0.0142);
      const inner = new THREE.Group(); dg.add(inner);
      for (const ex of [-1, 1]) put(B(0.012, 0.13, 0.6), M.honey2, inner, ex * 0.2, -0.02, -0.311);
      put(B(0.412, 0.13, 0.012), M.honey2, inner, 0, -0.02, -0.605);
      put(B(0.412, 0.008, 0.6), M.honey2, inner, 0, -0.081, -0.311);
      if (i > 0) put(new THREE.PlaneGeometry(0.388, 0.588), felt, inner, 0, -0.0765, -0.311).rotation.x = -Math.PI / 2;
      drawers[id] = { g: dg, inner, k: 0, open: false, px, dy, low: i === 0, name: DRAWER_NAMES[id] };
      addObject(id, fr, { noView: true, noProxy: true });
      toggles[id] = () => toggleDrawer(id);
    }
  }
  put(RB(1.22, 0.07, 0.022, 0.005), M.honey2, desk, DX, 0.695, -0.692);
  put(B(1.26, 0.52, 0.02), M.honey, desk, DX, 0.44, -1.4);
  put(RB(1.08, 0.4, 0.014, 0.005), M.honey2, desk, DX, 0.44, -1.412);

  // his chair: a high-backed executive chair in black leather
  {
    const ch = new THREE.Group(); ch.position.set(0, 0, -2.04); room.add(ch);
    const blk = std('#ffffff', { map: leatherTex('#1a1a1c', 9), bumpMap: leatherTex('#777', 10), bumpScale: 1.2, roughness: 0.42 });
    const base = std('#1b1b1d', { roughness: 0.3, metalness: 0.5 });
    put(RB(0.54, 0.1, 0.5, 0.04, 3), blk, ch, 0, 0.5, 0.02);
    put(RB(0.5, 0.05, 0.46, 0.03, 3), blk, ch, 0, 0.56, 0.03);
    const back = new THREE.Group(); back.position.set(0, 0.55, -0.22); back.rotation.x = -0.12; ch.add(back);
    put(RB(0.54, 0.8, 0.1, 0.05, 3), blk, back, 0, 0.42, 0);
    for (let i = 0; i < 3; i++) put(RB(0.46, 0.2, 0.05, 0.03, 3), blk, back, 0, 0.18 + i * 0.22, 0.05);
    put(RB(0.4, 0.14, 0.06, 0.03, 3), blk, back, 0, 0.88, 0.04);
    for (const sx of [-1, 1]) {
      put(RB(0.07, 0.04, 0.38, 0.015), blk, ch, sx * 0.3, 0.72, 0.04);
      put(RB(0.03, 0.16, 0.03, 0.008), base, ch, sx * 0.3, 0.63, 0.04);
    }
    put(CY(0.028, 0.028, 0.3, 20), base, ch, 0, 0.3, 0);
    put(CY(0.05, 0.06, 0.05, 20), base, ch, 0, 0.42, 0);
    for (let i = 0; i < 5; i++) {
      const a = i * TAU / 5 + 0.3, arm = put(RB(0.33, 0.035, 0.05, 0.012), base, ch, Math.cos(a) * 0.15, 0.07, Math.sin(a) * 0.15); arm.rotation.y = -a;
      put(new THREE.SphereGeometry(0.025, 14, 10), base, ch, Math.cos(a) * 0.31, 0.025, Math.sin(a) * 0.31);
    }
    addObject('chair', ch, { noView: true, pad: 0.02 });
    block(-0.34, 0.34, -2.38, -1.7);
  }

  // ---------- cupboards and drawers that open ----------
  // Every cupboard door and drawer in the room is registered like the desk drawers: a click opens it (and closes
  // any other) and brings the view round to look inside; a second click, or Back, closes it.
  const openParts = [];
  function openable(id, kind, name, part, apply, look) {
    drawers[id] = { k: 0, open: false, apply, view: look, kind, name };
    toggles[id] = () => toggleDrawer(id);
    openParts.push([id, part]);
  }
  // the view into something open: in front of it and a little above, looking at a point inside
  function lookInto(parent, local, out = 0.8, up = 0.4) {
    return () => {
      parent.updateWorldMatrix(true, false);
      const target = parent.localToWorld(new THREE.Vector3(...local));
      const n = new THREE.Vector3(0, 0, 1).applyQuaternion(parent.getWorldQuaternion(new THREE.Quaternion()));
      return { pos: target.clone().addScaledVector(n, out).add(new THREE.Vector3(0, up, 0)), target };
    };
  }
  // a hollow cabinet body, open at the front (+z): bottom, top, sides, dividers, back and shelves
  function carcass(parent, mat, x0, x1, y0, y1, z0, z1, o = {}) {
    const t = o.t ?? 0.018, w = x1 - x0, h = y1 - y0, d = z1 - z0, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
    put(B(w, t, d), mat, parent, cx, y0 + t / 2, cz);
    put(B(w, t, d), mat, parent, cx, y1 - t / 2, cz);
    for (const x of [x0 + t / 2, x1 - t / 2, ...(o.dividers || [])]) put(B(t, h, d), mat, parent, x, (y0 + y1) / 2, cz);
    put(B(w, h, t), mat, parent, cx, (y0 + y1) / 2, z0 + t / 2);
    for (const sy of o.shelves || []) put(B(w - 2 * t, t, d - t), mat, parent, cx, sy, cz + t / 2);
    for (const ry of o.rails || []) put(B(w, t, 0.02), mat, parent, cx, ry, z1 - 0.01);
  }
  // a hinged door with its front at z; hinge 'l' or 'r' as you face it; handle(leaf, x) puts the handle at the free edge
  function cupDoor(parent, id, name, x0, x1, y0, y1, z, mat, hinge, look, o = {}) {
    const w = x1 - x0, h = y1 - y0, s = hinge === 'l' ? 1 : -1, t = o.t ?? 0.02;
    const pv = new THREE.Group(); pv.position.set(hinge === 'l' ? x0 : x1, (y0 + y1) / 2, z - t); parent.add(pv);
    const leaf = new THREE.Group(); leaf.position.set(s * w / 2, 0, 0); pv.add(leaf);
    put(RB(w - 0.004, h, t, 0.004), mat, leaf, 0, 0, t / 2);
    if (o.panel) put(RB(w - o.panel, h - o.panel, 0.008, 0.003), o.panelMat || mat, leaf, 0, 0, t + 0.004);
    o.handle?.(leaf, -s * (w / 2 - 0.045), t);
    openable(id, o.kind || 'Cupboard', name, pv, k => { pv.rotation.y = -s * k * 1.75; }, look);
    return leaf;
  }
  // a drawer with its front at z: front, box and a group for what is kept in it
  function drawerBox(parent, id, name, x0, x1, y0, y1, z, depth, frontMat, boxMat, travel, look, o = {}) {
    const w = x1 - x0, h = y1 - y0, t = o.t ?? 0.02;
    const g = new THREE.Group(); g.position.set((x0 + x1) / 2, (y0 + y1) / 2, z - t); parent.add(g);
    put(RB(w - 0.004, h, t, 0.004), frontMat, g, 0, 0, t / 2);
    const bh = h - 0.035, by = -h / 2 + 0.012 + bh / 2;
    for (const sx of [-1, 1]) put(B(0.012, bh, depth), boxMat, g, sx * (w / 2 - 0.022), by, -depth / 2);
    put(B(w - 0.044, bh, 0.012), boxMat, g, 0, by, -depth + 0.006);
    put(B(w - 0.044, 0.008, depth), boxMat, g, 0, -h / 2 + 0.016, -depth / 2);
    const inner = new THREE.Group(); inner.position.set(0, -h / 2 + 0.02, 0); g.add(inner);
    o.handle?.(g, t);
    const z0 = g.position.z;
    openable(id, o.kind || 'Drawer', name, g, k => { g.position.z = z0 + k * travel; }, look);
    return inner;
  }
  // what is kept inside: labelled boxes, stacks of paper, rows of books, hanging files
  function keptBox(parent, x, y, z, w, h, d, color, a, b) {
    put(RB(w, h, d, 0.003), std(color, { roughness: 0.75 }), parent, x, y + h / 2, z);
    if (a) put(new THREE.PlaneGeometry(Math.min(w * 0.8, 0.11), Math.min(h * 0.55, 0.042)), std('#ffffff', { map: labelTex(a, b), roughness: 0.8 }), parent, x, y + h / 2, z + d / 2 + 0.001).castShadow = false;
  }
  function keptPapers(parent, x, y, z, w, d, h, seed) {
    put(B(w, h, d), [pageEdge, pageEdge, std('#ffffff', { map: letterTex(seed, { typed: true, lines: 14 }), roughness: 0.9 }), pageEdge, pageEdge, pageEdge], parent, x, y + h / 2, z);
  }
  function keptBooks(parent, x, y, z, n, w, h, d, color, title) {
    const sp = std('#ffffff', { map: spineSetTex(color, title, '#c9a75a'), roughness: 0.55 }), cv = std(color, { roughness: 0.6 });
    for (let k = 0; k < n; k++) put(B(w, h, d), [cv, cv, pageEdge, pageEdge, sp, cv], parent, x + (k - (n - 1) / 2) * (w + 0.002), y + h / 2, z);
  }
  function tabTex(text) {
    return ctex(120, 36, (g, w, h) => { g.fillStyle = '#f6f2e6'; g.fillRect(0, 0, w, h); g.fillStyle = '#26261f'; g.font = `600 17px ${SANS}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, w / 2, h / 2 + 1); }, { scale: 2 });
  }
  function hangingFiles(parent, w, depth, labels, seed) {
    const n = 14, m4 = new THREE.Matrix4(), qq = new THREE.Quaternion(), cc = new THREE.Color();
    const im = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), std('#ffffff', { roughness: 0.8 }), n);
    for (let k = 0; k < n; k++) {
      m4.compose(new THREE.Vector3(0, 0.105, -0.035 - k * (depth - 0.07) / (n - 1)), qq, new THREE.Vector3(w - 0.06, 0.2, 0.004));
      im.setMatrixAt(k, m4); im.setColorAt(k, cc.set(k % 2 ? '#3f6b4a' : '#4c7a57'));
    }
    parent.add(im);
    for (const sx of [-1, 1]) put(CY(0.003, 0.003, depth - 0.03, 8), M.brass, parent, sx * (w / 2 - 0.03), 0.205, -depth / 2).rotation.x = Math.PI / 2;
    labels.forEach((tx, k) => {
      const tb = put(new THREE.PlaneGeometry(0.06, 0.018), std('#ffffff', { map: tabTex(tx), roughness: 0.8 }), parent, -w / 2 + 0.07 + (k % 4) * (w - 0.14) / 3, 0.215, -0.035 - (k * 3 + 1) * (depth - 0.07) / (n - 1) + 0.002);
      tb.castShadow = false;
    });
  }
  // banker's lamp
  const lamp = new THREE.Group(); lamp.position.set(-0.8, DESK, -1.32); lamp.rotation.y = 0; desk.add(lamp);
  put(CY(0.075, 0.085, 0.022, 40), M.oldBrass, lamp, 0, 0.011, 0);
  put(CY(0.009, 0.009, 0.3, 16), M.oldBrass, lamp, 0, 0.17, 0);
  put(new THREE.TorusGeometry(0.05, 0.005, 8, 32, Math.PI), M.oldBrass, lamp, 0, 0.31, 0);
  const shadeMat = std('#1d5a38', { roughness: 0.12, metalness: 0.1, side: THREE.DoubleSide, emissive: '#ffcf7a', emissiveIntensity: 0.06 });
  const shade = put(CY(0.068, 0.068, 0.27, 40, true, 0, Math.PI), shadeMat, lamp, 0, 0.34, 0); shade.rotation.z = Math.PI / 2;
  const shadeIn = put(CY(0.064, 0.064, 0.265, 40, true, 0, Math.PI), std('#fff6e6', { emissive: '#ffd9a0', emissiveIntensity: 0.6, side: THREE.BackSide }), lamp, 0, 0.34, 0); shadeIn.rotation.z = Math.PI / 2;
  for (const sx of [-1, 1]) { const cap = put(CY(0.07, 0.07, 0.006, 40, false, 0, Math.PI), M.oldBrass, lamp, sx * 0.137, 0.34, 0); cap.rotation.z = Math.PI / 2; }
  const lampLight = new THREE.PointLight('#ffc27a', 0.07, 0.7, 2); lampLight.position.set(0, 0.3, 0); lamp.add(lampLight);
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
    lampSpot.intensity = 6 * k; lampLight.intensity = 0.07 * k;
    shadeInM.emissiveIntensity = 0.03 + 1.6 * k; shadeM.emissiveIntensity = 0.09 * k;
    bulbM.color.set('#fff1d6').multiplyScalar(0.25 + 2.4 * k);
  }

  // Gemara, glasses → "about"
  const study = new THREE.Group(); study.position.set(0, DESK + 0.006, -0.95); study.rotation.y = 0; desk.add(study);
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
  const cvP = new THREE.Group(); cvP.position.set(0, 0.029, 0); cvP.rotation.z = -Math.PI; a1.add(cvP);
  put(RB(0.3, 0.012, 0.35, 0.004), burg, cvP, -0.152, -0.023, 0);
  put(RB(0.3, 0.012, 0.35, 0.004), burg, a1, 0.152, 0.006, 0);
  {
    const cg = new THREE.PlaneGeometry(0.27, 0.32); cg.rotateZ(Math.PI);
    const ct = ctex(540, 640, (g, w, h) => {
      const r = rng(64), bg = '#5e1a25', gold = '#cfae62';
      g.fillStyle = bg; g.fillRect(0, 0, w, h);
      for (let i = 0; i < w; i += 2) { g.fillStyle = `rgba(255,255,255,${0.015 + r() * 0.03})`; g.fillRect(i, 0, 1, h); }
      for (let i = 0; i < h; i += 2) { g.fillStyle = `rgba(0,0,0,${0.03 + r() * 0.05})`; g.fillRect(0, i, w, 1); }
      g.strokeStyle = gold; g.lineWidth = 3; g.strokeRect(26, 26, w - 52, h - 52); g.lineWidth = 1.2; g.strokeRect(38, 38, w - 76, h - 76);
      drawGables(g, w / 2, 235, 150, gold, 3);
      g.fillStyle = gold; g.textAlign = 'center';
      g.font = `700 44px ${SERIF}`; g.fillText('Rabbi Shabsi Alpern', w / 2, 340);
      g.font = `italic 26px ${SERIF}`; g.fillText('A life in photographs', w / 2, 384);
      for (let i = 0; i < 600; i++) { g.fillStyle = bg; g.globalAlpha = 0.5; g.fillRect(r() * w, r() * h, 2, 2); }
      g.globalAlpha = 1;
    }, { scale: 2 });
    put(cg, std('#ffffff', { map: ct, roughness: 0.75 }), cvP, -0.152, -0.0292, 0).rotation.x = Math.PI / 2;
  }
  put(RB(0.024, 0.012, 0.35, 0.004), burg, a1, 0, 0.006, 0);
  const blackEdge = std('#2a2421', { roughness: 0.9 });
  const PB = { base: photoBase };
  const pL = photoPageTex([{ file: 'speaking-in-brazil-1961.jpg', x: 260, y: 255, w: 370, h: 280, rot: -0.02, cap: 'Brasil, 1961' }], { ...PB, seed: 20 });
  const pR = photoPageTex([{ file: 'city-hall-5737.jpg', x: 250, y: 160, w: 280, h: 190, rot: 0.03, cap: 'Câmara Municipal, 1977' }, { file: 'inauguration-5739.jpg', x: 268, y: 425, w: 280, h: 190, rot: -0.025, cap: 'Beit Chabad, 1979' }], { ...PB, seed: 21 });
  const pR2 = photoPageTex([{ file: 'bar-mitzvah-suriname.jpg', x: 255, y: 165, w: 300, h: 170, rot: -0.02, cap: 'Suriname' }, { file: 'lchaim-curitiba.jpg', x: 262, y: 425, w: 290, h: 190, rot: 0.02, cap: 'Curitiba' }], { ...PB, seed: 22 });
  const pBack = photoPageTex([{ file: 'tanya-from-the-rebbe-5750.jpg', crop: [0.027, 0, 0.032, 0], x: 260, y: 260, w: 390, h: 275, rot: 0.015, cap: 'Yud Shevat 5750' }], { ...PB, seed: 23 });
  pBack.center.set(0.5, 0.5); pBack.rotation = Math.PI;
  put(B(0.285, 0.016, 0.33), [blackEdge, blackEdge, std('#ffffff', { map: pL, roughness: 0.8 }), blackEdge, blackEdge, blackEdge], cvP, -0.145, -0.009, 0).rotation.z = 0.03;
  put(B(0.285, 0.014, 0.33), [blackEdge, blackEdge, std('#ffffff', { map: pR2, roughness: 0.8 }), blackEdge, blackEdge, blackEdge], a1, 0.145, 0.019, 0).rotation.z = -0.03;
  const leafPivot = new THREE.Group(); leafPivot.position.set(0, 0.029, 0); a1.add(leafPivot);
  const leafGeo = new THREE.PlaneGeometry(0.28, 0.325); leafGeo.translate(0.14, 0, 0);
  const leafFront = put(leafGeo, std('#ffffff', { map: pR, roughness: 0.8 }), leafPivot); leafFront.rotation.x = -Math.PI / 2;
  const leafBack = put(leafGeo.clone(), std('#ffffff', { map: pBack, roughness: 0.8 }), leafPivot); leafBack.rotation.x = Math.PI / 2; leafBack.position.y = -0.001;
  onFocus('albums', k => { cvP.rotation.z = -Math.PI * (1 - Math.min(1, k / 0.55)); leafPivot.rotation.z = Math.max(0, (k - 0.5) / 0.5) * Math.PI * 0.985; });

  // desk photo frame — Mrs. Yael Alpern
  const frame = new THREE.Group(); frame.position.set(-0.5, DESK, -1.33); frame.rotation.y = 0.16; desk.add(frame);
  const fBody = new THREE.Group(); fBody.position.y = 0.0; frame.add(fBody);
  const fTilt = new THREE.Group(); fTilt.rotation.x = -0.12; fBody.add(fTilt);
  put(RB(0.2, 0.26, 0.016, 0.005), M.silver, fTilt, 0, 0.13, 0);
  put(B(0.164, 0.224, 0.002), std('#f1ece0', { roughness: 0.9 }), fTilt, 0, 0.13, 0.008);
  const yaelPhoto = put(new THREE.PlaneGeometry(0.13, 0.17), std('#ffffff', { map: printTex('woman', 74), roughness: 0.35 }), fTilt, 0, 0.135, 0.0095);
  const strut = put(B(0.03, 0.2, 0.004), M.black, fTilt, 0, 0.1, -0.05); strut.rotation.x = 0.45;
  addObject('yael', frame, { dir: [0.3, 0.22, 0.95] });
  onFocus('yael', k => { fBody.rotation.y = -k * 0.3; });

  // the hexagonal wooden tzedakah box at the front of his desk, his pen cup behind it, as in the photograph
  const push = new THREE.Group(); push.position.set(0.8, DESK, -1.36); push.rotation.y = 0.26; desk.add(push);
  const tzSide = std('#ffffff', { map: tzedakahTex(), roughness: 0.48 }), tzTop = std('#ffffff', { map: woodTex('#9a6a3a', '#4a2a10', 24, { w: 256, h: 256 }), roughness: 0.45 });
  put(CY(0.046, 0.046, 0.12, 6), [tzSide, tzTop, tzTop], push, 0, 0.06, 0);
  put(CY(0.05, 0.05, 0.012, 6), tzTop, push, 0, 0.126, 0);
  put(B(0.034, 0.002, 0.005), M.black, push, 0, 0.1325, 0);
  const coin = put(CY(0.011, 0.011, 0.0022, 28), std('#c9a24a', { metalness: 1, roughness: 0.3 }), push, 0, 0.22, 0); coin.rotation.x = Math.PI / 2; coin.visible = false; coin.castShadow = false;
  addObject('pushka', push, { noView: true, pad: 0.03 });
  let coinT = -1, coins = 0;
  toggles.pushka = () => { if (coinT >= 0) return; coinT = 0; coin.visible = true; sfx('coin'); };
  {
    const cup = new THREE.Group(); cup.position.set(0.8, DESK, -1.2); desk.add(cup);
    const cupM = std('#141414', { roughness: 0.35, side: THREE.DoubleSide });
    put(CY(0.036, 0.033, 0.1, 32, true), cupM, cup, 0, 0.05, 0);
    put(CY(0.033, 0.033, 0.004, 32), cupM, cup, 0, 0.002, 0);
    [['#121212', 0.01, 0.006, 0.12], ['#1d2f5a', -0.012, 0.004, -0.1], ['#c99a2e', 0.002, -0.012, 0.06]].forEach(([c, x, z, r]) => { const p = put(CY(0.0045, 0.0045, 0.15, 12), std(c, { roughness: 0.3 }), cup, x, 0.08, z); p.rotation.set(r, 0, -r * 0.6); });
  }
  // two flat wire baskets at the end of the desk, on his left: what is for today, and everything else
  {
    const wireT = ctex(256, 256, (g, w, h) => {
      g.clearRect(0, 0, w, h); g.fillStyle = '#ffffff';
      for (let i = 0; i <= 16; i++) { const p = Math.round(i * (w - 3) / 16); g.fillRect(p, 0, 3, h); g.fillRect(0, p, w, 3); }
    });
    const wireM = std('#2a2a2c', { map: wireT, alphaMap: wireT, alphaTest: 0.5, transparent: false, metalness: 0.75, roughness: 0.35, side: THREE.DoubleSide });
    const rimM = std('#202022', { metalness: 0.8, roughness: 0.3 });
    function basket(x, z, label, seed, n) {
      const bk = new THREE.Group(); bk.position.set(x, DESK, z); desk.add(bk);
      const W = 0.27, D = 0.34, H = 0.06, HF = 0.035;
      const base = put(new THREE.PlaneGeometry(W, D), wireM, bk, 0, 0.004, 0); base.rotation.x = -Math.PI / 2; base.castShadow = false;
      for (const sx of [-1, 1]) { const sd = put(new THREE.PlaneGeometry(D, H), wireM, bk, sx * W / 2, H / 2 + 0.004, 0); sd.rotation.y = Math.PI / 2; sd.castShadow = false; }
      put(new THREE.PlaneGeometry(W, H), wireM, bk, 0, H / 2 + 0.004, -D / 2).castShadow = false;
      put(new THREE.PlaneGeometry(W, HF), wireM, bk, 0, HF / 2 + 0.004, D / 2).castShadow = false;
      // the rims, and four little feet
      for (const sz of [-1, 1]) put(CY(0.0022, 0.0022, W, 8), rimM, bk, 0, sz < 0 ? H + 0.004 : HF + 0.004, sz * D / 2).rotation.z = Math.PI / 2;
      for (const sx of [-1, 1]) { const rr = put(CY(0.0022, 0.0022, D, 8), rimM, bk, sx * W / 2, (H + HF) / 2 + 0.004, 0); rr.rotation.x = Math.PI / 2 + Math.atan2(H - HF, D); }
      for (const [fx, fz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) put(CY(0.004, 0.004, 0.004, 8), rimM, bk, fx * (W / 2 - 0.02), 0.002, fz * (D / 2 - 0.02));
      // the label clipped to the front
      const lb = put(new THREE.PlaneGeometry(0.075, 0.028), std('#ffffff', { map: labelTex(label[0], label[1]), roughness: 0.8 }), bk, 0, HF * 0.55 + 0.004, D / 2 + 0.002); lb.castShadow = false;
      // squared papers inside
      for (let i = 0; i < n; i++) put(B(0.21, 0.0012, 0.297), [M.paper, M.paper, std('#ffffff', { map: letterTex(seed + i, { typed: true, lines: 14 }), roughness: 0.9 }), M.paper, M.paper, M.paper], bk, 0, 0.0065 + i * 0.0013, 0.0);
      return bk;
    }
    basket(-1.12, -0.86, ['Today', 'hoje'], 310, 4);
    basket(-1.12, -1.25, ['Other', 'outros'], 320, 7);
  }

  // iMac with a live screen
  const imac = new THREE.Group(); imac.position.set(0.42, DESK, -1.27); imac.rotation.y = -0.1; desk.add(imac);
  put(RB(0.56, 0.37, 0.012, 0.012, 4), M.alu, imac, 0, 0.255, 0);
  put(B(0.544, 0.305, 0.001), M.white, imac, 0, 0.278, 0.0062);
  const scr = document.createElement('canvas'); scr.width = 1024; scr.height = 576;
  const scrTex = new THREE.CanvasTexture(scr); scrTex.colorSpace = THREE.SRGBColorSpace; scrTex.anisotropy = ANISO;
  const scrMat = new THREE.MeshBasicMaterial({ map: scrTex }); scrMat.color.setScalar(1.35);
  const scrMesh = put(new THREE.PlaneGeometry(0.522, 0.294), scrMat, imac, 0, 0.278, 0.0068); scrMesh.castShadow = false;
  const stand = put(RB(0.13, 0.24, 0.008, 0.003), M.alu, imac, 0, 0.12, -0.035); stand.rotation.x = -0.2;
  put(RB(0.15, 0.006, 0.14, 0.003), M.alu, imac, 0, 0.003, -0.04);
  const kb = put(RB(0.28, 0.008, 0.11, 0.004), [M.alu, M.alu, std('#ffffff', { map: keyboardTex(), roughness: 0.4 }), M.alu, M.alu, M.alu], desk, 0.41, DESK + 0.004, -1.02); kb.rotation.y = -0.1;
  const mouse = put(new THREE.SphereGeometry(0.03, 32, 20), M.white, desk, 0.66, DESK + 0.002, -1.04); mouse.scale.set(0.62, 0.22, 1.05);
  addObject('videos', imac, { dir: [-0.2, 0.26, 1], size: 0.42 });
  addObject('videos', kb, { noView: true });

  // archive tray with clippings and the City Hall scroll
  const tray = new THREE.Group(); tray.position.set(-0.06, 1.055, FZ - 0.265); tray.rotation.y = Math.PI - 0.04; room.add(tray);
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
    const g = new THREE.Group(); g.position.set(-0.08, DF, -0.13);
    flat(new THREE.PlaneGeometry(0.17, 0.105), std('#ffffff', { map: oldEnvelopeTex(31), roughness: 0.88 }), g, 0, 0.001, 0.006);
    flat(new THREE.PlaneGeometry(0.17, 0.105), std('#ffffff', { map: oldEnvelopeTex(32), roughness: 0.88 }), g, 0.004, 0.0024, -0.004);
    const rib = std('#7d93b2', { roughness: 0.55 });
    put(B(0.176, 0.0016, 0.011), rib, g, 0.004, 0.0036, -0.004); put(B(0.011, 0.0016, 0.11), rib, g, 0.03, 0.0038, -0.004);
    for (const sx of [-1, 1]) { const bw = put(new THREE.TorusGeometry(0.009, 0.0025, 8, 20), rib, g, 0.03 + sx * 0.009, 0.0048, -0.004); bw.rotation.x = Math.PI / 2; bw.scale.set(1, 0.55, 1); }
    inDrawer('drawer-l2', 'chana', g);
    // and a bar of milk chocolate, opened at one end
    const choc = new THREE.Group(); choc.position.set(0.105, DF + 0.0065, -0.2); choc.rotation.y = Math.PI / 2 + 0.06; drawers['drawer-l2'].inner.add(choc);
    const wrapT = ctex(150, 320, (cg, w, h) => {
      cg.fillStyle = '#5a1a22'; cg.fillRect(0, 0, w, h);
      cg.fillStyle = '#c9a24a'; cg.fillRect(0, 34, w, 5); cg.fillRect(0, h - 70, w, 5);
      cg.save(); cg.translate(w / 2, h / 2 - 20); cg.rotate(-Math.PI / 2);
      cg.fillStyle = '#f6e7c8'; cg.textAlign = 'center'; cg.font = `700 30px ${SERIF}`; cg.fillText('Chocolate', 0, -4);
      cg.font = `500 18px ${SANS}`; cg.fillText('ao leite · 90 g', 0, 24); cg.restore();
    }, { scale: 2 });
    const wrapM = std('#ffffff', { map: wrapT, roughness: 0.45 }), wrapSide = std('#5a1a22', { roughness: 0.45 });
    put(RB(0.075, 0.012, 0.12, 0.002), [wrapSide, wrapSide, wrapM, wrapSide, wrapSide, wrapSide], choc, 0, 0, 0.02);
    put(RB(0.072, 0.011, 0.012, 0.002), M.silver, choc, 0, 0, -0.046);
    const sqT = ctex(128, 96, (cg, w, h) => { cg.fillStyle = '#4a2a17'; cg.fillRect(0, 0, w, h); cg.strokeStyle = '#2e1a0e'; cg.lineWidth = 4; for (let i = 1; i < 4; i++) { cg.beginPath(); cg.moveTo(i * w / 4, 0); cg.lineTo(i * w / 4, h); cg.stroke(); } cg.beginPath(); cg.moveTo(0, h / 2); cg.lineTo(w, h / 2); cg.stroke(); });
    const sqM = std('#ffffff', { map: sqT, roughness: 0.5 }), cM = std('#4a2a17', { roughness: 0.5 });
    put(B(0.068, 0.008, 0.026), [cM, cM, sqM, cM, cM, cM], choc, 0, -0.001, -0.065);
    const ab = put(RB(0.09, 0.016, 0.12, 0.003), [M.paper, std('#2b3a5a', { roughness: 0.5 }), std('#ffffff', { map: bookCoverTex('#2b3a5a', 'Endereços', '#d9c08a', 9), roughness: 0.5 }), M.paper, M.paper, M.paper], drawers['drawer-l2'].inner, 0.12, DF + 0.008, -0.075);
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
    inDrawer('drawer-r2', 'stamps', g);
  }
  {
  // Post: the airmail letters, ready for the airport. Personal: his pen tray, at the back of the drawer
  const letter = new THREE.Group(); letter.position.set(0.075, DF + 0.0035, -0.14);
  const envLift = new THREE.Group(); letter.add(envLift);
  const env = put(new THREE.PlaneGeometry(0.22, 0.11), std('#ffffff', { map: envelopeTex(), roughness: 0.85, side: THREE.DoubleSide }), envLift, 0, 0.001, 0); env.rotation.x = -Math.PI / 2;
  // a second, older letter squared beneath it
  const env2 = put(new THREE.PlaneGeometry(0.22, 0.11), std('#ffffff', { map: envelopeTex(1), roughness: 0.85, side: THREE.DoubleSide }), letter, 0, -0.002, 0); env2.rotation.x = -Math.PI / 2;
  inDrawer('drawer-r2', 'letters', letter, { size: 0.3 });
  // pen tray: fountain pen, pencil and a ruler, laid parallel
  const pens = new THREE.Group(); pens.position.set(0.02, DF, -0.35); drawers['drawer-l1'].inner.add(pens);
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

  // ---------- the wall of letters, the console and the pictures ----------
  await step(0.5, 'Hanging the letters');
  for (const g of [leftW, rightW, frontW, backW]) g.userData.dirFrame = true;
  const TOPLINE = 2.03;
  const moldM = std('#3b2416', { map: T.walnut2, roughness: 0.38, bumpMap: T.walnut2, bumpScale: 1 });
  const matM = std('#f1ebdd', { map: T.paper, roughness: 0.95 });
  function hangFrame(x, w, h, o = {}) {
    const g = new THREE.Group(); g.position.set(x, (o.top ?? TOPLINE) - h / 2, 0.002); o.parent.add(g);
    const mw = o.mold ?? 0.045, depth = o.depth ?? 0.035, mm = o.moldMat || moldM;
    for (const [fx, fy, fw, fh] of [[0, h / 2 - mw / 2, w, mw], [0, -h / 2 + mw / 2, w, mw], [-w / 2 + mw / 2, 0, mw, h - 2 * mw], [w / 2 - mw / 2, 0, mw, h - 2 * mw]]) put(RB(fw, fh, depth, 0.006), mm, g, fx, fy, depth / 2);
    put(B(w - 2 * mw + 0.004, h - 2 * mw + 0.004, 0.006), o.mat || matM, g, 0, 0, 0.006);
    const pw = o.pw, ph = o.ph;
    const photo = put(new THREE.PlaneGeometry(pw, ph), std(o.placeholder ? '#ffffff' : '#b9b09e', { map: o.placeholder || null, roughness: 0.45 }), g, 0, o.py || 0, 0.0095);
    if (o.fillet) for (const [fx, fy, fw, fh] of [[0, ph / 2 + 0.004, pw + 0.012, 0.005], [0, -ph / 2 - 0.004, pw + 0.012, 0.005], [-pw / 2 - 0.004, 0, 0.005, ph + 0.012], [pw / 2 + 0.004, 0, 0.005, ph + 0.012]]) put(B(fw, fh, 0.003), M.oldBrass, g, fx, fy + (o.py || 0), 0.0105);
    const gl = new THREE.Mesh(new THREE.PlaneGeometry(w - 2 * mw, h - 2 * mw), M.glass); gl.position.z = 0.013; g.add(gl); noAO.push(gl);
    return { g, photo };
  }
  // a brass picture light over a frame
  function picLightOver(parent, u, top, z0, worldPos, worldTarget, len = 0.26) {
    const pl = new THREE.Group(); pl.position.set(u, top + 0.06, z0); parent.add(pl);
    put(CY(0.014, 0.014, len, 24), M.brass, pl, 0, 0, 0.05).rotation.z = Math.PI / 2;
    put(CY(0.005, 0.005, 0.07, 10), M.brass, pl, 0, -0.02, 0.015).rotation.x = Math.PI / 2;
    put(CY(0.02, 0.02, 0.008, 20), M.brass, pl, 0, -0.02, 0.0).rotation.x = Math.PI / 2;
    const s = new THREE.SpotLight('#ffd7a0', 0.5, 1.3, 0.8, 0.7, 2);
    s.position.copy(worldPos); s.target.position.copy(worldTarget); scene.add(s, s.target);
    return s;
  }

  // Float frames, as on his wall: thin chrome, two panes of glass, the document held in the middle
  // with the wall showing through around it.
  const floatM = std('#d8dbc7', { roughness: 0.55, map: noiseTex('#ffffff', 31, 0.02, 128) });
  const edgeM = std('#9cae97', { roughness: 0.25 });
  const pinM = new THREE.MeshPhysicalMaterial({ color: '#ffffff', roughness: 0.05, clearcoat: 1, transparent: true, opacity: 0.55 });
  const docMeshes = [];
  function floatFrame(parent, u, cy, fw, fh, pw, ph, file, id, o = {}) {
    const g = new THREE.Group(); g.position.set(u, cy, 0.002); parent.add(g);
    const mw = 0.011, depth = 0.026;
    for (const [fx, fy, bw, bh] of [[0, fh / 2 - mw / 2, fw, mw], [0, -fh / 2 + mw / 2, fw, mw], [-fw / 2 + mw / 2, 0, mw, fh - 2 * mw], [fw / 2 - mw / 2, 0, mw, fh - 2 * mw]]) put(RB(bw, bh, depth, 0.003), M.chrome, g, fx, fy, depth / 2);
    put(B(fw - 2 * mw, fh - 2 * mw, 0.004), floatM, g, 0, 0, 0.006).castShadow = false;
    const iw = fw - 2 * mw, ih = fh - 2 * mw;
    for (const [fx, fy, bw, bh] of [[0, ih / 2 - 0.002, iw, 0.004], [0, -ih / 2 + 0.002, iw, 0.004], [-iw / 2 + 0.002, 0, 0.004, ih], [iw / 2 - 0.002, 0, 0.004, ih]]) put(B(bw, bh, 0.002), edgeM, g, fx, fy, 0.0085).castShadow = false;
    const doc = put(new THREE.PlaneGeometry(pw, ph), std('#efeadf', { roughness: 0.8 }), g, 0, o.py || 0, 0.0112);
    if (o.pins) for (const sx of [-1, 1]) put(new THREE.SphereGeometry(0.0042, 10, 8), pinM, g, sx * (pw / 2 - 0.013), (o.py || 0) + ph / 2 - 0.013, 0.0128);
    const gl = new THREE.Mesh(new THREE.PlaneGeometry(iw, ih), M.glass); gl.position.z = depth - 0.003; g.add(gl); noAO.push(gl);
    docMeshes.push([doc, file, pw / ph]);
    if (id) addObject(id, g, { dir: [0, 0.03, 1], size: Math.max(fw, fh) * 1.04 });
    return g;
  }

  // the corner by the window: the President's signed photograph, the Oval Office delegation, the staff's 40-year card
  const BUSH_U = LU(-2.405);
  floatFrame(leftW, BUSH_U, 1.97, 0.31, 0.28, 0.264, 0.22, 'office/bush-signed.jpg', 'bush-signed');
  floatFrame(leftW, BUSH_U, 1.61, 0.30, 0.26, 0.264, 0.213, 'office/oval-office.jpg', 'oval-office');
  floatFrame(leftW, BUSH_U + 0.005, 1.265, 0.36, 0.29, 0.303, 0.219, 'office/card-40-anos.jpg', 'card-40');

  // the fluted white pilaster between the letters and the window, repeated at the far window corner
  // and between the door and his portrait
  function pilaster(wall, u) {
    const pil = new THREE.Group(); pil.position.set(u, 0, 0); wall.add(pil);
    const shaftH = RH - 0.5;
    put(RB(0.2, 0.22, 0.072, 0.006), M.trim, pil, 0, 0.11, 0.036);
    put(RB(0.18, 0.03, 0.062, 0.006), M.trim, pil, 0, 0.235, 0.031);
    put(RB(0.16, shaftH, 0.05, 0.004), M.trim, pil, 0, 0.25 + shaftH / 2, 0.025);
    const fluteT = ctex(32, 8, (g, w, h) => { const gr = g.createLinearGradient(0, 0, w, 0); gr.addColorStop(0, '#9c968c'); gr.addColorStop(0.45, '#d9d3c8'); gr.addColorStop(1, '#fbf8f2'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
    const fluteM = std('#ffffff', { map: fluteT, roughness: 0.5 });
    for (const fx of [-0.05, -0.017, 0.017, 0.05]) put(new THREE.PlaneGeometry(0.018, shaftH - 0.16), fluteM, pil, fx, 0.25 + shaftH / 2, 0.0505).castShadow = false;
    put(RB(0.19, 0.05, 0.065, 0.006), M.trim, pil, 0, 0.25 + shaftH + 0.025, 0.032);
    put(RB(0.22, 0.035, 0.08, 0.006), M.trim, pil, 0, 0.25 + shaftH + 0.067, 0.04);
  }
  pilaster(leftW, LU(-2.13)); pilaster(rightW, RU(-2.38)); pilaster(leftW, LU(0.41));

  // the console under the letters, in honey-coloured wood like the desk
  let togetherPhoto = null;
  {
    const con = new THREE.Group(); con.position.set(LU(-1.8), 0, 0); leftW.add(con);
    const CL = 1.56, CDp = 0.42, CHt = 0.78;
    put(RB(CL, 0.035, CDp + 0.012, 0.008), M.honey, con, 0, CHt - 0.0175, CDp / 2 + 0.006);
    // a hollow body in three bays, each with a drawer above and a cupboard below, all of which open
    carcass(con, M.honey, -CL / 2 + 0.01, CL / 2 - 0.01, 0.08, CHt - 0.035, 0.004, CDp - 0.005, { dividers: [-CL / 6, CL / 6], shelves: [0.33], rails: [0.6] });
    put(RB(CL - 0.08, 0.08, CDp - 0.07, 0.004), std('#3a281a', { roughness: 0.6 }), con, 0, 0.04, CDp / 2 - 0.03);
    const pullH = (g, t) => {
      put(CY(0.005, 0.005, 0.13, 12), M.chrome, g, 0, 0, t + 0.024).rotation.z = Math.PI / 2;
      for (const ex of [-0.05, 0.05]) put(CY(0.004, 0.004, 0.02, 8), M.chrome, g, ex, 0, t + 0.014).rotation.x = Math.PI / 2;
    };
    const pullV = (leaf, x, t) => put(CY(0.005, 0.005, 0.1, 12), M.chrome, leaf, x, 0.125, t + 0.014);
    const DRW = [['Stationery', 'envelopes and pads'], ['Pens and stamps', ''], ['Cards and keys', '']];
    const CUP = [['Chabad News', 'spare copies'], ['Tanyas', 'to give away'], ['Paper', 'and envelopes']];
    for (let i = 0; i < 3; i++) {
      const bx = -CL / 2 + CL / 6 + i * CL / 3, bw = CL / 3 - 0.014;
      const dIn = drawerBox(con, `con-d${i + 1}`, `Console, ${DRW[i][0].toLowerCase()}`, bx - bw / 2, bx + bw / 2, CHt - 0.175, CHt - 0.045, CDp + 0.01, 0.34, M.honey2, M.honey, 0.28,
        lookInto(con, [bx, CHt - 0.12, CDp + 0.12], 0.55, 0.45), { handle: pullH, kind: 'Drawer' });
      const leaf = cupDoor(con, `con-c${i + 1}`, `Console, ${CUP[i][0].toLowerCase()}`, bx - bw / 2, bx + bw / 2, 0.095, 0.595, CDp + 0.01, M.honey2, i === 2 ? 'r' : 'l',
        lookInto(con, [bx + (i === 2 ? -0.1 : 0.1), 0.24, CDp - 0.15], 0.98, 0.6), { handle: pullV, panel: 0.08, panelMat: M.honey, kind: 'Cupboard' });
      // in the drawers
      if (i === 0) { keptPapers(dIn, -0.08, 0, -0.14, 0.15, 0.21, 0.025, 401); keptBox(dIn, 0.1, 0, -0.14, 0.13, 0.04, 0.24, '#e9e1cf', 'Envelopes', 'airmail'); }
      if (i === 1) { keptBox(dIn, -0.1, 0, -0.12, 0.09, 0.03, 0.06, '#7a1f2b', 'Stamps'); for (let k = 0; k < 4; k++) put(CY(0.005, 0.005, 0.14, 10), std(['#141414', '#1d2f5a', '#7a1f2b', '#c99a2e'][k], { roughness: 0.3 }), dIn, 0.04 + k * 0.025, 0.006, -0.15).rotation.x = Math.PI / 2; }
      if (i === 2) { keptBox(dIn, -0.09, 0, -0.13, 0.1, 0.035, 0.06, '#f1ede4', 'Cards'); const ring = put(new THREE.TorusGeometry(0.018, 0.0025, 8, 24), M.silver, dIn, 0.08, 0.003, -0.12); ring.rotation.x = Math.PI / 2; put(B(0.008, 0.002, 0.05), M.brass, dIn, 0.1, 0.004, -0.1).rotation.y = 0.6; }
      // in the cupboards, on the floor of the bay and on the shelf
      if (i === 0) { magStackCon(bx, 0.098); keptPapers(con, bx, 0.342, 0.2, 0.21, 0.28, 0.05, 411); }
      if (i === 1) { keptBooks(con, bx, 0.098, 0.2, 9, 0.026, 0.2, 0.14, '#1d2b4a', 'תניא'); keptBox(con, bx, 0.342, 0.22, 0.3, 0.12, 0.22, '#d8cdb6', CUP[1][0], CUP[1][1]); }
      if (i === 2) { keptBox(con, bx, 0.098, 0.2, 0.3, 0.16, 0.24, '#efe9dc', 'A4', '500 folhas'); keptBox(con, bx, 0.342, 0.22, 0.3, 0.1, 0.22, '#c9b994', 'Envelopes', 'ofício'); }
    }
    // at the end by the door, a small silver frame: the photograph of him and a companion from behind, arm in arm
    {
      const knurl = ctex(256, 256, (g, w, h) => {
        g.fillStyle = '#b9b9b6'; g.fillRect(0, 0, w, h);
        for (let y = 0; y < h; y += 8) for (let x = (y / 8) % 2 * 4; x < w; x += 8) { g.fillStyle = '#e9e9e6'; g.fillRect(x, y, 3, 3); g.fillStyle = '#8c8c88'; g.fillRect(x + 3, y + 3, 2, 2); }
      }, { repeat: [3, 3] });
      const kn = std('#f2f2ee', { map: knurl, bumpMap: knurl, bumpScale: 0.6, metalness: 0.55, roughness: 0.3 }), pol = std('#f4f4f0', { metalness: 0.7, roughness: 0.1 });
      const tf = new THREE.Group(); tf.position.set(-CL / 2 + 0.2, CHt, 0.2); tf.rotation.y = 0.32; con.add(tf);
      const tilt = new THREE.Group(); tilt.rotation.x = -0.17; tf.add(tilt);
      const PW = 0.126, PH = 0.183, FW = PW + 0.08, FH = PH + 0.08;
      put(RB(FW, FH, 0.014, 0.004), kn, tilt, 0, FH / 2, 0);
      for (const [x, y, w, h] of [[0, FH / 2 + PH / 2 + 0.006, PW + 0.024, 0.012], [0, FH / 2 - PH / 2 - 0.006, PW + 0.024, 0.012], [-PW / 2 - 0.006, FH / 2, 0.012, PH], [PW / 2 + 0.006, FH / 2, 0.012, PH]]) put(B(w, h, 0.004), pol, tilt, x, y, 0.0085);
      const ph = put(new THREE.PlaneGeometry(PW, PH), std('#d8d4cc', { roughness: 0.3 }), tilt, 0, FH / 2, 0.0072);
      put(B(0.03, 0.2, 0.004), M.black, tilt, 0, 0.1, -0.05).rotation.x = 0.45;
      togetherPhoto = [ph, PW / PH];
      addObject('together', tf, { dir: [0.35, 0.25, 1] });
      onFocus('together', k => { tf.rotation.y = 0.32 - k * 0.2; });
    }
    function magStackCon(x, y) {
      put(B(0.21, 0.09, 0.28), [pageEdge, pageEdge, std('#ffffff', { map: bookCoverTex('#2f5d43', 'Chabad News', '#f6f0e1', 31), roughness: 0.5 }), pageEdge, pageEdge, pageEdge], con, x, y + 0.045, 0.2);
    }
    block(-RW, -RW + 0.44, -2.6, -1.0);
  }

  // on the console: the award of the Americas, and his pocket luach for 5786
  {
    const aw = new THREE.Group(); aw.position.set(LU(-2.13), 0.78, 0.2); leftW.add(aw);
    const gold = std('#d6ad52', { metalness: 1, roughness: 0.22 }), bronze = std('#8a5a32', { metalness: 0.9, roughness: 0.38 });
    const lacq = std('#0c0c0d', { roughness: 0.18, metalness: 0.2 });
    put(RB(0.18, 0.045, 0.11, 0.005), lacq, aw, 0, 0.0225, 0);
    put(RB(0.13, 0.032, 0.08, 0.005), lacq, aw, 0, 0.061, 0);
    put(RB(0.12, 0.03, 0.002, 0.001), [gold, gold, gold, gold, std('#ffffff', { map: engravedTex(91, 5), metalness: 0.85, roughness: 0.3 }), gold], aw, 0, 0.0225, 0.0555);
    put(RB(0.08, 0.018, 0.002, 0.001), [gold, gold, gold, gold, std('#ffffff', { map: engravedTex(92, 3), metalness: 0.85, roughness: 0.3 }), gold], aw, 0, 0.061, 0.0405);
    put(CY(0.008, 0.011, 0.03, 20), gold, aw, 0, 0.092, 0);
    const RC = 0.107 + 0.095;
    put(new THREE.TorusGeometry(0.095, 0.0085, 18, 96), gold, aw, 0, RC, 0);
    // the Americas in bronze, Brazil raised in gold
    const S = 0.00094, LO = -98, LA = 10;
    const shp = pts => new THREE.Shape(pts.map(([lo, la]) => V2((lo - LO) * S, (la - LA) * S)));
    const ext = { depth: 0.005, bevelEnabled: true, bevelThickness: 0.001, bevelSize: 0.0008, bevelSegments: 1 };
    for (const poly of AMERICAS) put(new THREE.ExtrudeGeometry(shp(poly), ext), bronze, aw, 0, RC, -0.0025);
    put(new THREE.ExtrudeGeometry(shp(BRAZIL), { ...ext, depth: 0.008 }), gold, aw, 0, RC, -0.0025);
    put(CY(0.0025, 0.0025, 0.033, 8), gold, aw, 0.033, RC - 0.078, 0);
    put(CY(0.0025, 0.0025, 0.03, 8), gold, aw, -0.02, RC + 0.078, 0);
    addObject('award', aw, { dir: [0.12, 0.22, 1], size: 0.3 });
  }
  const luach = new THREE.Group(); luach.position.set(LU(-1.86), 0.78, 0.25); leftW.add(luach);
  const luachLift = new THREE.Group(); luach.add(luachLift);
  {
    const orange = std('#e8761a', { roughness: 0.55 }), edge = std('#f4efe4', { roughness: 0.9 });
    put(RB(0.088, 0.007, 0.152, 0.0025), [orange, orange, std('#ffffff', { map: pocketLuachTex(), roughness: 0.5 }), orange, edge, orange], luachLift, 0, 0.0035, 0);
  }
  addObject('luach', luach, { dir: [0.05, 1, 0.55], size: 0.22 });
  onFocus('luach', k => { luachLift.position.y = k * 0.05; luachLift.rotation.x = k * 0.85; });

  // the wall of letters: three letters of the Rebbe in English and three in Hebrew,
  // and the São Paulo decrees naming the street Rua Chabad and other public places
  const GRID = [
    [['wall-letter-1', 'letter-1', 0.33, 0.39], ['wall-letter-2', 'letter-2', 0.33, 0.40], ['wall-letter-3', 'letter-3', 0.33, 0.40]],
    [['wall-letter-4', 'letter-4', 0.28, 0.33], ['wall-letter-5', 'letter-5', 0.33, 0.36], ['wall-letter-6', 'letter-6', 0.325, 0.38]],
    [['decree-1', 'decree-1', 0.31, 0.45], ['decree-2', 'decree-2', 0.35, 0.43], ['decree-3', 'decree-3', 0.39, 0.45]],
  ];
  const ASPECT = { 'letter-1': 0.766, 'letter-2': 0.761, 'letter-3': 0.791, 'letter-4': 0.739, 'letter-5': 0.818, 'letter-6': 0.779, 'decree-1': 0.678, 'decree-2': 0.673, 'decree-3': 0.676 };
  const COLZ = [-1.055, -1.445, -1.835], ROWY = [1.97, 1.54, 1.11];
  GRID.forEach((row, r) => row.forEach(([id, file, fw, fh], c) => {
    const a = ASPECT[file], pw = Math.min(0.216, fw - 0.07, (fh - 0.07) * a), ph = pw / a;
    floatFrame(leftW, LU(COLZ[c]), ROWY[r], fw, fh, pw, ph, `office/${file}.jpg`, id, { pins: true, py: 0.004 });
  }));

  // ---------- facing his desk: the Rebbe, the map, Rua Chabad ----------
  // the Rebbe handing him a Tanya, Yud Shevat 5750
  const rebbeF = hangFrame(FU(0), 0.58, 0.46, { parent: frontW, pw: 0.37, ph: 0.247, fillet: true, placeholder: printTex('portrait', 72, false) });
  const rebbePhoto = rebbeF.photo;
  const picLight = picLightOver(frontW, FU(0), TOPLINE, 0.0, new THREE.Vector3(0, TOPLINE + 0.12, FZ - 0.14), new THREE.Vector3(0, TOPLINE - 0.32, FZ));
  addObject('rebbe', rebbeF.g, { dir: [0, 0.04, 1] });

  // the route map
  const mapCtl = makeMap(stops);
  const MPW = 1.1, MPH = 0.715;
  const mapG = new THREE.Group(); mapG.position.set(FU(1.32), TOPLINE - MPH / 2, 0.002); frontW.add(mapG);
  for (const [x, y, w, h] of [[0, MPH / 2 - 0.0125, MPW, 0.025], [0, -MPH / 2 + 0.0125, MPW, 0.025], [-MPW / 2 + 0.0125, 0, 0.025, MPH - 0.05], [MPW / 2 - 0.0125, 0, 0.025, MPH - 0.05]]) put(RB(w, h, 0.03, 0.005), std('#1b1a18', { roughness: 0.42 }), mapG, x, y, 0.015);
  put(new THREE.PlaneGeometry(MPW - 0.05, MPH - 0.05), std('#ffffff', { map: mapCtl.tex, roughness: 0.85 }), mapG, 0, 0, 0.006);
  const mglass = new THREE.Mesh(new THREE.PlaneGeometry(MPW - 0.05, MPH - 0.05), M.glass); mglass.position.z = 0.02; mapG.add(mglass); noAO.push(mglass);
  // seen straight on, close enough that the map fills the view
  addObject('map', mapG, { dir: [0, 0.02, 1], size: 0.94, frame: [MPW, MPH] });

  // compass on the sill of the middle window, part of the map
  const comp = new THREE.Group(); comp.position.set(0.3, WINS[1].y0 + 0.03, WZ - 0.03); room.add(comp);
  put(CY(0.04, 0.042, 0.018, 40), M.oldBrass, comp, 0, 0.009, 0);
  put(new THREE.CircleGeometry(0.034, 40), std('#efe6cf', { roughness: 0.5 }), comp, 0, 0.0185, 0).rotation.x = -Math.PI / 2;
  const needle = put(B(0.05, 0.002, 0.006), std('#9e1f2b'), comp, 0, 0.02, 0); needle.rotation.y = 0.6;
  addObject('map', comp, { noView: true });

  // ---------- over the sofa: Rebbetzin Esther Alpern ----------
  const estherCard = ctex(360, 440, (g, w, h) => {
    const r = rng(57); agedPaper(g, w, h, r, '#f3ede0');
    g.textAlign = 'center'; g.fillStyle = '#3a2e22';
    g.font = `500 30px ${SERIF}`; g.fillText('הרבנית אסתר אלפרן', w / 2, h / 2 - 30);
    g.font = `500 25px ${SERIF}`; g.fillText('Rebbetzin Esther Alpern', w / 2, h / 2 + 14);
    g.fillStyle = '#8a7a64'; g.fillRect(w / 2 - 40, h / 2 + 36, 80, 1.5);
  }, { scale: 2 });
  // the portrait is a small print, so it is framed small, with a wide mat
  const estherF = hangFrame(RU(0.75), 0.42, 0.5, { parent: rightW, top: 2.14, pw: 0.25, ph: 0.3, fillet: true, placeholder: estherCard });
  const estherPhoto = estherF.photo;
  const estherLight = picLightOver(rightW, RU(0.75), 2.14, 0.0, new THREE.Vector3(RW - 0.14, 2.26, 0.75), new THREE.Vector3(RW, 1.86, 0.75), 0.22);
  addObject('esther', estherF.g, { dir: [0, 0.04, 1] });

  // ---------- bookcase ----------
  await step(0.6, 'Shelving the books');
  // Against the left wall, between his portrait and the front wall: two bays, five shelves.
  // Built in its own frame with its back to WZ; x runs left to right as you face it.
  const bc = new THREE.Group(); bc.rotation.y = Math.PI / 2; bc.position.set(-RW - WZ, 0, 2.45); bc.userData.dirFrame = true; room.add(bc);
  block(-RW, -RW + 0.4, 1.68, 3.22);
  const bx0 = -0.75, bx1 = 0.75, bw = bx1 - bx0, bd = 0.36, bh = 2.2, bcx = 0, bcz = WZ + bd / 2 + 0.005;
  for (const x of [bx0 + 0.015, bx1 - 0.015]) put(RB(0.03, bh, bd, 0.006), M.walnut, bc, x, bh / 2, bcz);
  put(RB(0.024, bh - 0.12, bd - 0.02, 0.004), M.walnut, bc, 0, 0.1 + (bh - 0.12) / 2, bcz);
  put(RB(bw + 0.04, 0.05, bd + 0.04, 0.01), M.walnut, bc, bcx, bh + 0.025, bcz + 0.01);
  put(RB(bw, 0.1, bd, 0.006), M.walnutDark, bc, bcx, 0.05, bcz);
  put(B(bw, bh, 0.01), M.walnut2, bc, bcx, bh / 2, WZ + 0.01);
  const shelves = [0.1, 0.52, 0.94, 1.36, 1.78];
  for (const y of shelves) put(RB(bw - 0.05, 0.025, bd - 0.02, 0.004), M.walnut, bc, bcx, y + 0.0125, bcz);
  const front = bcz + bd / 2 - 0.012, back = WZ + 0.02, cnBoxes = [], mtx = new THREE.Matrix4(), q = new THREE.Quaternion(), col = new THREE.Color();
  const bookBox = new THREE.BoxGeometry(1, 1, 1), pageTop = std('#ffffff', { map: pageEdgeTex(true), roughness: 0.9 });
  const S0 = shelves.map(y => y + 0.025), L0 = bx0 + 0.035, R0 = 0.018, GAP = 0.0015;
  // Each title or set is its own thing to click: it slides forward a little and its story opens.
  // item(id) starts a new group for what follows; the first group of an id is the one the view frames.
  let cur = bc;
  const items = [];
  function item(id, o = {}) { const g = new THREE.Group(); bc.add(g); cur = g; if (id) items.push([id, g, o]); return g; }
  // a matched set: one spine design repeated
  function bookSet(x, surf, n, w, h, d, color, title, o = {}) {
    const spine = std('#ffffff', { map: spineSetTex(color, title, o.band || '#c9a75a', o.light), roughness: 0.55, metalness: 0.05 });
    const cover = std(color, { roughness: 0.6 });
    const im = new THREE.InstancedMesh(bookBox, [cover, cover, pageTop, pageTop, spine, cover], n);
    im.castShadow = im.receiveShadow = true;
    for (let k = 0; k < n; k++) {
      mtx.compose(new THREE.Vector3(x + k * (w + GAP) + w / 2, surf + h / 2, front - d / 2), q.identity(), new THREE.Vector3(w, h, d));
      im.setMatrixAt(k, mtx);
    }
    cur.add(im);
    return x + n * (w + GAP);
  }
  // single titles, each with its name on the spine
  function titled(x, surf, n, w, h, d, color, title, fg, band) {
    const spine = std('#ffffff', { map: spineTitleTex(color, title, fg, band), roughness: 0.6 });
    const cover = std(color, { roughness: 0.65 });
    for (let k = 0; k < n; k++) put(RB(w, h, d, 0.002), [cover, cover, pageTop, pageTop, spine, cover], cur, x + k * (w + GAP) + w / 2, surf + h / 2, front - d / 2);
    return x + n * (w + GAP);
  }
  function bookend(x, surf) {
    put(B(0.012, 0.16, 0.12), M.oldBrass, cur, x + 0.006, surf + 0.08, front - 0.07);
    put(B(0.06, 0.004, 0.12), M.oldBrass, cur, x - 0.018, surf + 0.002, front - 0.07);
    return x + 0.016;
  }
  // magazines lying flat, squared, the latest issue on top
  function magStack(x, surf, n, w, d, edge, cover) {
    const t = 0.0034, im = new THREE.InstancedMesh(bookBox, std('#ffffff', { roughness: 0.7 }), n);
    const r = rng(n * 17 + Math.round(x * 100));
    for (let k = 0; k < n; k++) {
      q.setFromAxisAngle(UP, (r() - 0.5) * 0.02);
      mtx.compose(new THREE.Vector3(x + w / 2 + (r() - 0.5) * 0.004, surf + t / 2 + k * t, front - d / 2 - 0.01 + (r() - 0.5) * 0.004), q, new THREE.Vector3(w, t * 0.96, d));
      im.setMatrixAt(k, mtx); im.setColorAt(k, col.set(edge[k % edge.length]));
    }
    im.castShadow = im.receiveShadow = true; cur.add(im);
    const top = put(B(w, 0.0012, d), [pageTop, pageTop, std('#ffffff', { map: cover, roughness: 0.45 }), pageTop, pageTop, pageTop], cur, x + w / 2, surf + n * t + 0.0006, front - d / 2 - 0.01);
    top.rotation.y = 0.006;
    return x + w;
  }
  // a magazine file: a slim box with a label, the issues standing inside it
  function magHolder(x, surf, title, sub, color, edges) {
    const w = 0.092, h = 0.3, d = 0.25, z = front - d / 2, m = std(color, { roughness: 0.55 });
    const g = new THREE.Group(); g.position.set(x + w / 2, surf, z); cur.add(g);
    put(B(w, h, 0.006), [m, m, m, m, std('#ffffff', { map: holderLabelTex(title, sub, color), roughness: 0.6 }), m], g, 0, h / 2, d / 2 - 0.003);
    for (const sx of [-1, 1]) put(B(0.004, h, d), m, g, sx * (w / 2 - 0.002), h / 2, 0);
    put(B(w, 0.004, d), m, g, 0, 0.002, 0);
    put(B(w, h, 0.004), m, g, 0, h / 2, -d / 2 + 0.002);
    const n = 14, im = new THREE.InstancedMesh(bookBox, std('#ffffff', { roughness: 0.6 }), n);
    for (let k = 0; k < n; k++) {
      mtx.compose(new THREE.Vector3(-w / 2 + 0.008 + k * 0.0055, 0.004 + 0.1425, 0), q.identity(), new THREE.Vector3(0.0042, 0.285, d - 0.03));
      im.setMatrixAt(k, mtx); im.setColorAt(k, col.set(edges[k % edges.length]));
    }
    g.add(im);
    return x + w + 0.004;
  }

  // bottom shelf: the Talmud on the left; on the right, past issues of the magazines in flat stacks
  item('bk-shas'); bookSet(L0, S0[0], 15, 0.045, 0.34, 0.25, '#4b1a1e', 'ש״ס');
  let x = R0 + 0.01;
  item('bk-chabadnews', { extra: true }); x = magStack(x, S0[0], 24, 0.21, 0.28, ['#f1ece0', '#e7dfcf', '#2f5d43'], magCoverTex('Chabad News', 'Beit Chabad do Brasil', '#2f5d43', '#f6f0e1', 31, 'Tishrei 5762 · 2001', 'São Paulo')) + 0.015;
  item('bk-bcnews', { extra: true }); x = magStack(x, S0[0], 18, 0.21, 0.28, ['#f4f1ea', '#1d3557', '#e9e4d8'], magCoverTex('BC News', 'Beit Chabad Central', '#1d3557', '#ffffff', 32, 'Nº 16 · Março 2013', 'Rua Chabad, São Paulo')) + 0.015;
  item('bk-magazines', { extra: true }); magStack(x, S0[0], 20, 0.205, 0.28, ['#f4efe6', '#7a1f2b', '#ece6da'], magCoverTex('כפר חב״ד', 'שבועון חב״ד', '#7a1f2b', '#fff8ec', 33, 'גליון שבועי', ''));

  // second shelf: Likkutei Sichos and the Rebbe's letters; the Rambam and Torat Menachem
  item('bk-sichos'); x = bookSet(L0, S0[1], 11, 0.031, 0.27, 0.2, '#1f2c46', 'ליקוטי שיחות');
  bookSet(x + 0.006, S0[1], 10, 0.03, 0.25, 0.19, '#2a2420', 'אגרות קודש');
  item('bk-rambam'); x = bookSet(R0, S0[1], 11, 0.034, 0.28, 0.21, '#3b2418', 'רמב״ם');
  bookSet(x + 0.006, S0[1], 8, 0.028, 0.24, 0.19, '#5a1e22', 'תורת מנחם');

  // middle shelf: Beit Chabad's books in Portuguese, then the booklets of blessings lying flat;
  // on the right, the magazine files
  item('bk-trajetoria', { extra: true }); x = titled(L0, S0[2], 3, 0.028, 0.27, 0.2, '#1f3d30', 'Beit Chabad do Brasil', '#d9bd7a', '#c9a75a');
  item('bk-memorias'); x = titled(x + 0.004, S0[2], 3, 0.021, 0.23, 0.16, '#8d2f2a', 'Memórias do Coração', '#f3e9d6');
  item('bk-licoes'); x = titled(x + 0.004, S0[2], 6, 0.025, 0.23, 0.16, '#1d2b4a', 'Lições Sobre o Tanya', '#e8d9b0', '#c9a75a');
  item('bk-minhaprece'); x = titled(x + 0.004, S0[2], 3, 0.02, 0.21, 0.15, '#24466b', 'Minha Prece', '#f1ead8');
  item('bk-principio'); x = titled(x + 0.004, S0[2], 3, 0.018, 0.23, 0.16, '#ece4d2', 'Princípio Judaico', '#3a2a1c', '#7a1f2b');
  item(null); x = bookend(x + 0.006, S0[2]);
  item('bk-bencaos', { size: 0.34 }); magStack(x + 0.012, S0[2], 14, 0.15, 0.21, ['#fbf8f1', '#f3eee3', '#b8892f'], bookCoverTex('#f6f1e6', 'Manual de Bênçãos', '#7a5a1f', 71));
  x = R0 + 0.008;
  item('bk-chabadnews', { extra: true }); x = magHolder(x, S0[2], 'Chabad News', '1996–2002', '#2f5d43', ['#f1ece0', '#2f5d43', '#e7dfcf']);
  item('bk-bcnews'); x = magHolder(x, S0[2], 'BC News', '2011–2016', '#1d3557', ['#f4f1ea', '#1d3557', '#d9d4c8']);
  item('bk-magazines'); x = magHolder(x, S0[2], 'Beis Moshiach', 'English', '#5b2333', ['#efe9dc', '#5b2333', '#c6a15b']);
  x = magHolder(x, S0[2], 'Kfar Chabad', 'כפר חב״ד', '#7a1f2b', ['#f4efe6', '#7a1f2b', '#e3dccd']);
  item('bk-derher', { size: 0.36 }); magStack(x + 0.02, S0[2], 12, 0.2, 0.27, ['#1e2430', '#f2ede2', '#b08d4a'], magCoverTex('A Chassidisher Derher', 'Monthly', '#1e2430', '#e8d5a6', 34, 'Elul 5779', ''));

  // fourth shelf: the Chabad News archive and his binders on the left; on the right his own book,
  // shown face out on a stand, with copies beside it
  x = L0;
  item('bk-chabadnews');
  [['Chabad News', '1973–79'], ['Chabad News', '1980–88'], ['Chabad News', '1989–95'], ['Chabad News', '1996–2002']].forEach(([t, y]) => {
    const m = std('#ffffff', { map: boxLabelTex(t, y), roughness: 0.6 });
    const g = std('#25402f', { roughness: 0.6 });
    cnBoxes.push(put(RB(0.085, 0.3, 0.25, 0.004), [g, g, g, g, m, g], cur, x + 0.0425, S0[3] + 0.15, front - 0.125));
    x += 0.088;
  });
  x += 0.012;
  [['Correspondência', '1961–1973', '#7a1f2b', 'bk-corr'], ['Tanya 5744', '100 cidades', '#1f2c46', 'bk-tanya5744'], ['Felicidade', 'desde 2001', '#b8892f', 'bk-felicidade']].forEach(([t, y, c, id]) => {
    item(id, { size: 0.36 });
    const m = std('#ffffff', { map: binderTex(t, y, c), roughness: 0.5 });
    const g = std(c, { roughness: 0.45 });
    put(RB(0.07, 0.29, 0.24, 0.006), [g, g, g, g, m, g], cur, x + 0.035, S0[3] + 0.145, front - 0.12);
    x += 0.073;
  });
  {
    // Beit Chabad do Brasil: Uma Trajetória (2017)
    item('bk-trajetoria', { size: 0.42 });
    const hero = new THREE.Group(); hero.position.set(R0 + 0.135, S0[3] + 0.004, back + 0.165); hero.rotation.x = -0.16; cur.add(hero);
    const cloth = std('#1f3d30', { roughness: 0.6 });
    put(RB(0.2, 0.27, 0.026, 0.003), [pageTop, cloth, pageTop, pageTop, std('#ffffff', { map: heroCoverTex(), roughness: 0.5 }), cloth], hero, 0, 0.135, 0);
    // the brass plate stand
    put(B(0.16, 0.004, 0.06), M.oldBrass, cur, R0 + 0.135, S0[3] + 0.002, back + 0.165);
    put(B(0.16, 0.02, 0.003), M.oldBrass, cur, R0 + 0.135, S0[3] + 0.01, back + 0.1815);
  }
  x = titled(R0 + 0.3, S0[3], 3, 0.028, 0.27, 0.2, '#1f3d30', 'Beit Chabad do Brasil', '#d9bd7a', '#c9a75a');
  item(null); x = titled(x + 0.004, S0[3], 2, 0.03, 0.26, 0.18, '#3a2418', 'Hagadá de Pêssach', '#e8d3a0', '#c9a75a');
  item('bk-breves', { size: 0.34 }); x = titled(x + 0.004, S0[3], 4, 0.022, 0.22, 0.15, '#e6dccb', 'Breves Conceitos', '#7a1f2b', '#7a1f2b');
  item(null); bookend(x + 0.006, S0[3]);

  // top shelf: the Tanya in Hebrew and in Portuguese; the siddur, the Chumash and Hayom Yom
  item('bk-tanya'); x = bookSet(L0, S0[4], 12, 0.024, 0.22, 0.15, '#1d2b4a', 'תניא', { band: '#d9c08a' });
  x = titled(x + 0.008, S0[4], 6, 0.034, 0.24, 0.17, '#22324f', 'Tanya · Português', '#e8d9b0', '#d9c08a');
  bookend(x + 0.008, S0[4]);
  item('bk-siddur'); x = bookSet(R0, S0[4], 8, 0.03, 0.2, 0.14, '#2a2420', 'תהלת ה׳', { band: '#c9a75a' });
  x = bookSet(x + 0.006, S0[4], 5, 0.042, 0.26, 0.19, '#3b2418', 'חומש');
  bookSet(x + 0.006, S0[4], 6, 0.018, 0.17, 0.12, '#5a1e22', 'היום יום', { band: '#d9c08a' });

  addObject('writings', bc, { dir: [0.25, 0.1, 1], size: 1.75, center: [bcx, 1.15, bcz] });
  // then each title on its own: framed straight on, close; the bottom shelf from a little above
  items.sort((a, b) => (a[2].extra ? 1 : 0) - (b[2].extra ? 1 : 0));
  for (const [id, g, o] of items) {
    g.updateMatrixWorld(true);
    const low = new THREE.Box3().setFromObject(g).min.y < 0.3;
    addObject(id, g, { dir: low ? [0, 0.9, 1] : [0, 0.1, 1], size: o.size ?? 0.48, noView: !!views[id], pad: 0.01 });
    onFocus(id, k => { g.position.z = k * 0.07; });
  }
  const cnBox = cnBoxes[1], cnZ = cnBox.position.z;
  onFocus('writings', k => { cnBox.position.z = cnZ + k * 0.09; });

  // ---------- behind his chair: the dark credenza under the right-hand window ----------
  await step(0.7, 'Dialling the telephone');
  const BC0 = 0.74, BC1 = 2.17, BCD = 0.45, BCH = 0.72, bccx = (BC0 + BC1) / 2;
  {
    const dk = std('#ffffff', { map: woodTex('#4a2c1a', '#1a0c04', 23), bumpMap: T.walnut2, bumpScale: 0.8, roughness: 0.42 });
    const dk2 = std('#d8cabd', { map: T.walnut2, roughness: 0.48 });
    put(RB(BC1 - BC0, 0.03, BCD + 0.01, 0.006), dk, room, bccx, BCH - 0.015, WZ + BCD / 2 + 0.005);
    const n = 3, bw = (BC1 - BC0) / n;
    // hollow, with a shelf, behind three doors that open
    carcass(room, dk2, BC0 + 0.01, BC1 - 0.01, 0.07, BCH - 0.03, WZ + 0.005, WZ + BCD - 0.012, { dividers: [BC0 + bw, BC0 + 2 * bw], shelves: [0.37] });
    put(RB(BC1 - BC0 - 0.06, 0.07, BCD - 0.06, 0.004), std('#1c120b', { roughness: 0.6 }), room, bccx, 0.035, WZ + BCD / 2 - 0.02);
    const barPull = (leaf, x, t) => put(CY(0.005, 0.005, 0.11, 12), M.chrome, leaf, 0, 0.26, t + 0.014).rotation.z = Math.PI / 2;
    const KEEP = [['Paper', 'A4 and fax rolls'], ['Files', 'Beit Chabad'], ['Spare books', 'Tanya and siddurim']];
    for (let i = 0; i < n; i++) {
      const x = BC0 + bw * (i + 0.5);
      cupDoor(room, `bcr-${i + 1}`, `Credenza behind his chair, ${KEEP[i][0].toLowerCase()}`, x - (bw - 0.014) / 2, x + (bw - 0.014) / 2, 0.08, BCH - 0.04, WZ + BCD + 0.01, dk, i === 2 ? 'r' : 'l',
        lookInto(room, [x + (i === 2 ? -0.1 : 0.1), 0.26, WZ + BCD / 2], 1.3, 0.5), { handle: barPull, kind: 'Cupboard' });
    }
    {
      const zc = WZ + BCD / 2 + 0.01, xs = [0, 1, 2].map(i => BC0 + bw * (i + 0.5));
      keptBox(room, xs[0] - 0.08, 0.088, zc, 0.22, 0.14, 0.3, '#efe9dc', 'A4', '500 folhas'); keptBox(room, xs[0] + 0.12, 0.088, zc, 0.12, 0.1, 0.22, '#e3ddd0', 'Fax', 'rolos');
      keptPapers(room, xs[0], 0.379, zc, 0.21, 0.28, 0.06, 421);
      for (let k = 0; k < 5; k++) { const c = ['#7a1f2b', '#1f2c46', '#25402f', '#b8892f', '#3b2418'][k]; keptBox(room, xs[1] - 0.16 + k * 0.075, 0.088, zc, 0.06, 0.27, 0.24, c); }
      keptBox(room, xs[1], 0.379, zc, 0.3, 0.12, 0.26, '#d8cdb6', 'Recibos', 'doações');
      keptBooks(room, xs[2], 0.088, zc, 10, 0.026, 0.2, 0.14, '#1d2b4a', 'תניא');
      keptBooks(room, xs[2], 0.379, zc, 8, 0.03, 0.2, 0.14, '#2a2420', 'תהלת ה׳');
    }
    block(BC0, BC1, WZ, WZ + BCD + 0.02);
    // the dark office machine on it, as in the photograph: a fax and printer
    const fx = new THREE.Group(); fx.position.set(BC0 + 0.24, BCH, WZ + 0.22); fx.rotation.y = 0.06; room.add(fx);
    const plastic = std('#1d1e20', { roughness: 0.45 }), plastic2 = std('#2a2c2f', { roughness: 0.5 });
    put(RB(0.36, 0.13, 0.32, 0.02, 3), plastic, fx, 0, 0.065, 0);
    const lidF = put(RB(0.3, 0.03, 0.2, 0.01, 2), plastic2, fx, 0, 0.14, -0.04); lidF.rotation.x = -0.18;
    put(RB(0.26, 0.008, 0.1, 0.003), std('#e9e6df', { roughness: 0.9 }), fx, 0, 0.135, 0.15).rotation.x = 0.1;
    put(RB(0.1, 0.02, 0.05, 0.006), std('#0c0c0d', { roughness: 0.2 }), fx, 0.1, 0.132, 0.1);
    put(new THREE.PlaneGeometry(0.05, 0.016), new THREE.MeshBasicMaterial({ color: '#7fb8a4' }), fx, 0.1, 0.1425, 0.1).rotation.x = -Math.PI / 2;
  }
  // the telephone and the Antarctica plate
  const st = new THREE.Group(); st.position.set(BC1 - 0.6, BCH - 0.625, WZ + 0.22); room.add(st);
  const phone = new THREE.Group(); phone.position.set(-0.03, 0.625, -0.04); phone.rotation.y = 0.35; st.add(phone);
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
  const plate = new THREE.Group(); plate.position.set(0.17, 0.625, 0.06); plate.rotation.y = -0.3; st.add(plate);
  const plMesh = put(RB(0.15, 0.11, 0.006, 0.002), [M.brass, M.brass, M.brass, M.brass, std('#ffffff', { map: plateTex(), metalness: 0.85, roughness: 0.35 }), M.brass], plate, 0, 0.05, 0); plMesh.rotation.x = -0.35;
  put(B(0.1, 0.012, 0.03), M.walnutDark, plate, 0, 0.006, -0.02);
  addObject('antarctica', st, { dir: [-0.15, 0.85, 1], size: 0.45 });
  // silver-dollar eucalyptus in a tall glass vase at the end of the credenza, by the corner, as in his office
  {
    const eu = new THREE.Group(); eu.position.set(BC1 - 0.16, BCH, WZ + 0.2); room.add(eu);
    const glassV = std('#e4eeea', { transparent: true, opacity: 0.22, roughness: 0.04, depthWrite: false });
    put(new THREE.LatheGeometry([V2(0, 0), V2(0.07, 0), V2(0.074, 0.01), V2(0.078, 0.3), V2(0.084, 0.31), V2(0.078, 0.31), V2(0.072, 0.3), V2(0.068, 0.012), V2(0, 0.012)], 40), glassV, eu).castShadow = false;
    put(CY(0.066, 0.066, 0.17, 32), std('#cfe0dc', { transparent: true, opacity: 0.16, roughness: 0.05, depthWrite: false }), eu, 0, 0.095, 0).castShadow = false;
    const eTex = ctex(64, 64, (g, w, h) => {
      const gr = g.createRadialGradient(w * 0.5, h * 0.48, 2, w / 2, h / 2, w / 2); gr.addColorStop(0, '#b9c7bf'); gr.addColorStop(0.75, '#9fb1a8'); gr.addColorStop(1, '#7f9289');
      g.fillStyle = gr; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(120,96,84,.5)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(w / 2, h); g.lineTo(w / 2, h * 0.25); g.stroke();
    }, { repeat: [1, 1] });
    const leafM = std('#ffffff', { map: eTex, roughness: 0.78, side: THREE.DoubleSide });
    const stemM = std('#6e5a4e', { roughness: 0.8 });
    const er = rng(4417), leaves = [], tmp = new THREE.Object3D(), up = new THREE.Vector3(0, 1, 0), stems = [];
    const clampP = v => { v.x = Math.min(v.x, 0.36); v.z = Math.max(v.z, -0.15); return v; };
    // a branch: a curve with round leaves in opposite pairs, bigger near its base, and a few side shoots
    function branch(p0, dir, len, depth) {
      const bend = new THREE.Vector3((er() - 0.5) * 0.3, -0.06 - er() * 0.16, (er() - 0.5) * 0.25);
      const pts = [0, 0.33, 0.66, 1].map(t => clampP(p0.clone().addScaledVector(dir, len * t).addScaledVector(bend, len * t * t)));
      const curve = new THREE.CatmullRomCurve3(pts);
      stems.push(new THREE.TubeGeometry(curve, 12, depth ? 0.0022 : 0.0034, 4));
      const L = curve.getLength(), step = 0.03, n = Math.floor((L - (depth ? 0.02 : 0.3)) / step);
      for (let k = 0; k < n; k++) {
        const t = 1 - k * step / L, p = curve.getPointAt(t), tg = curve.getTangentAt(t), side = new THREE.Vector3().crossVectors(tg, up);
        if (side.lengthSq() < 0.01) side.set(1, 0, 0); side.normalize();
        const rad = 0.013 + Math.min(k, 8) * 0.0024 + er() * 0.005, roll = er() * TAU;
        for (const sgn of [-1, 1]) {
          const lp = p.clone().addScaledVector(side, sgn * rad * 0.9);
          tmp.position.copy(lp); tmp.lookAt(lp.clone().add(new THREE.Vector3(Math.sin(roll) * 0.5, 0.5 + er() * 0.5, Math.cos(roll) * 0.7 + 0.3).normalize()));
          tmp.rotateZ(er() * TAU); tmp.scale.setScalar(rad); tmp.updateMatrix(); leaves.push(tmp.matrix.clone());
        }
      }
      if (!depth) for (let b = 0; b < 3; b++) {
        const t = 0.45 + er() * 0.4, p = curve.getPointAt(t), d = curve.getTangentAt(t).add(new THREE.Vector3((er() - 0.5) * 1.4, (er() - 0.3) * 0.6, (er() - 0.5) * 1.2)).normalize();
        branch(p, d, 0.12 + er() * 0.18, 1);
      }
    }
    // stems fan out of the vase, mostly leaning over the window and into the room, a few upright
    for (let i = 0; i < 24; i++) {
      const a = Math.PI * (0.55 + er() * 1.15), lean = 0.35 + er() * 0.75;
      const d = new THREE.Vector3(Math.cos(a) * lean, 1.5, Math.abs(Math.sin(a)) * lean * 0.6).normalize();
      if (d.x > 0.2) d.x = 0.2;
      branch(new THREE.Vector3((er() - 0.5) * 0.04, 0.28, (er() - 0.5) * 0.04), d.normalize(), 0.5 + er() * 0.6, 0);
    }
    {
      // one mesh for all the stems
      const pos = [], nor = [], idx = []; let base = 0;
      for (const sg of stems) {
        pos.push(...sg.attributes.position.array); nor.push(...sg.attributes.normal.array);
        for (const v of sg.index.array) idx.push(v + base);
        base += sg.attributes.position.count; sg.dispose();
      }
      const mg = new THREE.BufferGeometry(); mg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); mg.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); mg.setIndex(idx);
      put(mg, stemM, eu).castShadow = false;
    }
    const lm = new THREE.InstancedMesh(new THREE.CircleGeometry(1, 14), leafM, leaves.length);
    const c = new THREE.Color();
    leaves.forEach((m, i) => { lm.setMatrixAt(i, m); lm.setColorAt(i, c.setHSL(0.42 + er() * 0.06, 0.05 + er() * 0.07, 0.74 + er() * 0.14)); });
    lm.castShadow = true; eu.add(lm);
  }
  onFocus('antarctica', k => { handset.position.y = 0.11 + k * 0.05; handset.rotation.z = k * 0.25; handset.rotation.x = -k * 0.2; });

  // ---------- credenza ----------
  await step(0.78, 'Dusting the credenza');
  // built in its own frame with its back to WZ, then turned to stand against the right wall
  const crG = new THREE.Group(); crG.rotation.y = -Math.PI / 2; crG.position.set(RW + WZ, 0, -1.42 - 1.95); crG.userData.dirFrame = true; room.add(crG);
  block(RW - 0.49, RW, -2.08, -0.76);
  const cr = new THREE.Group(); crG.add(cr);
  const cx0 = 1.3, cx1 = 2.6, ccx = (cx0 + cx1) / 2, cw = cx1 - cx0, cdz = WZ + 0.245;
  carcass(cr, M.walnut, cx0, cx1, 0.08, 0.76, cdz - 0.235, cdz + 0.222, { dividers: [cx0 + cw / 3, cx0 + 2 * cw / 3], shelves: [0.42] });
  put(RB(cw + 0.05, 0.04, 0.52, 0.01), M.walnut, cr, ccx, 0.78, cdz + 0.01);
  for (const [x, z] of [[cx0 + 0.05, cdz - 0.19], [cx1 - 0.05, cdz - 0.19], [cx0 + 0.05, cdz + 0.19], [cx1 - 0.05, cdz + 0.19]]) put(CY(0.02, 0.014, 0.08, 12), M.walnutDark, cr, x, 0.04, z);
  {
    const knob = (leaf, x, t) => put(new THREE.SphereGeometry(0.012, 16, 12), M.oldBrass, leaf, x, 0.04, t + 0.02);
    const KEEP = ['bottles for l\'chaim', 'cups and candles', 'Tanyas to give'];
    for (let i = 0; i < 3; i++) {
      const dx = cx0 + cw / 6 + i * cw / 3;
      cupDoor(cr, `crd-${i + 1}`, `Credenza, ${KEEP[i]}`, dx - (cw / 3 - 0.02) / 2, dx + (cw / 3 - 0.02) / 2, 0.12, 0.72, cdz + 0.248, M.walnut2, i === 2 ? 'r' : 'l',
        lookInto(cr, [dx + (i === 2 ? -0.1 : 0.1), 0.3, cdz], 0.9, 0.55), { handle: knob, panel: 0.1, kind: 'Cupboard', t: 0.016 });
    }
    const zc = cdz + 0.01, xs = [0, 1, 2].map(i => cx0 + cw / 6 + i * cw / 3);
    const glassG = std('#2b3a22', { roughness: 0.15, metalness: 0.1 }), glassB = std('#3b1d07', { roughness: 0.15 });
    for (let k = 0; k < 4; k++) { const b = put(new THREE.LatheGeometry([V2(0, 0), V2(0.035, 0), V2(0.036, 0.2), V2(0.014, 0.26), V2(0.013, 0.31), V2(0, 0.31)], 24), k % 2 ? glassG : glassB, cr, xs[0] - 0.13 + k * 0.085, 0.098, zc); }
    keptBox(cr, xs[0], 0.429, zc, 0.3, 0.1, 0.24, '#e6dccb', 'Mashke', 'reserva');
    for (let k = 0; k < 3; k++) put(CY(0.04, 0.034, 0.22, 20, true), std('#f4f4f2', { roughness: 0.3, transparent: true, opacity: 0.85, side: THREE.DoubleSide }), cr, xs[1] - 0.1 + k * 0.1, 0.098 + 0.11, zc);
    keptBox(cr, xs[1], 0.429, zc, 0.3, 0.09, 0.2, '#f3efe6', 'Velas', 'Shabat');
    keptBooks(cr, xs[2], 0.098, zc, 10, 0.026, 0.2, 0.14, '#1d2b4a', 'תניא');
    keptBooks(cr, xs[2], 0.429, zc, 9, 0.03, 0.17, 0.12, '#7a1f2b', 'Tanya');
  }
  const TOP = 0.8;

  // glass cloche: mashke bottle and kiddush cup
  const clo = new THREE.Group(); clo.position.set(1.44, TOP, WZ + 0.12); crG.add(clo);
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
  const al2 = closedAlbum(crG, 1.66, TOP, WZ + 0.36, -0.16, '#1d2b4a', 'Beit Chabad', 'Central · São Paulo', 63, false, { file: 'beit-chabad-central.jpg', x: 330, y: 238, w: 230, h: 290 });
  addObject('album-2', al2.g, { dir: [-0.15, 1, 0.75] });
  onFocus('album-2', k => { al2.hinge.rotation.z = k * 1.68; });

  // architectural model of Beit Chabad Central, the São Paulo building modelled on 770 Eastern Parkway:
  // dark brick, white quoined surrounds to the windows, three front gables with stone coping and finials,
  // a wooden oriel over the stone-hooded door, and an iron railing along the front
  const mdl = new THREE.Group(); mdl.position.set(1.98, TOP, WZ + 0.18); mdl.rotation.y = -0.12; crG.add(mdl);
  {
    const FW = 0.26, FH = 0.24, D = 0.17, Y0 = 0.02, ZF = 0.05;
    const CH = 8, BL = 22;   // brick course and length, in canvas pixels
    function bricks(g, w, h, seed) {
      const r = rng(seed);
      g.fillStyle = '#2a1c16'; g.fillRect(0, 0, w, h);
      for (let y = 0, row = 0; y < h; y += CH, row++) {
        for (let x = -(row % 2) * BL / 2; x < w; x += BL) {
          const t = r(), c = t < 0.16 ? [128, 92, 68] : t < 0.55 ? [88, 52, 38] : [70, 41, 31], k = 0.88 + r() * 0.22;
          g.fillStyle = `rgb(${c[0] * k | 0},${c[1] * k | 0},${c[2] * k | 0})`; g.fillRect(x + 1, y + 1, BL - 2, CH - 2);
        }
      }
    }
    const brickTile = ctex(256, 256, (g, w, h) => bricks(g, w, h, 771), { repeat: [1, 1] });
    const TILE = 256 / 1024 * FW;   // metres the plain brick tile covers, to match the facade
    const brickRep = (rx, ry) => { const t = brickTile.clone(); t.needsUpdate = true; t.repeat.set(rx, ry); return std('#ffffff', { map: t, roughness: 0.88 }); };
    const stoneM = std('#ece8de', { roughness: 0.7 }), woodM = std('#6b3d1f', { roughness: 0.6 });
    const slateT = ctex(128, 128, (g, w, h) => {
      const r = rng(772); g.fillStyle = '#3c4148'; g.fillRect(0, 0, w, h);
      for (let y = 0, row = 0; y < h; y += 8, row++) for (let x = -(row % 2) * 6; x < w; x += 12) {
        const k = 0.85 + r() * 0.3; g.fillStyle = `rgb(${78 * k | 0},${84 * k | 0},${92 * k | 0})`; g.fillRect(x + 0.5, y + 0.5, 11, 7);
      }
    }, { repeat: [1 / 0.03, 1 / 0.03] });
    const slateM = std('#ffffff', { map: slateT, roughness: 0.55 });

    // the facade, drawn: brick, white quoins, sills and lintels, dark glass with white mullions, the door
    const facade = ctex(1024, Math.round(1024 * FH / FW), (g, w, h) => {
      const S = w / FW, X = u => (u / FW + 0.5) * w, Y = v => h - v / FH * h;
      bricks(g, w, h, 770);
      const stone = '#ece8de';
      function quoins(x0, x1, y0, y1, m) {
        g.fillStyle = stone;
        for (let y = y0, i = 0; y < y1; y += CH * 2, i++) {
          const e = i % 2 ? m * 1.7 : m, hh = Math.min(CH * 2 - 1.5, y1 - y);
          g.fillRect(x0 - e, y, e, hh); g.fillRect(x1, y, e, hh);
        }
      }
      function win(cu, v0, v1, ww, n, transom) {
        const x0 = X(cu - ww / 2), x1 = X(cu + ww / 2), y0 = Y(v1), y1 = Y(v0), m = 0.0042 * S;
        quoins(x0, x1, y0 - m, y1 + m * 0.2, m);
        g.fillStyle = stone; g.fillRect(x0 - m * 1.5, y0 - m * 1.3, x1 - x0 + m * 3, m * 1.3); g.fillRect(x0 - m * 1.3, y1, x1 - x0 + m * 2.6, m);
        const gr = g.createLinearGradient(x0, y0, x1, y1); gr.addColorStop(0, '#6d7a84'); gr.addColorStop(0.45, '#1e252c'); gr.addColorStop(1, '#2f3841');
        g.fillStyle = gr; g.fillRect(x0, y0, x1 - x0, y1 - y0);
        g.strokeStyle = 'rgba(210,214,210,.22)'; g.lineWidth = 1;
        for (let y = y0 + 9; y < y1; y += 9) { g.beginPath(); g.moveTo(x0, y); g.lineTo(x1, y); g.stroke(); }
        const mw = Math.max(3, 0.0017 * S); g.fillStyle = stone;
        for (let i = 1; i < n; i++) g.fillRect(x0 + (x1 - x0) * i / n - mw / 2, y0, mw, y1 - y0);
        if (transom) g.fillRect(x0, y0 + (y1 - y0) * 0.3, x1 - x0, mw);
        g.fillStyle = 'rgba(0,0,0,.4)'; g.fillRect(x0, y0, x1 - x0, 3); g.fillRect(x0, y0, 3, y1 - y0);
      }
      // plinth, string course between the upper floors, the corners of the bays
      g.fillStyle = '#8c8376'; g.fillRect(0, Y(0.011), w, h - Y(0.011));
      g.fillStyle = stone; g.fillRect(0, Y(0.011) - 4, w, 4);
      const J = FW * 0.37 - FW / 2;
      g.fillRect(0, Y(0.163), X(J), 0.003 * S); g.fillRect(X(-J), Y(0.163), w - X(-J), 0.003 * S);
      for (const side of [-1, 1]) {
        const cu = side * (FW / 2 - FW * 0.185);
        win(cu, 0.022, 0.072, 0.058, 4, true);
        win(cu, 0.1, 0.146, 0.05, 3, true);
        win(cu, 0.178, 0.216, 0.046, 3, false);
      }
      win(0, 0.178, 0.214, 0.034, 3, false);
      // the shadow behind the oriel, and the door in its stone surround under a pointed hood
      g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(X(-0.028), Y(0.152), X(0.028) - X(-0.028), Y(0.098) - Y(0.152));
      const d0 = X(-0.0105), d1 = X(0.0105), dt = Y(0.047), da = Y(0.053), db = Y(0.011);
      quoins(X(-0.0105), X(0.0105), Y(0.056), db, 0.0045 * S);
      g.fillStyle = stone; g.fillRect(X(-0.016), Y(0.06), X(0.016) - X(-0.016), Y(0.053) - Y(0.06));
      g.beginPath(); g.moveTo(d0, db); g.lineTo(d0, dt); g.quadraticCurveTo(d0, da, (d0 + d1) / 2, da); g.quadraticCurveTo(d1, da, d1, dt); g.lineTo(d1, db); g.closePath();
      const dg = g.createLinearGradient(d0, 0, d1, 0); dg.addColorStop(0, '#6a3518'); dg.addColorStop(0.5, '#9a5a2c'); dg.addColorStop(1, '#5c2d14');
      g.fillStyle = dg; g.fill();
      g.strokeStyle = 'rgba(30,12,4,.7)'; g.lineWidth = 2; g.beginPath(); g.moveTo((d0 + d1) / 2, db); g.lineTo((d0 + d1) / 2, dt); g.stroke();
      for (const fx of [0.25, 0.75]) g.strokeRect(d0 + (d1 - d0) * fx - 12, dt + 14, 24, (db - dt) * 0.36), g.strokeRect(d0 + (d1 - d0) * fx - 12, dt + 22 + (db - dt) * 0.4, 24, (db - dt) * 0.36);
      g.fillStyle = '#c9a24a'; g.beginPath(); g.arc(d1 - 14, (dt + db) / 2, 3, 0, TAU); g.fill();
      // lanterns either side of the door
      g.fillStyle = '#121212'; for (const lx of [-0.021, 0.021]) g.fillRect(X(lx) - 6, Y(0.04), 12, 22);
    }, { scale: 1 });
    const facadeM = std('#ffffff', { map: facade, roughness: 0.8 });

    // body
    const sideM = brickRep(D / TILE, FH / TILE), backM = brickRep(FW / TILE, FH / TILE);
    put(B(FW, FH, D), [sideM, sideM, slateM, slateM, facadeM, backM], mdl, 0, Y0 + FH / 2, ZF - D / 2);
    // the main roof, ridge running across, its ends in brick
    const capM = brickRep(1 / TILE, 1 / TILE);
    {
      const sh = new THREE.Shape([V2(-D / 2, 0), V2(D / 2, 0), V2(0, 0.055)]);
      const m = put(new THREE.ExtrudeGeometry(sh, { depth: FW, bevelEnabled: false }), [capM, slateM], mdl, -FW / 2, Y0 + FH, ZF - D / 2);
      m.rotation.y = Math.PI / 2;
    }
    // three front gables, each with its own small roof running back to the ridge
    const J = FW * 0.37 - FW / 2;
    const gables = [[-FW / 2, J, 0.062], [J, -J, 0.046], [-J, FW / 2, 0.062]];
    for (const [a, b, gh] of gables) {
      const cx = (a + b) / 2, hw = (b - a) / 2;
      const sh = new THREE.Shape([V2(-hw, 0), V2(hw, 0), V2(0, gh)]);
      put(new THREE.ExtrudeGeometry(sh, { depth: D / 2 + 0.01, bevelEnabled: false }), [capM, slateM], mdl, cx, Y0 + FH, ZF - D / 2 - 0.01);
      // stone coping up both slopes, a finial at the top, a plaque in the gable
      const len = Math.hypot(hw, gh) + 0.004, ang = Math.atan2(gh, hw);
      for (const s of [-1, 1]) { const c = put(B(len, 0.0045, 0.008), stoneM, mdl, cx + s * hw / 2, Y0 + FH + gh / 2 + 0.0015, ZF - 0.002); c.rotation.z = -s * ang; }
      put(CY(0.0022, 0.0028, 0.012, 8), stoneM, mdl, cx, Y0 + FH + gh + 0.006, ZF - 0.003);
      put(new THREE.ConeGeometry(0.003, 0.008, 8), stoneM, mdl, cx, Y0 + FH + gh + 0.016, ZF - 0.003);
      const pl = put(B(0.012, 0.012, 0.002), stoneM, mdl, cx, Y0 + FH + gh * 0.4, ZF + 0.001);
      if (gh > 0.05) pl.rotation.z = Math.PI / 4;
      put(B(0.005, 0.005, 0.0022), std('#3a2a22'), mdl, cx, Y0 + FH + gh * 0.4, ZF + 0.0012).rotation.z = gh > 0.05 ? Math.PI / 4 : 0;
    }
    // stone pinnacles where the gables meet, and a band at the eaves
    for (const x of [J, -J]) {
      put(B(0.007, 0.034, 0.007), stoneM, mdl, x, Y0 + FH + 0.004, ZF - 0.002);
      put(new THREE.ConeGeometry(0.0045, 0.01, 4), stoneM, mdl, x, Y0 + FH + 0.026, ZF - 0.002).rotation.y = Math.PI / 4;
    }
    put(B(FW + 0.004, 0.004, 0.006), stoneM, mdl, 0, Y0 + FH - 0.001, ZF);
    // the oriel: three faces of small-paned wooden windows on a stepped stone corbel, under a slate cap
    {
      const orielT = ctex(256, 200, (g, w, h) => {
        g.fillStyle = '#5a321a'; g.fillRect(0, 0, w, h);
        const gr = g.createLinearGradient(0, 0, w, h); gr.addColorStop(0, '#a9a493'); gr.addColorStop(0.5, '#3a3630'); gr.addColorStop(1, '#4d4840');
        for (let c = 0; c < 4; c++) for (let rr = 0; rr < 4; rr++) { g.fillStyle = gr; g.fillRect(10 + c * 60, 10 + rr * 46, 52, 38); }
        g.fillStyle = '#7a4a26'; g.fillRect(0, h * 0.24, w, 6);
      });
      const oM = std('#ffffff', { map: orielT, roughness: 0.5 });
      const OB = 0.1, OT = 0.15, fw = 0.019, bw = 0.028, pd = 0.017;
      put(B(fw * 2, OT - OB, 0.002), oM, mdl, 0, Y0 + (OB + OT) / 2, ZF + pd);
      const sl = Math.hypot(bw - fw, pd), sa = Math.atan2(pd, bw - fw);
      for (const s of [-1, 1]) { const p = put(B(sl, OT - OB, 0.002), oM, mdl, s * (fw + bw) / 2, Y0 + (OB + OT) / 2, ZF + pd / 2); p.rotation.y = s * sa; }
      const plan = (k, z) => new THREE.Shape([V2(-bw * k, 0), V2(bw * k, 0), V2(fw * k, -pd * z), V2(-fw * k, -pd * z)]);
      const slab = (k, z, y, t, mat) => { const m = put(new THREE.ExtrudeGeometry(plan(k, z), { depth: t, bevelEnabled: false }), mat, mdl, 0, Y0 + y, ZF); m.rotation.x = -Math.PI / 2; return m; };
      slab(1.08, 1.12, OB - 0.006, 0.006, stoneM); slab(0.8, 0.8, OB - 0.012, 0.006, stoneM); slab(0.5, 0.5, OB - 0.018, 0.006, stoneM);
      slab(1.1, 1.15, OT, 0.004, stoneM); slab(0.95, 0.95, OT + 0.004, 0.005, slateM); slab(0.6, 0.6, OT + 0.009, 0.004, slateM);
    }
    // the pointed stone hood over the door
    {
      const sh = new THREE.Shape([V2(-0.017, 0), V2(0.017, 0), V2(0, 0.011)]);
      put(new THREE.ExtrudeGeometry(sh, { depth: 0.006, bevelEnabled: false }), stoneM, mdl, 0, Y0 + 0.06, ZF);
      put(B(0.036, 0.003, 0.008), stoneM, mdl, 0, Y0 + 0.0595, ZF + 0.003);
    }
    // steps, the walk, the lawn and the railing in front
    put(B(0.04, 0.004, 0.026), stoneM, mdl, 0, Y0 + 0.002, ZF + 0.013);
    put(B(0.032, 0.004, 0.016), stoneM, mdl, 0, Y0 + 0.006, ZF + 0.008);
    put(B(0.03, 0.0012, 0.05), std('#bdb6aa', { roughness: 0.9 }), mdl, 0, Y0 + 0.0006, ZF + 0.05);
    for (const s of [-1, 1]) {
      put(B(FW / 2 - 0.02, 0.002, 0.06), std('#6f8a58', { roughness: 0.95 }), mdl, s * (FW / 4 + 0.01), Y0 + 0.001, ZF + 0.035);
      for (const k of [0.35, 0.75]) put(new THREE.SphereGeometry(0.008, 12, 8), std('#3f5a32', { roughness: 0.9 }), mdl, s * FW * k / 2, Y0 + 0.008, ZF + 0.012).scale.set(1, 0.9, 0.8);
    }
    const railA = ctex(512, 32, (g, w, h) => {
      g.fillStyle = '#000'; g.fillRect(0, 0, w, h); g.fillStyle = '#fff';
      g.fillRect(0, 2, w, 3); g.fillRect(0, h - 7, w, 3);
      for (let x = 4; x < w; x += 9) g.fillRect(x, 2, 2, h - 6);
    });
    const railM = new THREE.MeshStandardMaterial({ color: '#141414', metalness: 0.4, roughness: 0.5, alphaMap: railA, alphaTest: 0.5, side: THREE.DoubleSide });
    for (const s of [-1, 1]) { const rm = put(new THREE.PlaneGeometry(FW / 2 - 0.02, 0.016), railM, mdl, s * (FW / 4 + 0.01), Y0 + 0.008, ZF + 0.066); rm.castShadow = false; }
  }
  // the board it stands on, with a brass plate
  put(RB(0.4, 0.02, 0.28, 0.004), std('#f0ece2', { roughness: 0.7 }), mdl, 0, 0.01, 0);
  put(new THREE.PlaneGeometry(0.16, 0.012), std('#ffffff', { map: plaqueTex('Beit Chabad Central · 5739'), metalness: 0.7, roughness: 0.4 }), mdl, 0, 0.011, 0.1405);
  addObject('building', mdl, { dir: [-0.3, 0.3, 1], size: 0.36 });

  // acrylic case: 100 Tanyas on the map of Brazil
  const tc = new THREE.Group(); tc.position.set(2.38, TOP, WZ + 0.16); tc.rotation.y = -0.18; crG.add(tc);
  put(RB(0.42, 0.03, 0.12, 0.004), M.walnut, tc, 0, 0.015, 0);
  put(new THREE.PlaneGeometry(0.22, 0.022), std('#ffffff', { map: plaqueTex('100 Tanyas · 33 days · 5744'), metalness: 0.7, roughness: 0.4 }), tc, 0, 0.015, 0.0605);
  const acr = new THREE.Mesh(B(0.4, 0.42, 0.1), new THREE.MeshPhysicalMaterial({ color: '#ffffff', transparent: true, opacity: 0.1, roughness: 0.02, clearcoat: 1, depthWrite: false }));
  acr.position.y = 0.03 + 0.21; tc.add(acr); noAO.push(acr);
  const edges = new THREE.LineSegments(new THREE.EdgesGeometry(acr.geometry), new THREE.LineBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.35 }));
  edges.position.copy(acr.position); tc.add(edges);
  const brazil = BRAZIL;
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
  const vt = new THREE.Group(); vt.position.set(1.05, 0, 0.75); vt.rotation.y = -Math.PI / 2; vt.userData.dirFrame = true; room.add(vt);
  block(0.75, 1.35, 0.16, 1.34);
  put(RB(1.16, 0.035, 0.56, 0.008), M.walnut, vt, 0, 0.4225, 0);
  for (const [x, z] of [[-0.54, -0.23], [0.54, -0.23], [-0.54, 0.23], [0.54, 0.23]]) put(CY(0.018, 0.012, 0.405, 12), M.walnut, vt, x, 0.2025, z);
  const VT = 0.44;
  const kb2 = new THREE.Group(); kb2.position.set(-0.41, VT, 0.04); kb2.rotation.y = 0.06; vt.add(kb2);
  const paint = std('#ffffff', { roughness: 0.6, map: noiseTex('#2d8a96', 5, 0.05, 128) });
  put(RB(0.24, 0.085, 0.16, 0.006), paint, kb2, 0, 0.0425, 0);
  const lidPivot = new THREE.Group(); lidPivot.position.set(0, 0.085, -0.082); kb2.add(lidPivot);
  put(RB(0.25, 0.022, 0.168, 0.006), [paint, paint, std('#ffffff', { map: lidTex(), roughness: 0.55 }), paint, paint, paint], lidPivot, 0, 0.011, 0.083);
  const ribbon = put(new THREE.PlaneGeometry(0.018, 0.08), std('#c9343e', { side: THREE.DoubleSide }), kb2, 0.06, 0.06, 0.083); ribbon.rotation.x = 0.2;
  const mem = put(RB(0.15, 0.022, 0.21, 0.004), [pageEdge, std('#8d2f2a'), std('#ffffff', { map: bookCoverTex('#8d2f2a', 'Memórias do Coração', '#f3e9d6', 4), roughness: 0.7 }), std('#8d2f2a'), pageEdge, pageEdge], vt, 0.47, VT + 0.011, 0.02); mem.rotation.y = -0.05;
  addObject('felicidade', kb2, { dir: [-0.3, 0.9, 0.85], size: 0.32 });
  addObject('felicidade', mem, { noView: true });
  onFocus('felicidade', k => { lidPivot.rotation.x = -k * 1.2; });
  // his story album lies open on the low table, for visitors
  vt.add(a1); a1.position.set(0.07, VT, 0.0); a1.rotation.y = 0;
  addObject('albums', a1, { dir: [0, 1.0, 0.7] });

  // ---------- dust in the sunlight ----------
  const DUST = 300, dpos = new Float32Array(DUST * 3), dseed = new Float32Array(DUST);
  const dr = rng(5);
  for (let i = 0; i < DUST; i++) {
    const p = glassPanes[i % glassPanes.length], sx = p.x0 + dr() * (p.x1 - p.x0), sy = p.y0 + 0.1 + dr() * (p.y1 - p.y0 - 0.1);
    const t = 0.1 + dr() * Math.min(2.6, (sy - 0.8) / -SUN.y);
    dpos[i * 3] = sx + SUN.x * t; dpos[i * 3 + 1] = sy + SUN.y * t; dpos[i * 3 + 2] = p.z + SUN.z * t; dseed[i] = dr() * 100;
  }
  const dgeo = new THREE.BufferGeometry(); dgeo.setAttribute('position', new THREE.BufferAttribute(dpos.slice(), 3));
  const dotTex = ctex(32, 32, (g) => { const rg = g.createRadialGradient(16, 16, 0, 16, 16, 16); rg.addColorStop(0, 'rgba(255,255,255,1)'); rg.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = rg; g.fillRect(0, 0, 32, 32); });
  const dust = new THREE.Points(dgeo, new THREE.PointsMaterial({ size: 0.0035, map: dotTex, color: '#ffe7c0', transparent: true, opacity: 0.45, depthWrite: false, blending: THREE.AdditiveBlending }));
  room.add(dust);

  // ---------- the rest of the room ----------
  await step(0.88, 'Hanging the photographs');
  const wallPhotos = [], blackMold = std('#161412', { roughness: 0.35 });
  function wallPhoto(key, parent, x, top, w, h, pw, ph, o = {}) {
    const f = hangFrame(x, w, h, { parent, top, pw, ph, mold: o.mold ?? 0.03, depth: 0.028, moldMat: o.moldMat || blackMold, fillet: o.fillet });
    addObject('photo-' + key, f.g, { dir: [0, 0.04, 1], frame: [w, h] });
    wallPhotos.push([f.photo, photos[key]?.src, pw / ph, photos[key]?.crop]);
    return f;
  }

  // facing his desk: the lateral file cabinet, under the Rebbe's photograph
  const cab = new THREE.Group(); cab.position.set(FU(0), 0, 0); frontW.add(cab);
  const CW = 1.6, CD = 0.45, CH = 1.02;
  carcass(cab, M.walnut, -CW / 2, CW / 2, 0.06, CH, 0.01, CD + 0.008, { dividers: [0], rails: [0.0625 + 0.305 - 0.0025, 0.0625 + 0.61 - 0.0025] });
  put(RB(CW + 0.04, 0.035, CD + 0.03, 0.008), M.walnut, cab, 0, CH + 0.0175, CD / 2 + 0.02);
  put(RB(CW - 0.04, 0.06, CD - 0.03, 0.006), M.walnutDark, cab, 0, 0.03, CD / 2);
  const cabLabels = [['Correspondência', '1961–1979'], ['Correspondência', '1980–1999'], ['Correspondência', '2000–'], ['Imprensa', 'recortes'], ['Projetos', 'Felicidade · Lev'], ['Eventos', 'Kinus · jantares']];
  // six file drawers, each one pulls out on its runners to show the hanging files and their tabs
  const CAB_TABS = [['1961–64', '1965–69', '1970–74', '1975–79'], ['1980–84', '1985–89', '1990–94', '1995–99'], ['2000–04', '2005–09', '2010–14', '2015–'],
    ['Jornais', 'Revistas', 'Televisão', 'Exterior'], ['Felicidade', 'Lev', 'Tanya', 'Escolas'], ['Kinus', 'Jantares', 'Chanucá', 'Lag BaOmer']];
  for (let r = 0; r < 3; r++) for (let c = 0; c < 2; c++) {
    const fx = (c - 0.5) * CW / 2, fy = 0.0625 + 0.1525 + (2 - r) * 0.305, fw = CW / 2 - 0.03, k = r * 2 + c;
    const handle = (g, t) => {
      put(CY(0.006, 0.006, 0.12, 12), M.oldBrass, g, 0, 0.06, t + 0.025).rotation.z = Math.PI / 2;
      for (const ex of [-0.055, 0.055]) put(CY(0.005, 0.005, 0.016, 10), M.oldBrass, g, ex, 0.06, t + 0.017).rotation.x = Math.PI / 2;
      put(B(0.12, 0.048, 0.003), M.oldBrass, g, 0, -0.035, t + 0.0015);
      put(new THREE.PlaneGeometry(0.106, 0.038), std('#ffffff', { map: labelTex(...cabLabels[k]), roughness: 0.8 }), g, 0, -0.035, t + 0.0033);
    };
    const inner = drawerBox(cab, `cab-${k + 1}`, cabLabels[k].join(' '), fx - fw / 2, fx + fw / 2, fy - 0.145, fy + 0.145, CD + 0.03, CD - 0.05, M.walnut2, M.walnut, 0.34,
      lookInto(cab, [fx, fy - 0.02, CD + 0.18], 0.6, 0.5), { handle, kind: 'File drawer' });
    hangingFiles(inner, fw - 0.02, CD - 0.06, CAB_TABS[k], 50 + k);
  }
  [['Shluchim', 'Brasil', '#1f2c46'], ['Kinus', '5760–5779', '#7a1f2b'], ['Suriname', 'Bar Mitzvah', '#25402f'], ['Chanucá', 'praças', '#b8892f'], ['Doações', 'recibos', '#3b2418']].forEach(([t, y, c], i) => {
    const m = std('#ffffff', { map: binderTex(t, y, c), roughness: 0.5 }), g = std(c, { roughness: 0.45 });
    put(RB(0.062, 0.29, 0.24, 0.005), [g, g, g, g, m, g], cab, -0.7 + i * 0.066, CH + 0.035 + 0.145, CD / 2 + 0.06);
  });
  put(B(0.012, 0.16, 0.12), M.oldBrass, cab, -0.7 + 5 * 0.066 - 0.025, CH + 0.115, CD / 2 + 0.1);
  addObject('cabinet', cab, { dir: [0, 0.45, 1], size: 1.2 });
  block(-CW / 2 - 0.02, CW / 2 + 0.02, FZ - CD - 0.04, FZ);
  // a potted plant at the other end of the cabinet
  {
    const plant = new THREE.Group(); plant.position.set(0.56, CH + 0.035, CD / 2 + 0.02); cab.add(plant);
    put(new THREE.LatheGeometry([V2(0, 0), V2(0.06, 0), V2(0.075, 0.12), V2(0.08, 0.125), V2(0.08, 0.14), V2(0.07, 0.14), V2(0, 0.13)], 32), std('#ffffff', { roughness: 0.85, map: noiseTex('#e9e4da', 3, 0.05, 128) }), plant);
    const leafShape = new THREE.Shape(); leafShape.moveTo(0.5, 0); leafShape.bezierCurveTo(0.9, 0.12, 0.98, 0.7, 0.5, 1); leafShape.bezierCurveTo(0.02, 0.7, 0.1, 0.12, 0.5, 0);
    const leafG = new THREE.ShapeGeometry(leafShape, 12); leafG.translate(-0.5, 0, 0);
    const leafM = std('#ffffff', { map: leafTex(), roughness: 0.55, side: THREE.DoubleSide });
    const lr = rng(99);
    for (let i = 0; i < 16; i++) {
      const a = i * 2.4, h = 0.16 + lr() * 0.26, rad = 0.05 + lr() * 0.14, s = 0.06 + lr() * 0.06;
      const end = new THREE.Vector3(Math.sin(a) * rad, h, Math.cos(a) * rad);
      const curve = new THREE.QuadraticBezierCurve3(new THREE.Vector3(0, 0.13, 0), new THREE.Vector3(end.x * 0.3, h * 0.8, end.z * 0.3), end);
      put(new THREE.TubeGeometry(curve, 8, 0.0025, 5), std('#4c6b35'), plant);
      const lf = put(leafG, leafM, plant, end.x, end.y, end.z); lf.scale.setScalar(s); lf.rotation.set(0.7 + lr() * 0.6, a, 0, 'YXZ');
    }
  }
  // the family album, closed, on the console by his desk, beside the photograph of the two of them
  const fam = closedAlbum(leftW, LU(-1.56), 0.78, 0.22, -0.04, '#2a3d2c', 'The Alpern Family', 'Children · grandchildren', 64, true, { file: 'haggadah-tzuf-amarim.jpg', x: 330, y: 238, w: 215, h: 300 });
  addObject('family', fam.g, { dir: [0, 1, 0.8] });
  onFocus('family', k => { fam.hinge.rotation.z = k * 1.68; }); // the cover stands up, clear of the photograph beside it
  wallPhoto('rua-chabad', frontW, FU(-1.4), 2.01, 0.66, 0.54, 0.52, 0.4);

  // the door, cream with white applied mouldings, chrome hinges on the side of the letters
  const door = new THREE.Group(); door.position.set(DOOR_U, 0, 0); leftW.add(door);
  {
    const doorM = std('#efe5cd', { roughness: 0.5, bumpMap: T.paper, bumpScale: 0.2 });
    put(RB(0.82, 2.08, 0.042, 0.004), doorM, door, 0, 1.04, 0.012);
    const mould = (cx, cy, w, h) => { const t = 0.024; for (const [x, y, bw, bh] of [[cx, cy + h / 2 - t / 2, w, t], [cx, cy - h / 2 + t / 2, w, t], [cx - w / 2 + t / 2, cy, t, h - 2 * t], [cx + w / 2 - t / 2, cy, t, h - 2 * t]]) put(RB(bw, bh, 0.012, 0.004), M.trim, door, x, y, 0.038); };
    mould(0, 1.5, 0.58, 0.98); mould(0, 0.52, 0.58, 0.64);
    put(RB(0.98, 0.075, 0.026, 0.006), M.trim, door, 0, 2.08 + 0.0375, 0.013);
    for (const sx of [-1, 1]) put(RB(0.075, 2.155, 0.026, 0.006), M.trim, door, sx * 0.4525, 2.155 / 2, 0.013);
    for (const y of [0.24, 1.04, 1.84]) put(CY(0.008, 0.008, 0.1, 12), M.chrome, door, 0.405, y, 0.036);
    const hx = -0.33;
    put(CY(0.026, 0.026, 0.01, 32), M.chrome, door, hx, 1.0, 0.038).rotation.x = Math.PI / 2;
    put(CY(0.008, 0.008, 0.04, 16), M.chrome, door, hx, 1.0, 0.055).rotation.x = Math.PI / 2;
    put(RB(0.12, 0.018, 0.016, 0.007), M.chrome, door, hx + 0.05, 1.0, 0.074);
    put(CY(0.016, 0.016, 0.008, 24), M.chrome, door, hx, 0.88, 0.037).rotation.x = Math.PI / 2;
    put(B(0.004, 0.014, 0.002), M.black, door, hx, 0.88, 0.042);
  }
  // the light switch beside it: with it the study turns to evening
  const sw = new THREE.Group(); sw.position.set(DOOR_U - 0.6, 1.15, 0); leftW.add(sw);
  put(RB(0.078, 0.122, 0.008, 0.003), std('#f5f3ee', { roughness: 0.35 }), sw, 0, 0, 0.004);
  const rocker = put(RB(0.03, 0.06, 0.008, 0.004), std('#fbfaf7', { roughness: 0.3 }), sw, 0, 0, 0.011);
  addObject('switch', sw, { noView: true, pad: 0.06 });
  // the clock over the door, on São Paulo time
  const wallClock = new THREE.Group(); wallClock.position.set(DOOR_U, 2.6, 0); leftW.add(wallClock);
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

  // the coat stand by the door, his hat and coat on it
  const coat = new THREE.Group(); coat.position.set(-RW + 0.26, 0, 0.52); coat.rotation.y = -Math.PI / 2; room.add(coat);
  block(-RW, -RW + 0.52, 0.26, 0.78);
  const ebony = std('#1d1713', { map: T.walnut2, roughness: 0.4 });
  put(CY(0.17, 0.2, 0.035, 40), ebony, coat, 0, 0.0175, 0);
  put(CY(0.016, 0.02, 1.8, 20), ebony, coat, 0, 0.92, 0);
  put(new THREE.SphereGeometry(0.03, 20, 14), ebony, coat, 0, 1.83, 0);
  for (let i = 0; i < 4; i++) { const hk = put(new THREE.TorusGeometry(0.04, 0.006, 8, 20, Math.PI), M.oldBrass, coat, Math.cos(i * TAU / 4) * 0.04, 1.7, Math.sin(i * TAU / 4) * 0.04); hk.rotation.set(0, -i * TAU / 4, Math.PI / 2); }
  const felt2 = std('#0f0f11', { roughness: 0.82 });
  const hat = new THREE.Group(); hat.position.set(0, 1.86, 0); hat.rotation.set(0.12, 0.4, -0.08); coat.add(hat);
  const brim = put(CY(0.17, 0.17, 0.008, 48), felt2, hat, 0, 0, 0); brim.scale.set(1, 1, 0.88);
  const crownH = put(new THREE.LatheGeometry([V2(0, 0.135), V2(0.06, 0.128), V2(0.092, 0.11), V2(0.1, 0.07), V2(0.104, 0.02), V2(0.1, 0)], 40), felt2, hat, 0, 0.004, 0); crownH.scale.set(1, 1, 0.84);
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
  // his portrait on the wall by the door, lit
  wallPhoto('portrait', leftW, LU(0.98), 2.12, 0.58, 0.68, 0.4, 0.47, { moldMat: moldM, mold: 0.045, fillet: true });
  {
    const pl2 = new THREE.Group(); pl2.position.set(LU(0.98), 2.18, 0.07); leftW.add(pl2);
    put(CY(0.014, 0.014, 0.28, 24), M.brass, pl2, 0, 0, 0).rotation.z = Math.PI / 2;
    put(CY(0.005, 0.005, 0.07, 10), M.brass, pl2, 0, -0.02, -0.035).rotation.x = Math.PI / 2;
  }

  // the right-hand side of the room: the sofa and the armchair in beige, a gallery of photographs above
  // ivory woven upholstery with a fine diamond lattice, as on the sofa he sits on in the films
  const weave = (base, seed) => ctex(128, 128, (g, w, h) => {
    const r = rng(seed); g.fillStyle = base; g.fillRect(0, 0, w, h);
    for (let k = -h; k < w; k += 8) for (const dir of [1, -1]) {
      g.strokeStyle = dir > 0 ? 'rgba(255,255,255,.35)' : 'rgba(90,80,64,.16)'; g.lineWidth = 1.6;
      g.beginPath(); if (dir > 0) { g.moveTo(k, 0); g.lineTo(k + h, h); } else { g.moveTo(k + h, 0); g.lineTo(k, h); } g.stroke();
    }
    for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(${r() < 0.5 ? '255,255,255' : '80,70,56'},${0.04 + r() * 0.06})`; g.fillRect(r() * w, r() * h, 1 + r(), 1 + r()); }
  }, { repeat: [7, 7] });
  const beigeT = weave('#e3ddd2', 3), beige2T = weave('#e9e4da', 4);
  const beige = std('#ffffff', { map: beigeT, bumpMap: beigeT, bumpScale: 0.9, roughness: 0.94 });
  const beige2 = std('#ffffff', { map: beige2T, bumpMap: beige2T, bumpScale: 0.9, roughness: 0.92 });
  const legM = std('#2a1c12', { roughness: 0.4 });
  function seat(x, z, ry, len, n) {
    const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; room.add(g);
    const D = 0.86, arm = 0.17, inner = len - 2 * arm, sw = inner / n;
    put(RB(len, 0.27, D, 0.05, 3), beige, g, 0, 0.215, 0);
    for (let i = 0; i < n; i++) put(RB(sw - 0.012, 0.13, D - 0.24, 0.06, 3), beige2, g, -inner / 2 + sw * (i + 0.5), 0.41, 0.09);
    // low rounded arms, and a low back with a soft rounded top, cushions plump against it
    for (const sx of [-1, 1]) put(RB(arm, 0.5, D, 0.085, 4), beige, g, sx * (len / 2 - arm / 2), 0.33, 0);
    put(RB(len, 0.72, 0.22, 0.1, 4), beige, g, 0, 0.44, -D / 2 + 0.11);
    for (let i = 0; i < n; i++) { const c = put(RB(sw - 0.016, 0.4, 0.18, 0.09, 4), beige2, g, -inner / 2 + sw * (i + 0.5), 0.63, -D / 2 + 0.28); c.rotation.x = -0.12; }
    for (const [lx, lz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) put(CY(0.022, 0.017, 0.08, 12), legM, g, lx * (len / 2 - 0.06), 0.04, lz * (D / 2 - 0.06));
    return g;
  }
  // the two-seater faces the desk across the low table; the armchair stands beyond it, towards the front,
  // turned a little towards the table
  seat(RW - 0.42, 0.75, -Math.PI / 2, 1.58, 2);
  block(RW - 0.86, RW, -0.05, 1.55);
  seat(RW - 0.56, 2.45, -Math.PI / 2 - 0.25, 0.86, 1);
  block(RW - 1.04, RW, 1.95, 2.95);
  // white rope-twist panel mouldings with concave quarter-round corners on the wall behind the sofa,
  // copied from the wall behind him in his films: an upper and a lower panel in each of two bays
  {
    const ropeT = ctex(64, 64, (g, w, h) => {
      const im = g.createImageData(w, h);
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        const t = (x / w + y / h) % 1, v = 0.5 + 0.5 * Math.cos(t * TAU), c = 205 + 50 * Math.pow(v, 0.6), i = (y * w + x) * 4;
        im.data[i] = c; im.data[i + 1] = c * 0.985; im.data[i + 2] = c * 0.96; im.data[i + 3] = 255;
      }
      g.putImageData(im, 0, 0);
    }, { repeat: [1, 1] });
    const ropeM = std('#ffffff', { map: ropeT, bumpMap: ropeT, bumpScale: 1.6, roughness: 0.45 });
    class PanelCurve extends THREE.Curve { constructor(p) { super(); this.p = p; } getPoint(t, out = new THREE.Vector3()) { const q = this.p.getPointAt(Math.min(t, 0.99999)); return out.set(q.x, q.y, 0); } }
    function ropePanel(parent, x0, x1, y0, y1, r) {
      const P = Math.PI, p = new THREE.Path();
      p.moveTo(x0 + r, y0); p.lineTo(x1 - r, y0); p.absarc(x1, y0, r, P, P / 2, true);
      p.lineTo(x1, y1 - r); p.absarc(x1, y1, r, -P / 2, -P, true);
      p.lineTo(x0 + r, y1); p.absarc(x0, y1, r, 0, -P / 2, true);
      p.lineTo(x0, y0 + r); p.absarc(x0, y0, r, P / 2, 0, true);
      const L = p.getLength(), segs = Math.ceil(L / 0.012), curve = new PanelCurve(p);
      const rope = new THREE.TubeGeometry(curve, segs, 0.015, 12, true);
      const uv = rope.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setX(i, uv.getX(i) * L / 0.036);
      const m = put(rope, ropeM, parent, 0, 0, 0.011); m.castShadow = false;
      const band = put(new THREE.TubeGeometry(curve, segs, 0.03, 8, true), M.trim, parent, 0, 0, 0.002); band.scale.z = 0.2; band.castShadow = false;
    }
    for (const [z0, z1] of [[-0.15, 1.62], [1.8, 3.1]]) {
      const u0 = RU(z0), u1 = RU(z1);
      ropePanel(rightW, u0, u1, 0.2, 0.8, 0.075);
      ropePanel(rightW, u0, u1, 1.04, 2.74, 0.11);
    }
  }
  // the gallery of photographs over the credenza
  [['inauguration', 'city-hall', 'curitiba'], ['suriname', 'meeting', 'ceremony']].forEach((row, r) => row.forEach((key, c) => {
    wallPhoto(key, rightW, RU(-2.02 + c * 0.6), 2.24 - r * 0.47, 0.46, 0.37, 0.34, 0.25);
  }));
  // the sanctuary he built, over the armchair
  wallPhoto('sanctuary', rightW, RU(2.45), 2.0, 1.06, 0.5, 0.92, 0.352, { moldMat: moldM, mold: 0.04 });
  // the shluchim of Brazil, March 2025, on the wall between the middle and right-hand windows, over the credenza behind his chair
  wallPhoto('congresso', backW, 0.875, 1.84, 0.7, 0.44, 0.6, 0.326);

  // evening: the switch by the door dims the sun and lights the room
  let eveOn = false, eveK = 0, envDay = scene.environmentIntensity;
  const glassDay = glassM.color.clone(), glassEve = new THREE.Color(0.09, 0.085, 0.11);
  const discDay = new THREE.Color('#cfc9be'), discEve = new THREE.Color('#fff2dc').multiplyScalar(2.4);
  function applyEvening(k) {
    for (const s of suns) s.intensity = 3.4 * (1 - k);
    for (const l of winLights) l.intensity = 1.6 * (1 - k) + 0.1 * k;
    glassM.color.copy(glassDay).lerp(glassEve, k);
    beamMat.uniforms.intensity.value = 0.04 * (1 - k);
    dust.material.opacity = 0.45 * (1 - k);
    scene.environmentIntensity = envDay * (1 - 0.6 * k);
    bounce.intensity = 0.7 * (1 - k);
    hemi.intensity = 0.42 * (1 - k) + 0.16 * k;
    for (const d of downs) { if (d.l) d.l.intensity = 20 * k; else d.m.color.copy(discDay).lerp(discEve, k); }

  }
  toggles.switch = () => { eveOn = !eveOn; if (eveOn) lampOn = true; rocker.rotation.x = eveOn ? 0.16 : -0.16; sfx('click'); };
  rocker.rotation.x = -0.16;

  // everything that opens answers to its own name when clicked
  for (const [id, part] of openParts) addObject(id, part, { noView: true, noProxy: true });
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
  fitPhoto(rebbePhoto, photos.rebbe?.src, 0.37 / 0.247, photos.rebbe?.crop);
  fitPhoto(yaelPhoto, photos.yael?.src, 0.13 / 0.17);
  if (togetherPhoto) fitPhoto(togetherPhoto[0], photos.together?.src, togetherPhoto[1]);
  if (photos.esther?.src) fitPhoto(estherPhoto, photos.esther.src, 0.25 / 0.3, photos.esther.crop);
  for (const [m, f, asp, cr] of wallPhotos) fitPhoto(m, f, asp, cr);
  for (const [m, f, asp] of docMeshes) fitPhoto(m, f, asp);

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
    finish.uniforms.texel.value.set(1 / (innerWidth * DPR), 1 / (innerHeight * DPR));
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
  const EYE = 1.6;
  const camPos = new THREE.Vector3(0.4, 1.66, 2.6), camTarget = new THREE.Vector3(0, 1.06, -1.9);
  let tw = null, focusedId = null;
  let mode = { kind: 'home', id: null, side: 'none', frac: 0 };
  const par = new THREE.Vector2(), parT = new THREE.Vector2();
  const ease = k => k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
  const smooth = (a, b, x) => { const t = THREE.MathUtils.clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

  let baseFov = 40, zoom = 1, zoomT = 1, manual = false;
  function fitFov() {
    const a = camera.aspect;
    baseFov = a >= 1.25 ? 50 : Math.min(70, 50 + (1.25 - a) * 30);
    camera.fov = baseFov * zoom;
    camera.updateProjectionMatrix();
  }
  // the camera never leaves the room
  function clampInside(p) {
    p.x = THREE.MathUtils.clamp(p.x, -RW + 0.12, RW - 0.12);
    p.z = THREE.MathUtils.clamp(p.z, WZ + 0.12, FZ - 0.12);
    p.y = THREE.MathUtils.clamp(p.y, 0.35, RH - 0.15);
    return p;
  }
  function shiftFor(pos, target, dist, side, frac) {
    const fov = THREE.MathUtils.degToRad(baseFov);
    const fwd = target.clone().sub(pos).normalize();
    const right = new THREE.Vector3().crossVectors(fwd, UP).normalize();
    const up = new THREE.Vector3().crossVectors(right, fwd);
    const visH = 2 * dist * Math.tan(fov / 2), visW = visH * camera.aspect;
    const s = new THREE.Vector3();
    if (side === 'right') s.copy(right).multiplyScalar(visW * frac / 2);
    if (side === 'bottom') s.copy(up).multiplyScalar(-visH * (frac - topBand()) / 2);
    pos.add(s); target.add(s);
  }
  // on phones the page's header covers the top of the view: keep what we frame below it
  function topBand() {
    if (innerWidth > 760) return 0;
    const b = document.querySelector('.bar');
    return b ? Math.min(0.3, b.offsetHeight / innerHeight) : 0;
  }
  function homeView(side, frac) {
    // standing just inside the room, looking down its length to the desk and the windows
    const pos = new THREE.Vector3(0.4, 1.66, 2.6), target = new THREE.Vector3(0, 1.06, -1.9);
    if (camera.aspect < 0.9) { pos.set(0.15, 1.64, 2.65); target.set(0.1, 1.0, -1.8); }
    shiftFor(pos, target, Math.min(1.4, pos.distanceTo(target)), side, frac);
    return { pos: clampInside(pos), target };
  }
  function objView(id, side, frac) {
    const v = views[id];
    const fov = THREE.MathUtils.degToRad(baseFov), a = camera.aspect, tf = Math.tan(fov / 2);
    const half = v.size * 0.62, hw = v.frame ? v.frame[0] * 0.56 : half, hh = v.frame ? v.frame[1] * 0.56 : half;
    const availW = side === 'right' ? 1 - frac : 1, availH = side === 'bottom' ? 1 - frac - topBand() : 1;
    const dist = Math.max(0.32, hh / (tf * availH), hw / (tf * a * availW));
    // something kept in a drawer is framed where it will be once the drawer is open
    let target;
    const dd = drawerOf[id] && drawers[drawerOf[id]];
    if (dd) {
      const z0 = dd.g.position.z; dd.g.position.z = -0.692 + (dd.low ? 0.36 : 0.33); dd.g.updateMatrixWorld(true);
      target = v.root.localToWorld(v.local.clone()); dd.g.position.z = z0; dd.g.updateMatrixWorld(true);
    } else target = v.fixed || v.root.localToWorld(v.local.clone());
    const pos = target.clone().addScaledVector(v.dir, dist);
    shiftFor(pos, target, dist, side, frac);
    return { pos: clampInside(pos), target };
  }

  // ---------- where one can stand ----------
  // The floor as a grid of 10 cm cells; furniture and walls are kept clear of by a body's width.
  const CELL = 0.1, GX = Math.round(RW * 2 / CELL), GN = Math.round(DZ / CELL), BODY = 0.14;
  const occ = new Uint8Array(GX * GN);
  const ci = x => Math.floor((x + RW) / CELL), cj = z => Math.floor((z - WZ) / CELL);
  const cxOf = i => -RW + (i + 0.5) * CELL, czOf = j => WZ + (j + 0.5) * CELL;
  for (let j = 0; j < GN; j++) for (let i = 0; i < GX; i++) {
    const x = cxOf(i), z = czOf(j);
    let o = x < -RW + BODY || x > RW - BODY || z < WZ + BODY || z > FZ - BODY;
    if (!o) for (const [x0, x1, z0, z1] of blockers) if (x > x0 - BODY && x < x1 + BODY && z > z0 - BODY && z < z1 + BODY) { o = true; break; }
    occ[j * GX + i] = o ? 1 : 0;
  }
  const freeAt = (x, z) => { const i = ci(x), j = cj(z); return i >= 0 && j >= 0 && i < GX && j < GN && !occ[j * GX + i]; };
  // which open stretch of floor each cell belongs to, so a route never aims for a pocket it cannot reach
  const region = new Int32Array(GX * GN).fill(-1);
  for (let c0 = 0, nc = 0; c0 < GX * GN; c0++) {
    if (occ[c0] || region[c0] >= 0) continue;
    const st = [c0]; region[c0] = nc;
    while (st.length) {
      const c = st.pop(), i = c % GX, j = (c / GX) | 0;
      for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const ni = i + di, nj = j + dj, n = nj * GX + ni;
        if (ni >= 0 && nj >= 0 && ni < GX && nj < GN && !occ[n] && region[n] < 0) { region[n] = nc; st.push(n); }
      }
    }
    nc++;
  }
  const compAt = (x, z) => region[cj(z) * GX + ci(x)] ?? -1;
  function nearestFree(x, z, want = -1) {
    if (freeAt(x, z) && (want < 0 || compAt(x, z) === want)) return [x, z];
    const i0 = ci(x), j0 = cj(z); let best = null, bd = Infinity;
    for (let r = 1; r < 60 && !best; r++) for (let j = j0 - r; j <= j0 + r; j++) for (let i = i0 - r; i <= i0 + r; i++) {
      if (i < 0 || j < 0 || i >= GX || j >= GN || occ[j * GX + i] || (want >= 0 && region[j * GX + i] !== want)) continue;
      const d = (cxOf(i) - x) ** 2 + (czOf(j) - z) ** 2; if (d < bd) { bd = d; best = [cxOf(i), czOf(j)]; }
    }
    return best || [0, 0.5];
  }
  // Is the way along the floor clear? Leaving a blocked spot (over the desk, in his chair) or ending in one is allowed.
  function clearLine(ax, az, bx, bz) {
    const n = Math.max(1, Math.ceil(Math.hypot(bx - ax, bz - az) / 0.04)), ok = [];
    for (let k = 0; k <= n; k++) { const t = k / n; ok.push(freeAt(ax + (bx - ax) * t, az + (bz - az) * t)); }
    const f = ok.indexOf(true), l = ok.lastIndexOf(true), step = Math.hypot(bx - ax, bz - az) / n;
    if (f < 0) return n * step < 0.6;
    if (f * step > 0.65 || (n - l) * step > 0.65) return false;
    for (let k = f; k <= l; k++) if (!ok[k]) return false;
    return true;
  }
  function astar(ax, az, bx, bz) {
    const s = cj(az) * GX + ci(ax), e = cj(bz) * GX + ci(bx), N = GX * GN, ei = e % GX, ej = (e / GX) | 0;
    const g = new Float32Array(N).fill(Infinity), from = new Int32Array(N).fill(-1), shut = new Uint8Array(N);
    const open = [[0, s]]; g[s] = 0;
    const h = (i, j) => { const dx = Math.abs(i - ei), dz = Math.abs(j - ej); return dx + dz + (Math.SQRT2 - 2) * Math.min(dx, dz); };
    while (open.length) {
      let b = 0; for (let k = 1; k < open.length; k++) if (open[k][0] < open[b][0]) b = k;
      const cur = open[b][1]; open[b] = open[open.length - 1]; open.pop();
      if (shut[cur]) continue; shut[cur] = 1;
      if (cur === e) break;
      const i0 = cur % GX, j0 = (cur / GX) | 0;
      for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) {
        if (!di && !dj) continue;
        const i = i0 + di, j = j0 + dj; if (i < 0 || j < 0 || i >= GX || j >= GN) continue;
        const n = j * GX + i; if (occ[n] || shut[n]) continue;
        if (di && dj && (occ[j0 * GX + i] || occ[j * GX + i0])) continue;
        const ng = g[cur] + (di && dj ? Math.SQRT2 : 1);
        if (ng < g[n]) { g[n] = ng; from[n] = cur; open.push([ng + h(i, j), n]); }
      }
    }
    if (e !== s && from[e] < 0) return null;
    const path = []; for (let c = e; c >= 0; c = c === s ? -1 : from[c]) path.push([cxOf(c % GX), czOf((c / GX) | 0)]);
    return path.reverse();
  }
  // A route around the furniture from one camera position to another, or null when the way is clear.
  function planRoute(p0, p1) {
    if (clearLine(p0.x, p0.z, p1.x, p1.z)) return null;
    const a = nearestFree(p0.x, p0.z), b = nearestFree(p1.x, p1.z, compAt(a[0], a[1]));
    const cells = astar(a[0], a[1], b[0], b[1]);
    if (!cells) return null;
    const pts = [[p0.x, p0.z], a, ...cells, b, [p1.x, p1.z]];
    const out = [pts[0]];
    for (let k = 0; k < pts.length - 1;) {
      let m = pts.length - 1;
      while (m > k + 1 && !clearLine(pts[k][0], pts[k][1], pts[m][0], pts[m][1])) m--;
      const last = out[out.length - 1];
      if (Math.hypot(pts[m][0] - last[0], pts[m][1] - last[1]) > 0.05 || m === pts.length - 1) out.push(pts[m]);
      k = m;
    }
    return out;
  }
  function flyTo(pos, target, dur = 1.5, o = {}) {
    const route = planRoute(camPos, pos);
    if (!route) {
      tw = { kind: 'line', p0: camPos.clone(), t0: camTarget.clone(), p1: pos.clone(), t1: target.clone(), k: 0, dur, arc: o.walk ? 0 : Math.min(0.3, camPos.distanceTo(pos) * 0.07) };
      return;
    }
    const curve = new THREE.CatmullRomCurve3(route.map(([x, z]) => new THREE.Vector3(x, 0, z)), false, 'centripetal');
    const len = curve.getLength();
    tw = { kind: 'route', curve, p0: camPos.clone(), t0: camTarget.clone(), p1: pos.clone(), t1: target.clone(), y0: camPos.y, y1: pos.y, d0: Math.max(0.5, camPos.distanceTo(camTarget)), d1: Math.max(0.3, pos.distanceTo(target)), k: 0, dur: Math.max(dur, Math.min(4.5, 0.7 + len / (o.walk ? 1.5 : 1.3))) };
  }
  const _a = new THREE.Vector3(), _b = new THREE.Vector3(), _c = new THREE.Vector3(), _d = new THREE.Vector3();
  const yawOf = v => Math.atan2(v.x, v.z), pitOf = v => Math.asin(Math.max(-1, Math.min(1, v.y / (v.length() || 1))));
  const turnAng = (a, b, t) => a + ((((b - a + Math.PI) % TAU) + TAU) % TAU - Math.PI) * t;
  function stepTween(dt) {
    tw.k = Math.min(1, tw.k + dt / tw.dur);
    const k = ease(tw.k);
    if (tw.kind === 'line') {
      camPos.lerpVectors(tw.p0, tw.p1, k);
      _b.copy(tw.t0).sub(tw.p0); _c.copy(tw.t1).sub(tw.p1);
      if (_b.angleTo(_c) < 0.7) camTarget.lerpVectors(tw.t0, tw.t1, k);
      else {
        const yaw = turnAng(yawOf(_b), yawOf(_c), k), pit = pitOf(_b) + (pitOf(_c) - pitOf(_b)) * k, dl = _b.length() + (_c.length() - _b.length()) * k;
        camTarget.set(Math.sin(yaw) * Math.cos(pit), Math.sin(pit), Math.cos(yaw) * Math.cos(pit)).multiplyScalar(dl).add(camPos);
      }
      camPos.y += Math.sin(Math.PI * k) * tw.arc;
    } else {
      // walk the route, looking first where we were looking, then ahead along the way, then at what we came to see
      tw.curve.getPointAt(k, camPos); camPos.y = tw.y0 + (tw.y1 - tw.y0) * smooth(0, 1, k);
      tw.curve.getPointAt(Math.min(1, k + 0.1), _a); _a.y = camPos.y; _a.sub(camPos);
      _b.copy(tw.t0).sub(tw.p0).normalize(); _c.copy(tw.t1).sub(tw.p1).normalize();
      if (_a.lengthSq() < 1e-6) _a.copy(_c); _a.y = 0; _a.normalize(); _a.y = -0.12; _a.normalize();
      const ws = 1 - smooth(0, 0.2, k), we = smooth(0.62, 1, k), wa = Math.max(0, 1 - ws - we);
      let yaw = turnAng(yawOf(_b), yawOf(_a), 1 - ws); yaw = turnAng(yaw, yawOf(_c), we);
      const pit = pitOf(_b) * ws + pitOf(_a) * wa + pitOf(_c) * we;
      _d.set(Math.sin(yaw) * Math.cos(pit), Math.sin(pit), Math.cos(yaw) * Math.cos(pit));
      camTarget.copy(camPos).addScaledVector(_d, tw.d0 + (tw.d1 - tw.d0) * k);
      if (tw.k >= 1) camTarget.copy(tw.t1);
    }
    if (tw.k >= 1) tw = null;
  }
  function currentView() {
    if (mode.kind === 'obj' && views[mode.id]) return objView(mode.id, mode.side, mode.frac);
    if (mode.kind === 'pose') { const p = mode.pose.pos.clone(), t = mode.pose.target.clone(); if (mode.side !== 'none') shiftFor(p, t, Math.min(1, p.distanceTo(t)), mode.side, mode.frac); return { pos: clampInside(p), target: t }; }
    return homeView(mode.side, mode.frac);
  }
  function apply(instant, dur = 1.5) {
    const v = currentView();
    zoomT = 1;
    if (instant || reduced) { camPos.copy(v.pos); camTarget.copy(v.target); tw = null; return; }
    flyTo(v.pos, v.target, dur);
  }

  // places one can go to, by name
  const PLACES = {
    overview: null,
    desk: { pos: [0.05, 1.58, -0.1], target: [0, 0.86, -1.3] },
    chair: { pos: [0, 1.22, -2.02], target: [0, 1.04, 0.5] },
    letters: { pos: [-1.0, 1.6, -0.4], target: [-2.45, 1.52, -1.52] },
    windows: { pos: [-0.78, 1.5, -2.06], target: [0.12, 1.92, -2.75] },
    sofa: { pos: [-0.85, 1.62, 1.15], target: [2.45, 1.02, 1.15] },
    front: { pos: [0.3, 1.6, 0.45], target: [0, 1.42, 3.4] },
  };
  let place = 'overview';
  const hist = [];
  function snapshot() { return { home: mode.kind === 'home' && !manual, place, pos: camPos.clone(), target: camTarget.clone() }; }
  function pushHistory() { if (tw) return; hist.push(snapshot()); if (hist.length > 24) hist.shift(); }
  function closeDrawers() { let any = false; for (const k in drawers) if (drawers[k].open) { drawers[k].open = false; any = true; } if (any) sfx('drawer'); }
  function goPlace(name) {
    stopFilm();
    if (name !== place || manual || mode.kind !== (PLACES[name] ? 'pose' : 'home')) pushHistory();
    closeDrawers(); focusedId = null; manual = false; zoomT = 1;
    place = name;
    const p = PLACES[name];
    mode = p ? { kind: 'pose', id: null, side: 'none', frac: 0, pose: { pos: new THREE.Vector3(...p.pos), target: new THREE.Vector3(...p.target) } } : { kind: 'home', id: null, side: 'none', frac: 0 };
    apply(false, 1.6); notify();
  }
  function walkTo(x, z) {
    stopFilm();
    const here = nearestFree(camPos.x, camPos.z), [fx, fz] = nearestFree(x, z, compAt(here[0], here[1]));
    const dir = new THREE.Vector3(fx - camPos.x, 0, fz - camPos.z);
    if (dir.lengthSq() < 0.02) return;
    dir.normalize();
    const cur = camTarget.clone().sub(camPos).normalize(), pitch = THREE.MathUtils.clamp(Math.asin(cur.y), -0.3, 0.1);
    const pos = new THREE.Vector3(fx, EYE, fz), target = pos.clone().add(new THREE.Vector3(dir.x * Math.cos(pitch), Math.sin(pitch), dir.z * Math.cos(pitch)).multiplyScalar(2));
    pushHistory(); closeDrawers();
    mode = { kind: 'pose', id: null, side: 'none', frac: 0, pose: { pos, target } }; focusedId = null; place = null; manual = false; zoomT = 1;
    flyTo(pos, target, 0.9, { walk: true }); notify();
  }
  // walking with the keys, sliding along whatever is in the way
  const _f = new THREE.Vector3();
  function moveBy(f, s, dt) {
    _f.copy(camTarget).sub(camPos); _f.y = 0; if (_f.lengthSq() < 1e-6) return; _f.normalize();
    const vx = (_f.x * f - _f.z * s), vz = (_f.z * f + _f.x * s), vl = Math.hypot(vx, vz) || 1, sp = 1.4 * dt;
    let nx = camPos.x + vx / vl * sp, nz = camPos.z + vz / vl * sp;
    const inside = freeAt(camPos.x, camPos.z);
    if (inside && !freeAt(nx, nz)) { if (freeAt(nx, camPos.z)) nz = camPos.z; else if (freeAt(camPos.x, nz)) nx = camPos.x; else return; }
    const p = clampInside(new THREE.Vector3(nx, camPos.y, nz)), dx = p.x - camPos.x, dz = p.z - camPos.z;
    if (mode.kind !== 'pose' || !mode.walking) { pushHistory(); stopFilm(); closeDrawers(); toggleCb('walk'); mode = { kind: 'pose', id: null, side: 'none', frac: 0, pose: { pos: camPos.clone(), target: camTarget.clone() }, walking: true }; focusedId = null; place = null; notify(); }
    camPos.x += dx; camPos.z += dz; camTarget.x += dx; camTarget.z += dz;
    if (Math.abs(camPos.y - EYE) > 0.004) { const dy = (EYE - camPos.y) * Math.min(1, dt * 3); camPos.y += dy; camTarget.y += dy; }
    mode.pose.pos.copy(camPos); mode.pose.target.copy(camTarget);
    tw = null; ptrDirty = true;
  }
  let navCb = () => {}, navKey = '';
  function canBack() { return Math.abs(zoomT - 1) > 0.02 || hist.length > 0 || mode.kind !== 'home' || manual; }
  function notify() { const k = `${canBack()}|${place}|${mode.kind}`; if (k === navKey) return; navKey = k; navCb({ canBack: canBack(), place, kind: mode.kind }); }
  function goBack() {
    if (Math.abs(zoomT - 1) > 0.02) { zoomT = 1; notify(); return true; }
    stopFilm();
    const h = hist.pop();
    closeDrawers(); focusedId = null; manual = false;
    if (!h || h.home) { place = 'overview'; mode = { kind: 'home', id: null, side: 'none', frac: 0 }; apply(false, 1.4); notify(); return !!h || true; }
    place = h.place; mode = { kind: 'pose', id: null, side: 'none', frac: 0, pose: { pos: h.pos, target: h.target } };
    apply(false, 1.3); notify(); return true;
  }

  // ---------- films on the iMac screen ----------
  // The film plays on the desk: the player is laid over the iMac's glass and kept aligned with it. Our own
  // control bar sits below the picture, never over it: play and pause, the time line, captions off by
  // default and on when asked, sound, full screen. A film kept as a file in assets/video plays in a plain
  // video element with optional captions (.vtt); a YouTube film plays in YouTube's player through its API
  // with YouTube's own controls switched off.
  const cssR = new CSS3DRenderer();
  cssR.setSize(innerWidth, innerHeight);
  Object.assign(cssR.domElement.style, { position: 'fixed', inset: '0', pointerEvents: 'none', zIndex: '1' });
  cssR.domElement.className = 'screen-layer';
  document.body.append(cssR.domElement);
  const cssScene = new THREE.Scene();
  const SCR_PX = 1044, SCR_H = Math.round(SCR_PX * 0.294 / 0.522), BAR = 84;
  const scrHolder = document.createElement('div'); scrHolder.className = 'film-screen';
  Object.assign(scrHolder.style, { width: SCR_PX + 'px', height: SCR_H + 'px', background: '#000', backfaceVisibility: 'hidden', pointerEvents: 'auto', opacity: '0', transition: 'opacity .5s' });   // laid out in site.css: the 3D layer resets display
  for (const ev of ['pointerdown', 'pointermove', 'pointerup', 'wheel', 'click']) scrHolder.addEventListener(ev, e => e.stopPropagation());
  const scrObj = new CSS3DObject(scrHolder); scrObj.visible = false; cssScene.add(scrObj);
  const ICON = {
    play: '<svg viewBox="0 0 24 24" width="34" height="34"><path d="M7 4.5v15l12.5-7.5z" fill="currentColor"/></svg>',
    pause: '<svg viewBox="0 0 24 24" width="34" height="34"><path d="M6.5 4.5h4v15h-4zM13.5 4.5h4v15h-4z" fill="currentColor"/></svg>',
    sound: '<svg viewBox="0 0 24 24" width="34" height="34"><path d="M4 9.5h4l5-4v13l-5-4H4z" fill="currentColor"/><path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" stroke="currentColor" stroke-width="1.8" fill="none" stroke-linecap="round"/></svg>',
    muted: '<svg viewBox="0 0 24 24" width="34" height="34"><path d="M4 9.5h4l5-4v13l-5-4H4z" fill="currentColor"/><path d="M16.5 9.5l5 5m0-5l-5 5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
    full: '<svg viewBox="0 0 24 24" width="32" height="32"><path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5" stroke="currentColor" stroke-width="2" fill="none"/></svg>',
  };
  const mmss = s => { s = Math.max(0, Math.floor(s || 0)); const h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60, x = String(s % 60).padStart(2, '0'); return h ? `${h}:${String(m).padStart(2, '0')}:${x}` : `${m}:${x}`; };
  let film = null, ytReady = null;
  function loadYT() {
    if (window.YT?.Player) return Promise.resolve(window.YT);
    ytReady ||= new Promise((res, rej) => {
      const prev = window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady = () => { prev?.(); res(window.YT); };
      const s = document.createElement('script'); s.src = 'https://www.youtube.com/iframe_api'; s.onerror = () => { ytReady = null; rej(new Error('YouTube API')); }; document.head.append(s);
    });
    return ytReady;
  }
  // the two kinds of player behind one small interface
  function filePlayer(box, src, title) {
    const el = document.createElement('video');
    el.src = 'assets/video/' + src.file; el.playsInline = true; el.autoplay = true; el.preload = 'metadata'; el.title = title;
    Object.assign(el.style, { width: '100%', height: '100%', background: '#000', display: 'block' });
    if (src.vtt) { const tr = document.createElement('track'); tr.kind = 'captions'; tr.src = 'assets/video/' + src.vtt; tr.srclang = src.lang || 'en'; tr.label = src.langLabel || 'Captions'; el.append(tr); }
    box.append(el);
    const p = {
      hasCC: () => !!src.vtt, play: () => el.play().catch(() => {}), pause: () => el.pause(), playing: () => !el.paused && !el.ended,
      time: () => el.currentTime, dur: () => (Number.isFinite(el.duration) ? el.duration : 0), seek: t => { el.currentTime = t; },
      setCC: on => { for (const t of el.textTracks) t.mode = on ? 'showing' : 'hidden'; return on; },
      muted: () => el.muted, mute: m => { el.muted = m; }, full: () => el.requestFullscreen?.(), destroy: () => { el.pause(); el.removeAttribute('src'); el.load(); },
    };
    el.addEventListener('loadedmetadata', () => p.setCC(false));
    return p;
  }
  function ytPlayer(box, ids, title, onState) {
    const list = [].concat(ids), mount = document.createElement('div'); box.append(mount);
    let yp = null, ready = false, state = -1, dead = false;
    loadYT().then(YT => {
      if (dead) return;
      yp = new YT.Player(mount, {
        host: 'https://www.youtube-nocookie.com', videoId: list[0], width: '100%', height: '100%',
        playerVars: { autoplay: 1, controls: 0, rel: 0, playsinline: 1, iv_load_policy: 3, cc_load_policy: 0, fs: 0, disablekb: 1, origin: location.origin, ...(list.length > 1 ? { playlist: list.slice(1).join(',') } : {}) },
        events: {
          onReady: () => { ready = true; yp.getIframe().title = title; try { yp.unloadModule('captions'); } catch { /* none loaded */ } yp.playVideo(); onState(); },
          onStateChange: e => { state = e.data; onState(); },
        },
      });
    }).catch(() => { if (!dead) box.innerHTML = '<p class="film-err">The film could not be loaded here.</p>'; });
    return {
      hasCC: () => true, play: () => yp?.playVideo(), pause: () => yp?.pauseVideo(), playing: () => state === 1 || state === 3,
      time: () => ready ? yp.getCurrentTime() : 0, dur: () => ready ? yp.getDuration() : 0, seek: t => yp?.seekTo(t, true),
      // captions: load YouTube's caption module, give it a moment to list the tracks, choose English or
      // Portuguese; if the film has none, say so and leave them off
      setCC: async on => {
        if (!ready) return false;
        try {
          if (!on) { yp.unloadModule('captions'); return false; }
          yp.loadModule('captions');
          let tl = [];
          for (let i = 0; i < 8 && !tl.length; i++) { await new Promise(r => setTimeout(r, 200)); tl = yp.getOption('captions', 'tracklist') || []; }
          const tr = tl.find(x => /^en/.test(x.languageCode)) || tl.find(x => /^pt/.test(x.languageCode)) || tl[0];
          if (!tr) { yp.unloadModule('captions'); return null; }
          yp.setOption('captions', 'track', { languageCode: tr.languageCode });
          return true;
        } catch { return null; }
      },
      muted: () => ready && yp.isMuted(), mute: m => (m ? yp?.mute() : yp?.unMute()), full: () => yp?.getIframe()?.requestFullscreen?.(),
      destroy: () => { dead = true; try { yp?.destroy(); } catch { /* gone */ } },
    };
  }
  function playFilm(src, title) {
    stopFilm(true);
    const box = document.createElement('div'); box.className = 'film-pic';
    Object.assign(box.style, { flex: '1 1 auto', minHeight: '0', background: '#000', position: 'relative' });
    // a film of our own gets a see-through bar over the picture that fades while it plays; YouTube's player
    // may not be covered, so there the bar sits below it
    const own = typeof src === 'object' && !!src.file;
    const bar = document.createElement('div'); bar.className = own ? 'fbar over' : 'fbar'; bar.style.height = BAR + 'px';
    bar.innerHTML = `<button type="button" data-a="play" aria-label="Pause">${ICON.pause}</button>
      <span class="ft" aria-live="off">0:00</span>
      <input type="range" min="0" max="1000" step="1" value="0" aria-label="Time line">
      <span class="fd">0:00</span>
      <button type="button" data-a="cc" aria-label="Captions" aria-pressed="false" class="cc">CC</button>
      <button type="button" data-a="mute" aria-label="Mute">${ICON.sound}</button>
      <button type="button" data-a="full" aria-label="Full screen">${ICON.full}</button>`;
    scrHolder.append(box, bar);
    const upd = () => film && film.bar && updBar(true);
    const p = own ? filePlayer(box, src, title || 'Film') : ytPlayer(box, src, title || 'Film', upd);
    film = { p, box, bar, title, cc: false, drag: false, last: 0, own, wake: performance.now() };
    if (own) { const wake = () => { if (film) { film.wake = performance.now(); bar.classList.remove('hide'); } }; scrHolder.addEventListener('pointermove', wake); bar.addEventListener('focusin', wake); film.unwake = () => { scrHolder.removeEventListener('pointermove', wake); bar.removeEventListener('focusin', wake); }; }
    const range = bar.querySelector('input');
    range.addEventListener('input', () => { film.drag = true; const d = p.dur(); bar.querySelector('.ft').textContent = mmss(range.value / 1000 * d); });
    range.addEventListener('change', () => { const d = p.dur(); if (d) p.seek(range.value / 1000 * d); film.drag = false; });
    bar.addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return;
      const a = b.dataset.a;
      if (a === 'play') { if (p.playing()) p.pause(); else p.play(); }
      if (a === 'cc') {
        const f = film;
        Promise.resolve(p.setCC(!f.cc)).then(r => {
          if (film !== f) return;
          f.cc = !!r;
          if (r === null) { const ft = b.closest('.fbar').querySelector('.fd'); f.note = performance.now() + 2500; ft.textContent = 'No captions'; }
          updBar(true);
        });
      }
      if (a === 'mute') p.mute(!p.muted());
      if (a === 'full') p.full();
      setTimeout(() => updBar(true), 120);
    });
    screenInfo = { era: '▶', title: title || '' }; drawScreen(0);
    // place the player exactly on the glass of the screen
    scrMesh.updateWorldMatrix(true, false);
    scrMesh.getWorldPosition(scrObj.position); scrMesh.getWorldQuaternion(scrObj.quaternion);
    scrObj.position.addScaledVector(new THREE.Vector3(0, 0, 1).applyQuaternion(scrObj.quaternion), 0.0008);
    scrObj.scale.setScalar(0.522 / SCR_PX);
    scrObj.visible = true;
    if (!(mode.kind === 'obj' && mode.id === 'videos')) { mode = { kind: 'obj', id: 'videos', side: mode.side, frac: mode.frac, back: mode.back }; focusedId = 'videos'; apply(false); }
  }
  function updBar(force) {
    const f = film, now = performance.now();
    if (!f || (!force && now - f.last < 250)) return;
    f.last = now;
    const p = f.p, d = p.dur(), t = p.time(), pl = p.playing(), b = f.bar;
    const pb = b.querySelector('[data-a="play"]');
    if (pb.dataset.s !== String(pl)) { pb.dataset.s = String(pl); pb.innerHTML = pl ? ICON.pause : ICON.play; pb.setAttribute('aria-label', pl ? 'Pause' : 'Play'); }
    if (!f.drag) { b.querySelector('.ft').textContent = mmss(t); b.querySelector('input').value = d ? Math.round(t / d * 1000) : 0; }
    if (!(f.note > now)) b.querySelector('.fd').textContent = mmss(d);
    if (f.own) b.classList.toggle('hide', pl && !f.drag && now - f.wake > 2500);
    const cc = b.querySelector('[data-a="cc"]'); cc.setAttribute('aria-pressed', String(!!f.cc)); cc.disabled = !p.hasCC();
    const mb = b.querySelector('[data-a="mute"]'), mu = p.muted();
    if (mb.dataset.s !== String(mu)) { mb.dataset.s = String(mu); mb.innerHTML = mu ? ICON.muted : ICON.sound; mb.setAttribute('aria-label', mu ? 'Sound on' : 'Mute'); }
  }
  function stopFilm(keep) {
    if (!film) return;
    film.unwake?.(); film.p.destroy(); film.box.remove(); film.bar.remove(); film = null; scrObj.visible = false; scrHolder.style.opacity = '0';
    if (!keep) { screenInfo = null; drawScreen(0); }
  }
  // show it only when the screen faces the camera and nothing is moving
  const _sn = new THREE.Vector3(), _sp = new THREE.Vector3();
  function updateFilm() {
    if (!film) return;
    _sn.set(0, 0, 1).applyQuaternion(scrObj.quaternion); _sp.copy(camera.position).sub(scrObj.position);
    const facing = _sn.dot(_sp.normalize()) > 0.45 && !tw && camera.position.distanceTo(scrObj.position) < 2.2;
    scrHolder.style.opacity = facing ? '1' : '0';
    scrHolder.style.pointerEvents = facing ? 'auto' : 'none';
    updBar(false);
    cssR.render(cssScene, camera);
  }

  // ---------- picking ----------
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
  let ptr = null, hoverId = null, hoverCb = () => {}, pickCb = () => {}, toggleCb = () => {};
  const noPick = new Set(noAO);
  // what is under the pointer: an object's id, or a spot on the floor one can walk to
  function rayHit(x, y) {
    const r = canvas.getBoundingClientRect();
    ndc.set((x - r.left) / r.width * 2 - 1, -((y - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    let proxyId = null;
    for (const h of ray.intersectObject(room, true)) {
      const o = h.object;
      if (!o.isMesh || noPick.has(o) || o.userData.noPick) continue;
      if (o.userData.proxy) { proxyId ||= o.userData.id; continue; }
      const id = o.userData.pid || proxyId;
      if (id) return { id };
      if (o.userData.floor) return { id: null, floor: h.point };
      return { id: null };
    }
    return { id: proxyId };
  }
  const pickAt = (x, y) => rayHit(x, y).id;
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
  // a drawer is looked into from his side of the desk
  function drawerView(d) {
    if (d.view) return d.view();
    const c = d.g.parent.localToWorld(new THREE.Vector3(d.px, d.dy - 0.03, -0.692 + 0.33 - 0.13));
    const dir = new THREE.Vector3(...(d.low ? [0, 0.8, 1] : [0, 1, 0.55])).normalize().applyQuaternion(desk.quaternion);
    return { pos: c.clone().addScaledVector(dir, d.low ? 0.62 : 0.52), target: c };
  }
  function toggleDrawer(id, force) {
    const d = drawers[id];
    d.open = typeof force === 'boolean' ? force : !d.open;
    sfx('drawer');
    if (!d.open) { if (mode.drawer === id) goBack(); return; }
    for (const k in drawers) if (k !== id) drawers[k].open = false;
    if (mode.drawer) hist.pop();
    pushHistory();
    const v = drawerView(d);
    mode = { kind: 'pose', id: null, side: 'none', frac: 0, pose: v, drawer: id }; focusedId = null; place = null;
    flyTo(v.pos, v.target, 1.3); notify();
  }
  toggles.chair = () => goPlace('chair');

  // the ring on the floor where a click will take you
  const ringM = new THREE.MeshBasicMaterial({ color: '#fffaf0', transparent: true, opacity: 0, depthWrite: false });
  const ring = new THREE.Mesh(new THREE.RingGeometry(0.12, 0.145, 48), ringM); ring.rotation.x = -Math.PI / 2; ring.renderOrder = 6;
  ring.add(new THREE.Mesh(new THREE.CircleGeometry(0.028, 24), ringM)); scene.add(ring); noAO.push(ring);
  let ringT = 0;

  // ---------- looking around ----------
  const touches = new Map(), lookQ = new THREE.Vector2(), keys = new Set();
  let down = null, lastXY = null, dragged = false, pinch = 0, ptrDirty = true;
  canvas.style.touchAction = 'none';
  function lookBy(dyaw, dpitch) {
    const d = camTarget.clone().sub(camPos), len = d.length(), dist = Math.max(0.5, len);
    let yaw = Math.atan2(d.x, d.z), pitch = Math.asin(THREE.MathUtils.clamp(d.y / len, -1, 1));
    yaw += dyaw; pitch = THREE.MathUtils.clamp(pitch + dpitch, -1.25, 1.2);
    camTarget.set(camPos.x + Math.sin(yaw) * Math.cos(pitch) * dist, camPos.y + Math.sin(pitch) * dist, camPos.z + Math.cos(yaw) * Math.cos(pitch) * dist);
    if (mode.kind === 'pose') mode.pose.target.copy(camTarget);
  }
  function goManual() { if (!manual) { manual = true; notify(); } tw = null; }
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
      if (pinch > 0 && canMove()) { zoomT = THREE.MathUtils.clamp(zoomT * pinch / d, 0.45, 1.15); notify(); }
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
    zoomT = THREE.MathUtils.clamp(zoomT * Math.exp(e.deltaY * 0.0011), 0.45, 1.15); notify();
  }, { passive: false });
  const MOVE_KEYS = ['arrowleft', 'arrowright', 'arrowup', 'arrowdown', 'w', 'a', 's', 'd'];
  addEventListener('keydown', e => {
    if (e.target.closest?.('input, textarea') || e.metaKey || e.ctrlKey || e.altKey) return;
    const k = e.key.toLowerCase();
    if (!MOVE_KEYS.includes(k)) return;
    if (k.startsWith('arrow') && !arrowsFree()) return;
    if (!canMove()) return;
    keys.add(k); if (k.startsWith('arrow')) e.preventDefault();
  });
  addEventListener('keyup', e => keys.delete(e.key.toLowerCase()));
  addEventListener('blur', () => keys.clear());
  canvas.addEventListener('click', e => {
    if (dragged) return;
    const hit = rayHit(e.clientX, e.clientY);
    if (hit.id && toggles[hit.id]) { toggles[hit.id](); toggleCb(hit.id); return; }
    if (hit.id) { pickCb(hit.id); return; }
    if (pickCb(null)) return; // something was open: close it first
    if (hit.floor && canMove()) walkTo(hit.floor.x, hit.floor.z);
  });

  // ---------- loop ----------
  const hlColor = new THREE.Color('#ffd49a');
  const hlAmt = {};
  let last = performance.now(), t0 = last, frames = 0, degraded = 0, lastScreen = 0;
  const perf = { list: [] };
  renderer.shadowMap.needsUpdate = true;
  drawScreen(0);
  applyLamp(1);

  function tick(now) {
    if (lost) { last = now; requestAnimationFrame(tick); return; }
    const rawDt = (now - last) / 1000, dt = Math.min(0.05, rawDt); last = now;
    const t = (now - t0) / 1000;
    if (tw) stepTween(dt);
    if (lookQ.x || lookQ.y) {
      const f = reduced ? 1 : Math.min(1, dt * 18);
      lookBy(lookQ.x * f, lookQ.y * f); lookQ.multiplyScalar(1 - f);
      if (Math.abs(lookQ.x) + Math.abs(lookQ.y) < 1e-5) lookQ.set(0, 0);
      ptrDirty = true;
    }
    if (keys.size && canMove()) {
      const turn = (keys.has('arrowleft') ? 1 : 0) - (keys.has('arrowright') ? 1 : 0);
      const tilt = (keys.has('arrowup') ? 1 : 0) - (keys.has('arrowdown') ? 1 : 0);
      if (turn || tilt) { lookBy(turn * dt * 1.3, tilt * dt * 0.8); goManual(); ptrDirty = true; }
      const fwd = (keys.has('w') ? 1 : 0) - (keys.has('s') ? 1 : 0), side = (keys.has('d') ? 1 : 0) - (keys.has('a') ? 1 : 0);
      if (fwd || side) moveBy(fwd, side, dt);
    }
    if (Math.abs(zoomT - zoom) > 1e-4) {
      zoom += (zoomT - zoom) * Math.min(1, dt * 9); if (Math.abs(zoomT - zoom) < 1e-4) zoom = zoomT;
      camera.fov = baseFov * zoom; camera.updateProjectionMatrix(); ptrDirty = true;
    }
    const pf = manual ? 0 : mode.kind === 'home' && mode.side === 'none' ? 1 : mode.kind === 'pose' && !mode.drawer ? 0.35 : 0.2;
    par.lerp(parT, Math.min(1, dt * 2.5));
    const breathe = reduced ? 0 : Math.sin(t * 0.5) * 0.005;
    camera.position.copy(camPos);
    camera.position.x += par.x * 0.12 * pf;
    camera.position.y += -par.y * 0.06 * pf + breathe;
    camera.lookAt(camTarget);
    tickClock();

    // hover: a label for things, a ring on the floor where a click walks to
    let ringOn = false;
    if (ptr && ptr.pointerType === 'mouse' && !touches.size) {
      if (ptrDirty || tw) {
        ptrDirty = false;
        const hit = rayHit(ptr.clientX, ptr.clientY), id = hit.id;
        if (id !== hoverId) { hoverId = id; canvas.style.cursor = id ? 'pointer' : ''; }
        const dl = id === 'switch' ? (eveOn ? 'Light switch · back to daylight' : 'Light switch · evening') : id === 'lamp' ? `Desk lamp · switch ${lampOn ? 'off' : 'on'}` : id === 'chair' ? 'His chair · sit here' : drawers[id] ? `${drawers[id].kind || 'Drawer'} · ${drawers[id].name} · ${drawers[id].open ? 'close' : 'open'}` : id === 'pushka' && coins ? `Tzedakah box · ${coins} coin${coins > 1 ? 's' : ''} given` : null;
        hoverCb(id, dl || labels[id], ptr.clientX, ptr.clientY);
        ring.userData.hit = !id && hit.floor && canMove() && !tw ? hit.floor : null;
      }
      if (ring.userData.hit) { ring.position.set(ring.userData.hit.x, 0.004, ring.userData.hit.z); ringOn = true; }
    }
    ringT += ((ringOn ? 0.55 : 0) - ringT) * Math.min(1, dt * 10); ringM.opacity = ringT; ring.visible = ringT > 0.01;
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
      if (d.apply) d.apply(ease(d.k)); else d.g.position.z = -0.692 + ease(d.k) * (d.low ? 0.36 : 0.33);
      moving = true;
    }
    const et = eveOn ? 1 : 0;
    if (eveK !== et) { eveK += (et - eveK) * Math.min(1, dt * 2.2); if (Math.abs(et - eveK) < 0.002) eveK = et; applyEvening(eveK); }
    if (coinT >= 0) {
      coinT += dt; const ck = Math.min(1, coinT / 0.55);
      coin.position.y = 0.22 - ck * ck * 0.09; coin.rotation.y = ck * 2;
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
    if (now - lastScreen > 50 && !film) { drawScreen(t); lastScreen = now; }
    if (composer) { finish.uniforms.time.value = t; composer.render(); } else renderer.render(scene, camera);
    updateFilm();
    if (frames % 15 === 0) notify();

    // Adapt quality to the device: measure only while the page is really on screen.
    frames++;
    // Judged on the typical frame (the median), so the odd hitch while textures load doesn't count, and
    // only after the room has settled. Each step costs as little sharpness as it can.
    if (degraded < 4 && frames > 120 && document.visibilityState === 'visible' && rawDt < 0.25) {
      perf.list.push(rawDt);
      if (perf.list.length >= 90) {
        const med = perf.list.sort((a, b) => a - b)[45]; perf.list = [];
        if (med > 0.034) {
          degraded++;
          const setDPR = v => { DPR = v; renderer.setPixelRatio(DPR); composer?.setPixelRatio(DPR); resize(); };
          if (degraded === 1) gtao?.updateGtaoMaterial({ samples: 8 });
          else if (degraded === 2) { if (DPR > 1.25) setDPR(1.25); else degraded++; }
          if (degraded === 3) { if (gtao) gtao.enabled = false; }
          else if (degraded === 4) { if (DPR > 1) setDPR(1); if (bloom) bloom.enabled = false; }
        } else degraded = 4;
      }
    }
    requestAnimationFrame(tick);
  }

  function resize() {
    const w = innerWidth, h = innerHeight;
    renderer.setSize(w, h, false); cssR.setSize(w, h);
    camera.aspect = w / h; fitFov();
    if (composer) { composer.setSize(w, h); finish.uniforms.texel.value.set(1 / (w * renderer.getPixelRatio()), 1 / (h * renderer.getPixelRatio())); }
    if (!(manual && mode.kind !== 'obj')) apply(true);
  }
  addEventListener('resize', resize);

  camera.aspect = innerWidth / innerHeight; fitFov();
  if (DEBUG) window.__dbg = { PHONE, THREE, scene, camera, renderer, suns, composer, gtao, bloom, views, camPos, camTarget, toggles, drawers, pickAt, rayHit, room, occ, region, GX, GN, freeAt, planRoute, goPlace, walkTo, PLACES, get mode() { return mode; }, get tw() { return tw; }, trace(n = 2000) { const out = []; let k = 0; while (tw && k++ < n) { stepTween(1 / 60); if (k % 10 === 0) out.push([+camPos.x.toFixed(2), +camPos.y.toFixed(2), +camPos.z.toFixed(2)]); } camera.position.copy(camPos); camera.lookAt(camTarget); return out; }, get degraded() { return degraded; }, get eve() { return eveK; }, get lamp() { return lampK; } };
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
  // compile for the target the room is really drawn into (the composer's buffer, or the screen without one):
  // the shaders differ, and compiling the wrong set only doubles the wait
  try { if (renderer.compileAsync) { renderer.setRenderTarget(composer ? composer.readBuffer : null); await renderer.compileAsync(scene, camera); } } catch { /* compiled on the first frame instead */ } finally { renderer.setRenderTarget(null); }
  if (DEBUG) window.__loadLog.push(['compiled', Math.round(performance.now())]);
  // The room lights itself: capture it from the middle, twice, so light bounces off walls and floor
  // and the polished granite reflects the real room.
  try {
    const crt = new THREE.WebGLCubeRenderTarget(PHONE ? 128 : 256, { type: THREE.HalfFloatType });
    const cc = new THREE.CubeCamera(0.05, 20, crt); cc.position.set(0.1, 1.3, -0.4); scene.add(cc);
    dust.visible = false; beamGroup.visible = false; ring.visible = false;
    let prev = null;
    for (let pass = 0; pass < 2; pass++) {
      renderer.shadowMap.needsUpdate = true;
      cc.update(renderer, scene);
      const env = pmrem.fromCubemap(crt.texture).texture;
      scene.environment = env; prev?.dispose(); prev = env;
      scene.environmentIntensity = envDay = 0.55;
    }
    dust.visible = true; beamGroup.visible = true; scene.remove(cc); crt.dispose();
  } catch (e) { console.warn('Room light capture skipped', e); }
  camera.position.copy(camPos); camera.lookAt(camTarget);
  renderer.shadowMap.needsUpdate = true;
  if (composer) composer.render(); else renderer.render(scene, camera);
  await step(1, 'Ready');

  return {
    start(intro = true) {
      // Wait just inside the door; the first home() walks in.
      apply(true);
      if (intro && !reduced) { camPos.add(new THREE.Vector3(0.32, 0.1, 0.06)); camTarget.y -= 0.06; }
      requestAnimationFrame(tick);
    },
    focus(id, side = 'none', frac = 0) {
      if (id !== 'videos') stopFilm();
      const back = mode.kind === 'pose' ? { pos: mode.pose.pos.clone(), target: mode.pose.target.clone() } : (mode.back || (manual && mode.kind !== 'obj' ? { pos: camPos.clone(), target: camTarget.clone() } : null));
      if (drawerOf[id]) { const d = drawers[drawerOf[id]]; if (!d.open) { d.open = true; sfx('drawer'); } }
      mode = views[id] ? { kind: 'obj', id, side, frac, back } : { kind: 'home', id: null, side, frac };
      focusedId = views[id] ? id : null;
      apply(false); notify();
    },
    home(side = 'none', frac = 0, dur = 1.5) {
      stopFilm();
      const b = side === 'none' && mode.back;
      mode = b ? { kind: 'pose', id: null, side, frac, pose: b } : { kind: 'home', id: null, side, frac };
      if (!b) { for (const k in drawers) drawers[k].open = false; if (side === 'none') place = 'overview'; }
      focusedId = null; apply(false, dur); notify();
    },
    reframe(side, frac) { mode.side = side; mode.frac = frac; apply(false, 0.6); },
    setScreen(info) { if (film) return; screenInfo = info; drawScreen(0); },
    setMapStops(ids) { mapCtl.draw(ids); },
    onHover(fn) { hoverCb = fn; },
    onPick(fn) { pickCb = fn; },
    onToggle(fn) { toggleCb = fn; },
    onNav(fn) { navCb = fn; navKey = ''; notify(); },
    places: Object.keys(PLACES),
    go(name) { if (name in PLACES) goPlace(name); },
    back() { return goBack(); },
    canBack,
    play(ids, title) { playFilm(ids, title); },
    stop() { stopFilm(); },
    get playing() { return !!film; },
    reset() { stopFilm(); hist.length = 0; place = 'overview'; mode = { kind: 'home', id: null, side: 'none', frac: 0 }; manual = false; focusedId = null; for (const k in drawers) drawers[k].open = false; apply(false, 1.4); notify(); },
    has(id) { return !!views[id]; },
  };
}
