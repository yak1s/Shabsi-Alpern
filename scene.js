import shapes from './atlas.js';
import {sound as sfx} from './ambience.js';
import {tailorCoat,chairPad} from './tailoring.js';
import {studioLight,glazing,bakedSurface} from "./light.js";
import {GI,installRealism,parseVolume,useVolume,bakeVolume,useFloatVolume,encodeVolume,volumeFloats,thinGlass} from './realism.js';
import {StudyPipeline,OVERLAY,keepFromAO} from './pipeline.js';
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

let emblemMask;
const TAU = Math.PI * 2;
const UP = new THREE.Vector3(0, 1, 0);
const SERIF = '"Frank Ruhl Libre", Georgia, serif';
const SANS = '"Instrument Sans", "Segoe UI", Arial, sans-serif';
const HAND = '"Caveat", "Segoe Print", cursive';
let ANISO = 4;
// Phones and small tablets get lighter textures and effects, so the study fits in their memory.
let lite=false; let PHONE = typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches && Math.min(screen.width, screen.height) <= 820;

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
const RB = (w, h, d, r = 0.006, s = 2) => lite && Math.min(w,h,d)<.032?B(w,h,d):new RoundedBoxGeometry(w, h, d, lite?1:s, Math.min(r, w / 2.01, h / 2.01, d / 2.01));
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

// Handling on polished things: broad clouds where hands rest and fine swirls of polishing, as a
// roughness scale (white keeps the roughness, grey makes the surface glossier there).
function wearTex(seed, size = 512) {
  const t = ctex(size, size, (g, w, h) => {
    const r = rng(seed);
    g.fillStyle = '#c8c8c8'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 70; i++) {
      const x = r() * w, y = r() * h, rad = 20 + r() * 90, v = r() < .5 ? 255 : 150, gr = g.createRadialGradient(x, y, 0, x, y, rad);
      gr.addColorStop(0, `rgba(${v},${v},${v},${.16 + r() * .2})`); gr.addColorStop(1, `rgba(${v},${v},${v},0)`);
      g.fillStyle = gr; g.fillRect(x - rad, y - rad, rad * 2, rad * 2);
    }
    g.lineWidth = 0.7;
    for (let i = 0; i < 260; i++) {
      const x = r() * w, y = r() * h, rad = 6 + r() * 40, a0 = r() * Math.PI * 2, v = r() < .5 ? 255 : 120;
      g.strokeStyle = `rgba(${v},${v},${v},${.07 + r() * .12})`; g.beginPath(); g.arc(x, y, rad, a0, a0 + .5 + r() * 1.4); g.stroke();
    }
  }, { repeat: [1, 1] });
  t.colorSpace = THREE.NoColorSpace; return t;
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
export function makeMap(stops) {
  const c = document.createElement('canvas'); c.width = 3072; c.height = 1997;
  const g = c.getContext('2d');g.scale(1.5,1.5);
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = ANISO;
  const L0 = -125, L1 = 55, T = 72, BT = -72;
  const P = (lon, lat) => [(lon - L0) / (L1 - L0) * 2048, (T - lat) / (T - BT) * 1331];
  const at = Object.fromEntries(stops.map(s => [s.id, s]));
  const num = Object.fromEntries(stops.map((s, i) => [s.id, i + 1]));
  // where each label card sits, relative to its point (the three American towns are close together)
  const place = { dokshitz: [-70, 72], cincinnati: [-372, 90], worcester: [124, -102], brooklyn: [137, 75], rio: [70, -20], saopaulo: [-348, 92], suriname: [90, -40], antarctica: [63, -83] };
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
  let lastKey;
  const base=document.createElement('canvas');base.width=c.width;base.height=c.height;
  let primed=false;
  function draw(active) {
    const key=active?.join(',')||'';
    if(key===lastKey)return;
    lastKey=key;
    if(!primed){


    const r = rng(3);
    const sea = g.createLinearGradient(0, 0, c.width, c.height); sea.addColorStop(0, '#cae0df'); sea.addColorStop(1, '#94babe');
    g.fillStyle = sea; g.fillRect(0, 0, c.width, c.height);
    for (let i = 0; i < 40000; i++) { g.fillStyle = `rgba(90,70,40,${r() * 0.045})`; g.fillRect(r() * 2048, r() * 1331, 2, 2); }
    g.strokeStyle = 'rgba(120,105,75,.3)'; g.lineWidth = 1.4;
    for (let lon = -120; lon <= 50; lon += 15) { const [x] = P(lon, 0); g.beginPath(); g.moveTo(x, 0); g.lineTo(x, c.height); g.stroke(); }
    for (let lat = -60; lat <= 60; lat += 15) { const [, y] = P(0, lat); g.beginPath(); g.moveTo(0, y); g.lineTo(c.width, y); g.stroke(); }
    const [, eq] = P(0, 0); g.strokeStyle = 'rgba(122,31,43,.35)'; g.setLineDash([5, 7]); g.beginPath(); g.moveTo(0, eq); g.lineTo(c.width, eq); g.stroke(); g.setLineDash([]);
    g.fillStyle = 'rgba(91,74,48,.75)'; g.font = `italic 500 24px ${SERIF}`; g.textAlign = 'left'; g.fillText('Equator', 14, eq - 10);
    for(const [lit,ring] of shapes){
      g.beginPath();ring.forEach(([lo,la],i)=>{const [x,y]=P(lo,la);i?g.lineTo(x,y):g.moveTo(x,y)});g.closePath();
      g.fillStyle=lit?'#ddbd82':'#f2e6cc';g.fill();g.strokeStyle='#9d8c69';g.lineWidth=1;g.stroke();
    }
    g.fillStyle='#38616a';g.font=`italic 500 27px ${SERIF}`;g.textAlign='center';
    g.fillText('A T L A N T I C',...P(-26,23));g.fillText('O C E A N',...P(-26,18));
    g.fillText('P A C I F I C',...P(-106,-9));g.fillText('O C E A N',...P(-106,-14));
    g.strokeStyle='#745b33';g.lineWidth=2;g.strokeRect(12,12,2024,1307);
    base.getContext('2d').drawImage(c,0,0);primed=true;
    }else g.drawImage(base,0,0,2048,1331);
    const sel=active?.length===1?active[0]:null;
    const on=id=>!active||active.includes(id);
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
      const name = s.id==='worcester'?'Worcester, MA':s.name, yrs = s.years;
      g.font = `700 ${chosen ? 38 : 32}px ${SERIF}`; const nw = g.measureText(name).width;
      g.font = `500 ${chosen ? 27 : 23}px ${SANS}`; const yw = g.measureText(yrs).width;
      const cw = Math.max(nw, yw) + 96, ch = chosen ? 100 : 86, cx = x + ox, cy = y + oy;
      g.strokeStyle = lit ? 'rgba(91,74,48,.8)' : 'rgba(91,74,48,.35)'; g.lineWidth = 2;
      g.beginPath(); g.moveTo(x, y); g.lineTo(Math.min(Math.max(x, cx), cx + cw), Math.min(Math.max(y, cy), cy + ch)); g.stroke();
      g.globalAlpha = lit ? 1 : 0.85;
      card(cx, cy, cw, ch); if (chosen) { g.strokeStyle = RED; g.lineWidth = 4; roundRect(g, cx, cy, cw, ch, 10); g.stroke(); }
      badge(cx + 36, cy + ch / 2, num[s.id], lit, chosen ? 23 : 20);
      g.textAlign = 'left'; g.fillStyle = INK; g.font = `700 ${chosen ? 38 : 32}px ${SERIF}`; g.fillText(name, cx + 70, cy + (chosen ? 46 : 39));
      g.fillStyle = '#6b5636'; g.font = `500 ${chosen ? 27 : 23}px ${SANS}`; g.fillText(yrs, cx + 70, cy + (chosen ? 80 : 69));
      g.globalAlpha = 1;
      g.fillStyle = lit ? GOLD : '#9c917b'; g.strokeStyle = '#3d3020'; g.lineWidth = 3;
      g.beginPath(); g.arc(x, y, chosen ? 15 : lit ? 12 : 9, 0, TAU); g.fill(); g.stroke();
    }
    // the title, the key and the compass
    card(43, 36, 649, 151);
    g.fillStyle = INK; g.textAlign = 'left'; g.font = `italic 600 50px ${SERIF}`; g.fillText('From Dokshitz to São Paulo', 86, 116);
    g.font = `500 25px ${SANS}`; g.fillStyle = '#5b4a30'; g.fillText('Eight places in the life of Rabbi Shabsi Alpern', 88, 160);
    card(52, 203, 321, 114);
    g.lineCap = 'round'; g.strokeStyle = RED; g.lineWidth = 6.5; g.beginPath(); g.moveTo(84, 248); g.lineTo(164, 248); g.stroke();
    g.lineWidth = 4.5; g.setLineDash([14, 12]); g.beginPath(); g.moveTo(84, 292); g.lineTo(164, 292); g.stroke(); g.setLineDash([]);
    g.fillStyle = INK; g.font = `500 24px ${SANS}`; g.fillText('Family homes', 184, 257); g.fillText('Outreach', 184, 300);
    const cx = 150, cy = 1180; g.strokeStyle = '#4b3c26'; g.fillStyle = '#4b3c26'; g.lineWidth = 2.4;
    g.beginPath(); g.arc(cx, cy, 70, 0, TAU); g.stroke(); g.beginPath(); g.arc(cx, cy, 56, 0, TAU); g.stroke();
    for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2; g.beginPath(); g.moveTo(cx + Math.cos(a) * 90, cy + Math.sin(a) * 90); g.lineTo(cx + Math.cos(a + 0.5) * 18, cy + Math.sin(a + 0.5) * 18); g.lineTo(cx + Math.cos(a - 0.5) * 18, cy + Math.sin(a - 0.5) * 18); g.closePath(); g.fill(); }
    g.font = `700 28px ${SERIF}`; g.textAlign = 'center'; g.fillText('N', cx, cy - 100);
    // the chosen stop, in a card of its own
    if (sel && at[sel]) {
      const s = at[sel], x = 1250, w = 770, pad = 36;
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
      float v = 1.-smoothstep(.20,.92,length(d));
      c.rgb *= mix(0.808,1.0,mix(1.0,v,amount));
      c.rgb=pow(c.rgb,vec3(1.008,1.034,1.057))*vec3(1.026,1.,.987);
      float n = h(gl_FragCoord.xy + fract(time) * 97.0) - 0.5;
      c.rgb += n * 0.008 * amount;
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

// The Beit Chabad emblem in the windows: a menorah of straight arms, its five lights burning,
// lifted by hands, inside a rose-washed roundel. Drawn after the glass in his office.
function drawEmblem(g, cx, cy, R, r) {
  g.save(); g.beginPath(); g.arc(cx, cy, R, 0, TAU); g.clip();
  const rg = g.createRadialGradient(cx, cy - R * 0.1, R * 0.15, cx, cy, R);
  rg.addColorStop(0, '#faaec5'); rg.addColorStop(0.55, '#f59eb1'); rg.addColorStop(0.85, '#e6829c'); rg.addColorStop(1, '#de7f92');
  g.fillStyle = rg; g.fillRect(cx - R, cy - R, R * 2, R * 2);
  for (let i = 0; i < 60; i++) { const a = r() * TAU, d = R * (0.45 + r() * 0.55), s = R * (0.06 + r() * 0.16); const m = g.createRadialGradient(cx + Math.cos(a) * d, cy + Math.sin(a) * d, 0, cx + Math.cos(a) * d, cy + Math.sin(a) * d, s); m.addColorStop(0, `rgba(214,96,118,${0.08 + r() * 0.14})`); m.addColorStop(1, 'rgba(214,96,118,0)'); g.fillStyle = m; g.fillRect(cx - R, cy - R, R * 2, R * 2); }
  // Five flames and the upturned hands are traced by the original logo's luminance.
  const d=R*1.99;
  g.drawImage(emblemMask,cx-d/2,cy-d/2,d,d);
  g.restore();
  g.beginPath(); g.arc(cx, cy, R, 0, TAU); g.strokeStyle = '#2c2724'; g.lineWidth = R * 0.035; g.stroke();
}

// One leaf of his stained-glass windows (0.9 × 1.9 m), as photographed: amber and peach strips
// either side of a lilac one, two mauve bands each with a red diamond on white, and the emblem
// about two-thirds of the way up, with plain strips continuing above it.
function drawScroll(g,cx,cy,r){
 g.save();g.translate(cx,cy);g.scale(r/145,r/145)
 const edge="#523023";g.strokeStyle=edge;g.lineWidth=4;
 function ellipse(x,y,a,b,c){g.beginPath();g.ellipse(x,y,a,b,0,0,TAU);g.fillStyle=c;g.fill();g.stroke()}
 const halo=g.createRadialGradient(-20,-30,12,0,0,145);halo.addColorStop(0,'#fffbea');halo.addColorStop(1,'#cca0c0')
 ellipse(0,0,145,145,halo);g.rotate(.115)
 for (let side of [-1,1]){
  g.save();g.scale(side,1);
  const paper=g.createLinearGradient(0,0,90,0);
  ['#b88350','#ffe8ae','#fff9da','#e6b570','#fff7d2'].forEach((v,i)=>paper.addColorStop(i/4,v))
  g.beginPath();g.moveTo(0,-55);g.quadraticCurveTo(39,-74,90,-57);g.lineTo(90,63);g.quadraticCurveTo(43,48,0,65);g.closePath();g.fillStyle=paper;g.fill();g.stroke()
  const oak=g.createLinearGradient(76,0,101,0);['#81512a','#ffde7b','#ac652d','#653721'].forEach((v,i)=>oak.addColorStop(i/3,v));
  for(let d of [-1,1]){ellipse(88,d*89,7,18,oak);ellipse(88,73*d,18,7,oak);ellipse(88,64*d,21,7,oak)}
  g.fillStyle=paper;g.fillRect(77,-61,22,122);g.strokeRect(77,-61,22,122)
  g.lineWidth=1.65;g.strokeStyle='#745239';
  for(let y=-42;y<=39;y+=5)for(let x=12;x<67;x+=6){g.beginPath();let yy=y+Math.pow(x-43,2)*.003;g.moveTo(x,yy);g.lineTo(x+4,yy);g.lineTo(x+4,yy+2);g.stroke()}
  g.restore()
 }
 g.restore()
}
function drawGlass(g, w, h, r, basket = false) {
  const X = [0, 0.155, 0.39, 0.61, 0.845, 1].map(f => f * w), C = ['#d1974f', '#f5c498', '#afa8cf', '#f5c498', '#d1974f'];
  for (let i = 0; i < 5; i++) { g.fillStyle = C[i]; g.fillRect(X[i], 0, X[i + 1] - X[i], h); }
  // cathedral glass: streaks and seeds, a little uneven in tone
  for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(${r() < 0.5 ? '255,250,235' : '120,80,40'},${r() * 0.05})`; g.fillRect(r() * w, r() * h, 1 + r() * 3, 6 + r() * 40); }
  for (let i = 0; i < 1600; i++) { g.fillStyle = `rgba(255,255,255,${r() * 0.18})`; g.beginPath(); g.arc(r() * w, r() * h, 0.4 + r() * 1.1, 0, TAU); g.fill(); }
  const lead = '#292326', LW = w * .0068;
  const bands = [0.108, 0.236], bh = w * .131;
  for (const b of bands) {
    const y = h * (1 - b) - bh / 2;
    g.fillStyle = '#a2899a'; g.fillRect(0, y, w, bh);
    for (const i of [1, 3]) { g.fillStyle = '#7d6677'; g.fillRect(X[i], y, X[i + 1] - X[i], bh); }
    const s = bh, cx = (X[2] + X[3]) / 2;
    g.fillStyle = '#f2eee7'; g.fillRect(X[2],y,X[3]-X[2],bh);
    g.fillStyle = '#b4062c'; g.beginPath(); g.moveTo(cx, y + bh / 2 - s * 0.51); g.lineTo(cx + s * 0.41, y + bh / 2); g.lineTo(cx, y + bh / 2 + s * 0.51); g.lineTo(cx - s * 0.41, y + bh / 2); g.closePath(); g.fill();
    g.strokeStyle = lead; g.lineWidth = LW; g.strokeRect(X[2], y, X[3]-X[2],bh); g.beginPath(); g.moveTo(cx, y + bh / 2 - s * 0.51); g.lineTo(cx + s * 0.41, y + bh / 2); g.lineTo(cx, y + bh / 2 + s * 0.51); g.lineTo(cx - s * 0.41, y + bh / 2); g.closePath(); g.stroke();
    g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.moveTo(0, y + bh); g.lineTo(w, y + bh); g.stroke();
  }
  g.strokeStyle = lead; g.lineWidth = LW;
  for (let i = 1; i < 5; i++) { g.beginPath(); g.moveTo(X[i], 0); g.lineTo(X[i], h); g.stroke(); }
  if (basket==='scroll') drawScroll(g,w/2,h*.418,w*.373); else if (basket) drawBasket(g, w / 2, h * 0.418, w * 0.705, r); else drawEmblem(g, w / 2, h * 0.418, w * 0.389, r);
  const wash=g.createRadialGradient(.3*w,.36*h,3,.5*w,.48*h,h*.55);
  wash.addColorStop(0,'rgba(255,232,178,.16)');wash.addColorStop(.7,'rgba(255,174,78,.08)');wash.addColorStop(1,'rgba(136,68,28,.24)');g.fillStyle=wash;g.fillRect(0,0,w,h);
  // Refraction from the rippled faces of the glass. The leading stays dark.
  const W=g.canvas.width,H=g.canvas.height,im=g.getImageData(0,0,W,H),data=im.data;
  const scale=W/905, nx=Math.ceil(W/(13*scale))+2,ny=Math.ceil(H/(13*scale))+2;
  const field=Float32Array.from({length:nx*ny},()=>r()-.5);
  for(let y=0,j=0;y<H;y++){
    const Y=y/(13*scale),row=Math.floor(Y)*nx,f=Y-Math.floor(Y);
    for(let x=0;x<W;x++,j+=4){
      const X=x/(13*scale),i=row+Math.floor(X),a=X-Math.floor(X);
      const t=(field[i]*(1-a)+field[i+1]*a)*(1-f)+(field[i+nx]*(1-a)+field[i+nx+1]*a)*f;
      const edge=Math.min(x,W-x,y,H-y)/W;
      const wave=Math.sin(x*.13/scale+3*t+Math.sin(y*.085/scale))*Math.cos(y*.163/scale+4*t);
      const light=(r()-.5)*.106+t*.18+.045*wave+.215*Math.pow(Math.max(0,wave),4)+(r()>.967?.18:0)-.45*Math.exp(-edge*25)+.06*Math.cos((y/H-.34)*7);
      if(data[j]>66)for(let k=0;k<3;k++)data[j+k]*=1+light;
    }
  }
  g.putImageData(im,0,0);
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
function glassSlide(q,icon) {
  const c = document.createElement('canvas'), S = PHONE ? 256 : 512; c.width = c.height = S;
  const g = c.getContext('2d');
  g.fillStyle = '#000'; g.fillRect(0, 0, S, S);
  const gc = document.createElement('canvas'); gc.width = 212; gc.height = 500; drawGlass(gc.getContext('2d'), 212, 500, rng(17),icon);
  const [tl, tr, bl] = q.map(([u, v]) => [u * S, v * S]);
  g.setTransform((tr[0] - tl[0]) / 212, (tr[1] - tl[1]) / 212, (bl[0] - tl[0]) / 500, (bl[1] - tl[1]) / 500, tl[0], tl[1]);
  g.filter = `blur(${S / 400}px) saturate(1.7)`; g.drawImage(gc, 0, 0);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

// All three windows in one slide, for a single sun. Textured cathedral glass scatters the beam a
// little, so the coloured patches it throws are soft at the edges; the lead stays dark.
function glassSlides(quads, icons) {
  const c = document.createElement('canvas'), S = PHONE ? 1024 : 2048; c.width = c.height = S;
  const g = c.getContext('2d');
  g.fillStyle = '#000'; g.fillRect(0, 0, S, S);
  quads.forEach((q, n) => {
    const gc = document.createElement('canvas'); gc.width = 424; gc.height = 1000; drawGlass(gc.getContext('2d'), 424, 1000, rng(n === 1 ? 19 : 17), icons[n]);
    const [tl, tr, bl] = q.map(([u, v]) => [u * S, v * S]);
    g.setTransform((tr[0] - tl[0]) / 424, (tr[1] - tl[1]) / 424, (bl[0] - tl[0]) / 1000, (bl[1] - tl[1]) / 1000, tl[0], tl[1]);
    g.filter = `blur(${S / 900}px) saturate(1.55) brightness(1.06)`; g.drawImage(gc, 0, 0);
  });
  g.setTransform(1, 0, 0, 1, 0, 0);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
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
    g.fillStyle = '#fefefe'; g.fillRect(0, 0, w, h);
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

// ---------- spines of real editions ----------
// Sets whose spines differ from volume to volume are painted side by side into one texture, with a
// second texture saying where the foil is: the gilt and the silver catch the light, the cloth does not.
const SPINE_INK = { cloth: c => c, ink: c => c, foil: c => c, blind: c => c };
// green: roughness, blue: metalness
const SPINE_MASK = { cloth: () => 'rgb(0,170,0)', ink: () => 'rgb(0,150,0)', foil: () => 'rgb(0,84,235)', blind: () => 'rgb(0,128,0)' };
function spineAtlas(n, w, h, paint, o = {}) {
  const cw = 60, ch = Math.round(cw * h / w), cols = Math.min(n, 8), rows = Math.ceil(n / cols);
  const pass = mask => g => {
    for (let k = 0; k < n; k++) {
      g.save(); g.translate((k % cols) * cw, Math.floor(k / cols) * ch);
      g.beginPath(); g.rect(0, 0, cw, ch); g.clip();
      paint(g, cw, ch, k, mask ? SPINE_MASK : SPINE_INK, mask);
      g.restore();
    }
  };
  const map = ctex(cols * cw, rows * ch, pass(false), { scale: o.scale || 3 });
  const orm = ctex(cols * cw, rows * ch, pass(true), { scale: 1.5 }); orm.colorSpace = THREE.NoColorSpace;
  return { map, orm, cols, rows, n };
}
function hebNum(n) {
  const ones = ['', 'א', 'ב', 'ג', 'ד', 'ה', 'ו', 'ז', 'ח', 'ט'], tens = ['', 'י', 'כ', 'ל', 'מ', 'נ', 'ס', 'ע', 'פ', 'צ'];
  if (n % 100 === 15) return tens[Math.floor(n / 10) % 10 - 1] + 'טו';
  if (n % 100 === 16) return tens[Math.floor(n / 10) % 10 - 1] + 'טז';
  return tens[Math.floor(n / 10) % 10] + ones[n % 10];
}
function clothGrain(g, W, H, seed, light) {
  const r = rng(seed);
  for (let i = 0; i < W * H / 40; i++) { g.fillStyle = `rgba(${light ? '0,0,0' : '255,255,255'},${r() * 0.05})`; g.fillRect(r() * W, r() * H, 1.2, 1.2); }
}
function spineRules(g, y, W, P, c, kind = 'foil') { g.fillStyle = P[kind](c); g.fillRect(4, y, W - 8, 1.3); g.fillRect(4, y + 3.2, W - 8, 1.3); }
function spineLine(g, text, y, px, P, c, W, o = {}) {
  g.fillStyle = P[o.kind || 'foil'](c); g.textAlign = 'center'; g.textBaseline = 'middle';
  let f = px; const face = o.font || SERIF, wt = o.weight || 700;
  g.font = `${wt} ${f}px ${face}`;
  while (g.measureText(text).width > W - 9 && f > 5) { f -= 0.5; g.font = `${wt} ${f}px ${face}`; }
  g.fillText(text, W / 2, y);
}
// running up the spine, from the bottom, as Portuguese titles do
function spineRun(g, text, x, y, px, P, c, len, o = {}) {
  g.save(); g.translate(x, y); g.rotate(-Math.PI / 2);
  g.fillStyle = P[o.kind || 'ink'](c); g.textAlign = 'center'; g.textBaseline = 'middle';
  let f = px; const face = o.font || SANS, wt = o.weight || 600;
  g.font = `${wt} ${f}px ${face}`;
  if (o.spacing) g.letterSpacing = o.spacing + 'px';
  while (g.measureText(text).width > len && f > 5) { f -= 0.5; g.font = `${wt} ${f}px ${face}`; }
  g.fillText(text, 0, 0);
  g.restore();
}
// Kehot's shield, small at the foot of the spine
function kehotShield(g, cx, cy, s, P, c, kind = 'foil') {
  g.strokeStyle = g.fillStyle = P[kind](c); g.lineWidth = 1.2;
  g.beginPath(); g.moveTo(cx - s, cy - s); g.lineTo(cx + s, cy - s); g.lineTo(cx + s, cy + s * 0.15);
  g.quadraticCurveTo(cx + s, cy + s * 0.95, cx, cy + s * 1.35); g.quadraticCurveTo(cx - s, cy + s * 0.95, cx - s, cy + s * 0.15); g.closePath(); g.stroke();
  g.fillRect(cx - s * 0.5, cy - s * 0.45, s, s * 0.22); g.fillRect(cx - s * 0.11, cy - s * 0.45, s * 0.22, s * 1.2);
}
// Likkutei Sichos, the earlier printing: navy cloth, silver
function sichosSpine(g, W, H, k, P, mask) {
  const s = '#cfd3d8';
  g.fillStyle = P.cloth('#14284a'); g.fillRect(0, 0, W, H); if (!mask) clothGrain(g, W, H, 40 + k);
  spineRules(g, H * 0.045, W, P, s); spineRules(g, H * 0.2, W, P, s);
  spineLine(g, 'לקוטי', H * 0.25, 15, P, s, W); spineLine(g, 'שיחות', H * 0.295, 15, P, s, W);
  spineRules(g, H * 0.335, W, P, s);
  spineLine(g, hebNum(k + 1), H * 0.395, 21, P, s, W);
  spineRules(g, H * 0.445, W, P, s);
  kehotShield(g, W / 2, H * 0.855, 7, P, s);
  spineRules(g, H * 0.94, W, P, s);
}
// Igros Kodesh: burgundy, gold
function igrosSpine(g, W, H, k, P, mask) {
  const s = '#d8b86a';
  g.fillStyle = P.cloth('#5a1c1e'); g.fillRect(0, 0, W, H); if (!mask) clothGrain(g, W, H, 60 + k);
  spineRules(g, H * 0.045, W, P, s); spineRules(g, H * 0.165, W, P, s);
  spineLine(g, 'אגרות', H * 0.215, 15, P, s, W); spineLine(g, 'קודש', H * 0.26, 15, P, s, W);
  spineRules(g, H * 0.298, W, P, s);
  spineLine(g, 'מאת', H * 0.33, 8.5, P, s, W); spineLine(g, 'כ״ק אדמו״ר', H * 0.357, 8.5, P, s, W); spineLine(g, 'שליט״א', H * 0.382, 8.5, P, s, W);
  spineRules(g, H * 0.41, W, P, s);
  spineLine(g, hebNum(k + 1), H * 0.465, 20, P, s, W);
  spineRules(g, H * 0.515, W, P, s);
  kehotShield(g, W / 2, H * 0.855, 7, P, s);
  spineRules(g, H * 0.94, W, P, s);
}
// Torat Menachem, Hisvaaduyos: near black, gold
function toratSpine(g, W, H, k, P, mask) {
  const s = '#d8b86a';
  g.fillStyle = P.cloth('#2a2522'); g.fillRect(0, 0, W, H); if (!mask) clothGrain(g, W, H, 80 + k);
  spineRules(g, H * 0.045, W, P, s); spineRules(g, H * 0.165, W, P, s);
  spineLine(g, 'תורת', H * 0.212, 15, P, s, W); spineLine(g, 'מנחם', H * 0.257, 15, P, s, W);
  spineRules(g, H * 0.295, W, P, s);
  spineLine(g, 'התוועדויות', H * 0.332, 9.5, P, s, W);
  spineRules(g, H * 0.365, W, P, s);
  kehotShield(g, W / 2, H * 0.855, 7, P, s);
  spineRules(g, H * 0.94, W, P, s);
}
// Rambam La'Am, Mossad HaRav Kook: pinstriped cream cloth between black bands, printed, no foil
function rambamSpine(g, W, H, k, P, mask) {
  const black = '#161514', cream = '#efe6c3';
  g.fillStyle = P.cloth(cream); g.fillRect(0, 0, W, H);
  g.fillStyle = P.cloth('#5f574a'); for (let x = 0.75; x < W; x += 3) g.fillRect(x, 0, 1.5, H);
  g.fillStyle = P.ink(black); g.fillRect(0, 0, W, H * 0.06); g.fillRect(0, H * 0.115, W, H * 0.19); g.fillRect(0, H * 0.94, W, H * 0.06);
  spineLine(g, 'משנה', H * 0.17, 14, P, cream, W, { kind: 'ink' }); spineLine(g, 'תורה', H * 0.215, 14, P, cream, W, { kind: 'ink' });
  g.fillStyle = P.ink(cream); g.fillRect(W * 0.22, H * 0.255, W * 0.56, 1);
  g.fillStyle = P.ink(cream); g.fillRect(W * 0.26, H * 0.6, W * 0.48, H * 0.055);
  spineLine(g, hebNum(k + 1), H * 0.628, 15, P, black, W, { kind: 'ink' });
  g.fillStyle = P.ink(cream); g.fillRect(W * 0.3, H * 0.775, W * 0.4, H * 0.07);
  g.strokeStyle = P.ink(black); g.lineWidth = 1.2; g.beginPath(); g.arc(W / 2, H * 0.81, W * 0.11, 0, TAU); g.stroke();
}
// the Talmud: plum, tooled blind, a gilt crown and title
function shasSpine(g, W, H, k, P, mask) {
  const s = '#d8b86a', blind = '#33231f';
  g.fillStyle = P.cloth('#4a3432'); g.fillRect(0, 0, W, H); if (!mask) clothGrain(g, W, H, 100 + k);
  g.strokeStyle = P.blind(blind); g.lineWidth = 1.4;
  g.strokeRect(4, H * 0.025, W - 8, H * 0.95); g.strokeRect(7, H * 0.4, W - 14, H * 0.47);
  g.beginPath(); g.moveTo(W / 2, H * 0.44); g.lineTo(W - 12, H * 0.635); g.lineTo(W / 2, H * 0.83); g.lineTo(12, H * 0.635); g.closePath(); g.stroke();
  // the crown
  g.fillStyle = P.foil(s); const cy = H * 0.085, cw2 = W * 0.22;
  g.beginPath(); g.moveTo(W / 2 - cw2, cy + 7); g.lineTo(W / 2 - cw2, cy - 3); g.lineTo(W / 2 - cw2 * 0.5, cy + 2); g.lineTo(W / 2, cy - 6);
  g.lineTo(W / 2 + cw2 * 0.5, cy + 2); g.lineTo(W / 2 + cw2, cy - 3); g.lineTo(W / 2 + cw2, cy + 7); g.closePath(); g.fill();
  spineLine(g, 'תלמוד', H * 0.165, 15, P, s, W); spineLine(g, 'בבלי', H * 0.215, 15, P, s, W);
  spineRules(g, H * 0.25, W, P, s);
  spineLine(g, hebNum(k + 1), H * 0.31, 19, P, s, W);
  spineRules(g, H * 0.35, W, P, s);
  g.beginPath(); g.arc(W / 2, H * 0.925, 3.2, 0, TAU); g.fill();
}
// Beit Chabad do Brasil: Uma Trajetória (2017): a printed linen, dark taupe above and light grey below
function trajetoriaSpine(g, W, H, k, P, mask) {
  g.fillStyle = P.cloth('#8a857a'); g.fillRect(0, 0, W, H * 0.545);
  g.fillStyle = P.cloth('#b8b5ac'); g.fillRect(0, H * 0.545, W, H * 0.455);
  if (!mask) { g.fillStyle = 'rgba(255,255,255,.05)'; for (let y = 0; y < H; y += 2) g.fillRect(0, y, W, 0.7); g.fillStyle = 'rgba(0,0,0,.05)'; for (let x = 0; x < W; x += 2) g.fillRect(x, 0, 0.7, H); }
  spineRun(g, 'BEIT CHABAD DO BRASIL', W / 2, H * 0.772, 15, P, '#34322e', H * 0.41, { weight: 700 });
  spineRun(g, 'UMA TRAJETÓRIA', W / 2, H * 0.36, 14, P, '#f4f2ee', H * 0.3, { weight: 500, spacing: 3 });
  spineRun(g, '— POR RABINO SHABSI ALPERN', W / 2, H * 0.11, 7, P, '#ecebe6', H * 0.17, { weight: 500 });
}
// Memórias do Coração (Projeto Lev, 2013): plain stone-coloured spine, typewriter lettering
function memoriasSpine(g, W, H, k, P, mask) {
  g.fillStyle = P.cloth('#d4cdbf'); g.fillRect(0, 0, W, H); if (!mask) clothGrain(g, W, H, 120, true);
  spineRun(g, 'Memórias do Coração', W / 2, H * 0.3, 22, P, '#3d3530', H * 0.42, { font: '"Courier New", Courier, monospace', weight: 700 });
  spineRun(g, 'Coletânea de depoimentos dos visitados pelo Projeto LEV', W / 2, H * 0.74, 9, P, '#3d3530', H * 0.42, { font: '"Courier New", Courier, monospace', weight: 400 });
}
// Lições Sobre o Tanya: seven volumes, khaki with navy at head and foot
function licoesSpine(g, W, H, k, P, mask) {
  const navy = '#2f3a7a';
  g.fillStyle = P.cloth('#d6cf98'); g.fillRect(0, 0, W, H); if (!mask) clothGrain(g, W, H, 140 + k, true);
  g.fillStyle = P.ink(navy); g.fillRect(0, 0, W, H * 0.075); g.fillRect(0, H * 0.925, W, H * 0.075);
  for (const [t, y] of [['LIKUTEI', 0.16], ['AMARIM', 0.205], ['TANYA', 0.25]]) spineLine(g, t, H * y, 10.5, P, navy, W, { kind: 'ink', font: SANS });
  spineLine(g, String(k + 1), H * 0.44, 22, P, navy, W, { kind: 'ink' });
  kehotShield(g, W / 2, H * 0.8, 6.5, P, navy, 'ink');
}
// the Tanya with a Portuguese translation: burgundy, silver
function tanyaPtSpine(g, W, H, k, P, mask) {
  const s = '#d3d6da', blind = '#4f141c';
  g.fillStyle = P.cloth('#6b1d27'); g.fillRect(0, 0, W, H); if (!mask) clothGrain(g, W, H, 160 + k);
  spineRules(g, H * 0.04, W, P, s); spineRules(g, H * 0.945, W, P, s);
  g.strokeStyle = P.blind(blind); g.lineWidth = 1.4; g.strokeRect(8, H * 0.085, W - 16, H * 0.1); g.strokeRect(8, H * 0.68, W - 16, H * 0.17);
  spineLine(g, 'לקוטי אמרים', H * 0.235, 10, P, s, W); spineLine(g, 'תניא', H * 0.28, 17, P, s, W);
  spineRules(g, H * 0.318, W, P, s);
  for (const [t, y] of [['Likutei', 0.36], ['Amarim', 0.392], ['Tanya', 0.424]]) spineLine(g, t, H * y, 9.5, P, s, W);
  spineRules(g, H * 0.455, W, P, s);
  kehotShield(g, W / 2, H * 0.89, 6.5, P, s);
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
  // the cover as published: printed linen, dark taupe above and light grey below, lettering only
  return ctex(512, 512, (g, w, h) => {
    const r = rng(573), split = h * 0.545;
    g.fillStyle = '#8a857a'; g.fillRect(0, 0, w, split);
    g.fillStyle = '#b8b5ac'; g.fillRect(0, split, w, h - split);
    // the weave
    for (let y = 0; y < h; y += 2) { g.fillStyle = `rgba(255,255,255,${0.035 + r() * 0.03})`; g.fillRect(0, y, w, 0.8); }
    for (let x = 0; x < w; x += 2) { g.fillStyle = `rgba(0,0,0,${0.03 + r() * 0.03})`; g.fillRect(x, 0, 0.8, h); }
    for (let i = 0; i < 3000; i++) { g.fillStyle = `rgba(${r() < .5 ? '255,255,255' : '0,0,0'},${r() * 0.04})`; g.fillRect(r() * w, r() * h, 2, 1); }
    g.textAlign = 'center'; g.textBaseline = 'alphabetic';
    const fit = (t, px, wt, maxW, sp = 0) => { let f = px; g.letterSpacing = sp + 'px'; g.font = `${wt} ${f}px ${SANS}`; while (g.measureText(t).width > maxW && f > 8) { f -= 1; g.font = `${wt} ${f}px ${SANS}`; } };
    g.fillStyle = '#ecebe6';
    fit('BEIT CHABAD', 66, 700, w * 0.8, 1); g.fillText('BEIT CHABAD', w / 2, h * 0.405);
    fit('DO BRASIL', 66, 700, w * 0.8, 1); g.fillText('DO BRASIL', w / 2, h * 0.53);
    g.fillStyle = '#57534c'; fit('UMA TRAJETÓRIA', 21, 400, w * 0.5, 6); g.fillText('UMA TRAJETÓRIA', w / 2, h * 0.6);
    g.fillStyle = '#3b3935'; fit('POR RABINO SHABSI ALPERN', 13, 700, w * 0.5, 1.5); g.fillText('POR RABINO SHABSI ALPERN', w / 2, h * 0.885);
    g.letterSpacing = '0px';
  }, { scale: 2 });
}

// ---------- the study ----------

export async function createStudy(canvas, opt = {}) {
  const { onProgress = () => {}, photos = {}, labels = {}, loop = [], stops = [], reduced = false, photoBase = 'assets/photos/', files = {}, canMove = () => true, arrowsFree = () => true } = opt;
  const DEBUG = /[?&]debug/.test(location.search);
  const step = (f, label) => new Promise(res => { if (DEBUG) (window.__loadLog ||= []).push([label, Math.round(performance.now())]); onProgress(f, label); setTimeout(res, 0); });

  RectAreaLightUniformsLib.init();
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  const ctx=renderer.getContext(),dbg=ctx.getExtension('WEBGL_debug_renderer_info');
  const soft=!ctx.getExtension("KHR_parallel_shader_compile")||/swiftshader|llvmpipe|software/i.test(dbg?ctx.getParameter(dbg.UNMASKED_RENDERER_WEBGL):'');
  lite=soft; PHONE ||= soft;
  // Baked light: hardware renderers take their indirect light from the probe volume in baked/gi.bin.
  const BAKE = DEBUG && /[?&]bake/.test(location.search);
  if (!soft) installRealism();
  const giLoad = soft || BAKE ? Promise.resolve(null) : fetch('baked/gi.bin').then(r => r.ok ? r.arrayBuffer() : null).then(b => b && parseVolume(b)).catch(e => { console.warn('Baked light unavailable', e); return null; });
  let DPR = soft?Math.min(devicePixelRatio,1520/innerWidth):Math.min(window.devicePixelRatio || 1, PHONE ? 2 : 2);
  // if the device takes the 3D context away (phones under memory pressure), start again cleanly
  let lost = false;
  canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); lost = true; });
  canvas.addEventListener('webglcontextrestored', () => location.reload());
  if(soft)renderer.setOpaqueSort((a,b)=>a.renderOrder-b.renderOrder||a.z-b.z||a.material.id-b.material.id);
  renderer.setPixelRatio(DPR);
  renderer.setSize(innerWidth, innerHeight, false);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.02;
  renderer.shadowMap.enabled = !soft;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.shadowMap.autoUpdate = false;renderer.shadowMap.needsUpdate=true;
  ANISO = Math.min(soft?4:12, renderer.capabilities.getMaxAnisotropy());

  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#1d221e');
  const camera = new THREE.PerspectiveCamera(40, innerWidth / innerHeight, 0.03, 80);
  const pmrem = new THREE.PMREMGenerator(renderer);
  // The stand-in environment matches the size of the room's own capture made at the end, so the
  // shaders compiled while loading are the ones the finished room uses.
  const ENV_SIZE = PHONE ? 256 : 512;
  if(!soft){
    const first = new THREE.WebGLCubeRenderTarget(ENV_SIZE, { type: THREE.HalfFloatType });
    new THREE.CubeCamera(0.1, 100, first).update(renderer, new RoomEnvironment());
    scene.environment = pmrem.fromCubemap(first.texture).texture; first.dispose();
  }
  scene.environmentIntensity = 0.3;

  // His study at Beit Chabad Central, after photographs of the room: longer than it is wide, cream walls,
  // three tall stained-glass windows behind the desk and a polished granite floor like the shul's.
  const WZ = -3.12, FZ = 5.1, RW = 2.45, RH = 3.1, DESK = 0.76;
  const DZ = FZ - WZ, MZ = (FZ + WZ) / 2;
  const WINS = [[-2.395, -1.545], [-0.425, 0.425], [1.325, 2.175]].map(([x0, x1]) => ({ x0, x1, y0: 0.95, y1: 2.85, cx: (x0 + x1) / 2, cy: 1.9 }));
  const GZ = WZ - 0.11; // the plane of the glass, set back in the deep window opening
  const room = new THREE.Group(); scene.add(room);
  const proxies = [], views = {}, hl = {}, animators = [], noAO = [];
  // floor footprints the visitor walks around: [x0, x1, z0, z1]
  const blockers = [];
  const block = (x0, x1, z0, z1) => blockers.push([Math.min(x0, x1), Math.max(x0, x1), Math.min(z0, z1), Math.max(z0, z1)]);

  await step(0.18, 'Mixing the paint');
  const [stone,irradiance,oak,cloth]=await Promise.all(['granite.webp','irradiance.webp','maple.webp','weave.webp'].map(printed));
  irradiance.colorSpace=THREE.NoColorSpace;irradiance.flipY=false;
  for(const t of [stone,cloth,oak])t.wrapS=t.wrapT=THREE.RepeatWrapping;
  const T = {
    granite:stone,
    plaster: paintTex(5),
    leather: leatherTex('#24392d', 6),
    paper: noiseTex('#eee6d3', 8, 0.04),
  };
  // the granite comes in 60 cm tiles; the texture holds a 2 × 2 block of them
  T.granite.repeat.set(RW * 2 / 1.2, DZ / 1.2);
  T.honey=await printed('walnut.png');
  T.honey2=T.honey.clone();T.honey2.center.set(.5,.5);T.honey2.rotation=Math.PI/2;
  T.walnut=T.honey;T.walnut2=T.honey2;
  const paleWood=oak;
  // Lacquered wood: the grain under a clear coat that is smoother than the wood (on capable hardware).
  // Metals and the coat carry the marks of handling in their gloss.
  const WEAR = soft ? null : wearTex(7);
  const lac = (color, { coat = .5, coatRough = .16, ...o }) => soft || PHONE ? std(color, o)
    : new THREE.MeshPhysicalMaterial({ color, metalness: 0, ...o, roughness: Math.min(.85, (o.roughness ?? .75) + .14), clearcoat: coat, clearcoatRoughness: coatRough / .78, clearcoatRoughnessMap: WEAR });
  const M = {
    maple:lac('#fff7e9',{map:paleWood,bumpMap:paleWood,bumpScale:.002,roughness:.36,coat:.32,coatRough:.24}),
    mapleEdge:std('#e2c39b',{map:paleWood,roughness:.42}),
    walnut: lac('#afbab6', { map: T.walnut, bumpMap: T.walnut, bumpScale: .005, roughness: 0.46 }),
    walnut2: lac('#a5b7b6', { map: T.walnut2, bumpMap: T.walnut2, bumpScale: .005, roughness: 0.5 }),
    walnutDark: std('#8b7c70', { map: T.walnut, roughness: 0.6 }),
    honey: lac(new THREE.Color(1.26,1.87,1.57), { map: T.honey, bumpMap: T.honey, bumpScale: .005, roughness: 0.29, coat: .55, coatRough: .13 }),
    honey2: lac(new THREE.Color(1.13,1.64,1.6), { map: T.honey2, bumpMap: T.honey2, bumpScale: .006, roughness: 0.32, coat: .55, coatRough: .14 }),
    honeyDark: std('#eddfdb', { map: T.honey, roughness: 0.55 }),
    floor: PHONE ? std('#ffffff', { map: T.granite, roughness: 0.2 })
      : new THREE.MeshPhysicalMaterial({ color: '#ffffff', map: T.granite, roughness: 0.24, metalness: 0, clearcoat: 0.75, clearcoatRoughness: 0.06, bumpMap: T.granite, bumpScale: .004 }),
    wall: std('#efe5cd', { map: T.plaster, bumpMap: T.plaster, bumpScale: .012, roughness: 0.9 }),
    trim: std('#f6f2e9', { roughness: 0.45, bumpMap: T.paper, bumpScale: .009 }),
    ceiling: std('#f4efe6', { roughness: 0.95, bumpMap: noiseTex('#888', 15, 0.05, 256, [10, 8]), bumpScale: 0.4 }),
    sash: std('#2b2522', { roughness: 0.4, metalness: 0.08 }),
    chrome: std(soft ? '#e6e8ea' : '#d3d5d7', { metalness: 1, roughness: soft ? 0.13 : 0.15, roughnessMap: WEAR }),
    brass: std(soft ? '#c09347' : '#d9b46f', { metalness: 1, roughness: soft ? 0.3 : 0.36, roughnessMap: WEAR }),
    oldBrass: std('#a77b3a', { metalness: 1, roughness: soft ? 0.45 : 0.55, roughnessMap: WEAR }),
    silver: std('#d9dadb', { metalness: 0.9, roughness: soft ? 0.28 : 0.34, roughnessMap: WEAR }),
    alu: std('#cfd1d3', { metalness: 0.85, roughness: soft ? 0.35 : 0.42, roughnessMap: WEAR }),
    white: std('#f3f2ef', { roughness: 0.35 }),
    black: std('#151515', { roughness: 0.4 }),
    leather: std('#ffffff', { map: T.leather, bumpMap: T.leather, bumpScale: 0.085, roughness: 0.62 }),
    paper: std('#ffffff', { map: T.paper, roughness: 0.9 }),
    linen: std('#e6dcc7', { roughness: 0.95, side: THREE.DoubleSide, map: noiseTex('#ffffff', 9, 0.05, 256, [4, 4]) }),
    glass: soft ? new THREE.MeshPhysicalMaterial({ color: '#ffffff', transparent: true, opacity: 0.14, roughness: 0.04, metalness: 0, clearcoat: 1, depthWrite: false }) : thinGlass(),
  };
  const gi = await giLoad;
  if (gi) useVolume(gi);
  const GIMODE = !soft && (!!gi || BAKE);
  // strength of reflections of the room, captured from its middle
  const ENV_K = 1.0;
  // the film: AgX keeps the colour of very bright glass and sunlight instead of bleaching it
  const TONE = 'AGX_TONE_MAPPING', EXPOSURE = 1.0;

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
  const DOOR_U = LU(-.23);
  baseboard(leftW, -DZ / 2, DZ / 2, [[DOOR_U - 0.48, DOOR_U + 0.48]]); baseboard(rightW, -DZ / 2, DZ / 2); baseboard(frontW, -RW, RW); baseboard(backW, -RW, RW);

  // ---------- the three stained-glass windows ----------
  {
    const logo=new Image();logo.src='mark.png';await logo.decode();
    const c=document.createElement('canvas');c.width=c.height=800;
    const a=c.getContext('2d');a.drawImage(logo,290,67,694,693,0,0,800,800);
    const im=a.getImageData(0,0,800,800),pixels=im.data;
    for(let j=0;j<pixels.length;j+=4){pixels[j+3]=pixels[j]>128?255:0;pixels[j]=219;pixels[j+1]=220;pixels[j+2]=244}
    a.putImageData(im,0,0);emblemMask=document.createElement('canvas');emblemMask.width=emblemMask.height=800;
    const ink=emblemMask.getContext('2d');for(let j=0;j<24;j++)ink.drawImage(c,9*Math.cos(j*TAU/24),9*Math.sin(j*TAU/24));
    ink.globalCompositeOperation='source-in';ink.fillStyle='#3b354d';ink.fillRect(0,0,800,800);ink.globalCompositeOperation='source-over';ink.drawImage(c,0,0);
  }
  const glassT = glassTex();
  const glassM = new THREE.MeshBasicMaterial({ map: glassT }); glassM.color.setScalar(1.55);
  const glassM2 = new THREE.MeshBasicMaterial({ map: ctex(424, 1000, (g, w, h) => drawGlass(g, w, h, rng(17), true), { scale: 1.6 }) }); glassM2.color.setScalar(1.55);
  const torahGlass=new THREE.MeshBasicMaterial({map:ctex(424,1000,(g,w,h)=>drawGlass(g,w,h,rng(19),'scroll'),{scale:1.8})});torahGlass.color.setScalar(1.58);
  // Backlit glass is far brighter than anything lit inside the room; the tone curve and the bloom
  // carry that range, as a camera would.
  const GLASS_GAIN = soft ? 1.37 : 1.6;
  for(const m of [glassM,glassM2,torahGlass]){
    m.color.setScalar(GLASS_GAIN);m.toneMapped=!soft;
  }
  // A fine rippled specular layer over the coloured glass. Reflections follow the eye.
  const reflectedLamps={value:1};
  const sunGlow={value:1};
  if(!soft)for(const m of [glassM,glassM2,torahGlass]){
    // Cathedral glass: hammered faces bend the sky behind into soft ripples of brightness, and the
    // glass scatters forward, so panes glow brighter as the eye lines up with the sun beyond them.
    m.customProgramCacheKey=()=>'cathedral-glass-2';
    m.onBeforeCompile=shader=>{
      shader.uniforms.sunGlow=sunGlow;
      shader.vertexShader='varying vec3 paneP;\n'+shader.vertexShader.replace('#include <project_vertex>',
        '#include <project_vertex>\npaneP=(modelMatrix*vec4(transformed,1.)).xyz;');
      shader.fragmentShader='uniform float sunGlow; varying vec3 paneP;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
        vec3 D=normalize(paneP-cameraPosition);
        float align=dot(D,normalize(vec3(.294,.45,-.72)));
        float lum=dot(outgoingLight,vec3(.2126,.7152,.0722));
        float clear=smoothstep(.05,.22,lum);
        vec2 p=paneP.xy;
        float hammer=sin(p.x*71.+2.3*sin(p.y*43.))*sin(p.y*59.+1.9*sin(p.x*31.))+.5*sin((p.x+p.y)*137.+sin(p.y*91.));
        float scatter=.62*exp((align-1.)*6.)+.9*exp((align-1.)*38.);
        outgoingLight*=1.+clear*(.075*hammer+sunGlow*scatter);
        #include <opaque_fragment>`);
    };
  }
  else for(const m of [glassM,glassM2,torahGlass]){
    m.onBeforeCompile=shader=>{
      shader.uniforms.power=reflectedLamps;
      shader.vertexShader='varying vec3 paneP;\n'+shader.vertexShader.replace('#include <project_vertex>',
        '#include <project_vertex>\npaneP=(modelMatrix*vec4(transformed,1.)).xyz;');
      shader.fragmentShader='uniform float power; varying vec3 paneP;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
        vec3 V=normalize(cameraPosition-paneP);
        vec2 p=paneP.xy;
        vec2 und=.0019*sin(p*137.+sin(p.yx*68.))+.0022*cos(p*324.);
        vec3 R=reflect(-V,normalize(vec3(und,1.)));
        vec2 roof=paneP.xz+R.xz*max(0.,3.1-paneP.y)/max(.04,R.y);
        float row=clamp(floor((roof.y+2.225)/1.85),0.,3.);
        float rr=length(vec2(abs(roof.x)-1.15,roof.y+1.3-row*1.85));
        float glint=power*(.73*(1.-smoothstep(.033,.104,rr))+.18*exp(-rr*5.))*step(.04,R.y);
        float edge=pow(1.-abs(V.z),3.);
        float strip=exp(-abs(mod(p.x+R.x*1.7+.36*p.y,1.65)-.84)*21.);
        outgoingLight=outgoingLight*.946+vec3(1.,.933,.8)*glint+vec3(.94,.97,1.)*(.17*strip+.51*edge+.027);
        #include <opaque_fragment>`);
    }
  }
  const glassPanes = [], FWD = .021, SWD = .019;
  const paneFace = soft ? null : thinGlass({ roughness: 0.09, strength: 0.9 });
  for (const w of WINS) {
    const ww = w.x1 - w.x0, wh = w.y1 - w.y0;
    // the deep opening is lined in white, like the window reveals in his office
    for (const sx of [-1, 1]) { const ex = sx < 0 ? w.x0 : w.x1; put(B(0.012, wh, 0.13), M.trim, room, ex - sx * 0.006, w.cy, WZ - 0.065).castShadow = false; }
    put(B(ww, 0.012, 0.13), M.trim, room, w.cx, w.y1 - 0.006, WZ - 0.065).castShadow = false;
    put(RB(ww, 0.03, 0.17, 0.006), M.trim, room, w.cx, w.y0 + 0.015, WZ - 0.055);
    put(RB(ww+.095,.035,.18,.006),M.trim,room,w.cx,w.y0-.012,WZ+.035);
    for(const offset of [0,.026]){
      for(const side of [-1,1])put(RB(.032,wh+.06,.038,.006),M.trim,room,w.cx+side*(ww/2+.009+offset),w.cy,WZ+.012+offset*.36);
      put(RB(ww+.060+offset*2,.032,.04,.006),M.trim,room,w.cx,w.y1+offset,WZ+.012+offset*.36);
    }
    for(const side of [-1,1]){
      put(RB(.011,wh+.06,.012,.004),M.trim,room,w.cx+side*(ww/2+.029),w.cy,WZ+.044);
      put(RB(.009,wh+.056,.018,.004),M.trim,room,w.cx+side*(ww/2-.002),w.cy,WZ+.036);
    }
    put(RB(ww+.046,.032,.089,.008),M.trim,room,w.cx,w.y0-.039,WZ+.033);
    put(RB(ww+.026,.021,.074,.006),M.trim,room,w.cx,w.y0-.06,WZ+.027);
    // the painted frame, and inside it the single opening leaf
    for (const [x, y, bw, bh] of [[w.cx, w.y1 - FWD / 2, ww, FWD], [w.cx, w.y0 + 0.03 + FWD / 2, ww, FWD], [w.x0 + FWD / 2, w.cy, FWD, wh], [w.x1 - FWD / 2, w.cy, FWD, wh]]) put(B(bw, bh, 0.07), M.sash, room, x, y, GZ);
    const ix0 = w.x0 + FWD, ix1 = w.x1 - FWD, iy0 = w.y0 + 0.03 + FWD, iy1 = w.y1 - FWD, iw = ix1 - ix0, ih = iy1 - iy0, icy = (iy0 + iy1) / 2;
    for (const [x, y, bw, bh] of [[w.cx, iy1 - SWD / 2, iw, SWD], [w.cx, iy0 + SWD / 2, iw, SWD], [ix0 + SWD / 2, icy, SWD, ih - 2 * SWD], [ix1 - SWD / 2, icy, SWD, ih - 2 * SWD]]) put(RB(bw, bh, 0.05, 0.004), M.sash, room, x, y, GZ + 0.035);
    // the latch on the leaf's left stile
    const latch = new THREE.Group(); latch.position.set(ix0 + SWD / 2, 1.42, GZ + 0.062); room.add(latch);
    const iron = std('#4a4440', { metalness: 0.7, roughness: 0.38 });
    put(RB(0.03, 0.085, 0.008, 0.002), iron, latch, 0, 0, 0);
    put(RB(0.014, 0.09, 0.014, 0.004), iron, latch, 0.004, -0.02, 0.011).rotation.z = 0.12;
    put(CY(0.007, 0.007, 0.02, 12), iron, latch, 0, 0.03, 0.01).rotation.x = Math.PI / 2;
    for(const y of [-.033,.033]){
      put(CY(.004,.004,.004,14),M.chrome,latch,0,y,.005).rotation.x=Math.PI/2;
    }
    put(RB(.052,.029,.035,.003),iron,latch,-.008,.009,.026);
    for(const y of [1.13,2.62])put(CY(.007,.007,.078,14),iron,room,ix1,y,GZ+.062);
    const gw = iw - 2 * SWD + 0.004, gh = ih - 2 * SWD + 0.004;
    const gl = new THREE.Mesh(new THREE.PlaneGeometry(gw, gh), w === WINS[2] ? glassM2 : w===WINS[1]?torahGlass:glassM); gl.position.set(w.cx, icy, GZ + 0.03); room.add(gl); gl.userData.pid=['emblem','scroll','basket'][WINS.indexOf(w)];
    glassPanes.push({ mesh: gl, x0: w.cx - gw / 2, x1: w.cx + gw / 2, y0: icy - gh / 2, y1: icy + gh / 2, z: GZ + 0.03 });
    // the room-side face of the glass reflects the study, softly, through its hammered texture
    if (!soft) { const face = new THREE.Mesh(new THREE.PlaneGeometry(gw, gh), paneFace); face.position.set(w.cx, icy, GZ + 0.0315); face.userData.noPick = true; room.add(face); noAO.push(face); }
  }

  // ---------- light ----------
  const hemi = new THREE.HemisphereLight('#f4ecdc', '#8d7d6a', 0.42); scene.add(hemi);
  // Afternoon sun through each window. The light carries the colours of the glass onto the desk and the floor.
  const SUN = new THREE.Vector3(-.294,-.45,.72).normalize(); // the way the sunlight travels
  const suns = [];
  if (!soft) {
    // One sun for all three windows: a single shadow map, and the three glass slides drawn into one
    // light map where each window falls in the sun's view.
    const R = new THREE.Matrix4(), v = new THREE.Vector3();
    const c = new THREE.Vector3((glassPanes[0].x0 + glassPanes[2].x1) / 2, (glassPanes[0].y0 + glassPanes[0].y1) / 2, glassPanes[0].z);
    const s = new THREE.SpotLight('#ffe7cc', 5.4, 0, 0.3, 0.02, 0);
    s.position.copy(c).addScaledVector(SUN, -9); s.target.position.copy(c);
    s.castShadow = true;
    const ms = PHONE ? 1536 : 3072; s.shadow.mapSize.set(ms, ms);
    s.shadow.bias = -0.00035; s.shadow.normalBias = .006;
    // the shadow's depth range must reach the far corner of the room (about 17.3 m along the beam):
    // beyond it a spot light is neither shadowed nor tinted by the glass, and would light the front wall
    s.shadow.camera.near = 6.5; s.shadow.camera.far = 18.5;
    R.lookAt(s.position, c, UP).transpose();
    const quads = glassPanes.map(p => [[p.x0, p.y1], [p.x1, p.y1], [p.x0, p.y0], [p.x1, p.y0]].map(([x, y]) => { v.set(x, y, p.z).sub(s.position).applyMatrix4(R); return [v.x / -v.z, v.y / -v.z]; }));
    // The cone must lie inside the shadow map's square view: in the ring between the two a spot light is
    // neither shadowed nor tinted, and would shine through the ceiling onto the front wall. So the map's view
    // is widened to the cone, which in turn just holds every corner of the three windows.
    let r = 0; for (const q of quads) for (const [x, y] of q) r = Math.max(r, Math.hypot(x, y));
    const t = r * 1.04;
    s.angle = Math.atan(t); s.shadow.focus = 1;
    s.map = glassSlides(quads.map(q => q.map(([x, y]) => [(x / t + 1) / 2, (1 - y / t) / 2])), [false, 'scroll', true]);
    scene.add(s, s.target); suns.push(s);
  } else {
    const R = new THREE.Matrix4(), v = new THREE.Vector3();
    for (const p of glassPanes) {
      const c = new THREE.Vector3((p.x0 + p.x1) / 2, (p.y0 + p.y1) / 2, p.z);
      const s = new THREE.SpotLight('#ffe7cc', 5.4, 0, 0.3, 0.02, 0);
      s.position.copy(c).addScaledVector(SUN, -9); s.target.position.copy(c);
      s.castShadow = true;
      const ms = PHONE ? 768 : 1536; s.shadow.mapSize.set(ms, ms);
      s.shadow.bias = -0.0005; s.shadow.normalBias = .007;
      s.shadow.camera.near = 6.5; s.shadow.camera.far = 18.5;
      // fit the cone, and the slide of the glass inside it, to the window as the sun sees it
      R.lookAt(s.position, c, UP).transpose();
      const q = [[p.x0, p.y1], [p.x1, p.y1], [p.x0, p.y0], [p.x1, p.y0]].map(([x, y]) => { v.set(x, y, p.z).sub(s.position).applyMatrix4(R); return [v.x / -v.z, v.y / -v.z]; });
      let r = 0; for (const [x, y] of q) r = Math.max(r, Math.hypot(x, y));
      const t = r * 1.05;
      s.angle = Math.atan(t); s.shadow.focus = 1;
      s.map = glassSlide(q.map(([x, y]) => [(x / t + 1) / 2, (1 - y / t) / 2]),[false,'scroll',true][suns.length]);
      scene.add(s, s.target); suns.push(s);
    }
  }
  // the windows also glow softly into the room
  const winLights = WINS.map(w => {
    const l = new THREE.RectAreaLight('#ffe2c2', 2.4, w.x1 - w.x0 - 0.12, w.y1 - w.y0 - 0.12);
    l.position.set(w.cx, w.cy, WZ - 0.02); l.lookAt(w.cx, w.cy - 0.5, 3); scene.add(l); return l;
  });
  const bounce = new THREE.PointLight('#ffd2a0', 0.7, 4.5, 2); bounce.position.set(0.2, 0.5, 0.35); scene.add(bounce);
  const fill = new THREE.PointLight('#dde5f1', 0.5, 9, 2); fill.position.set(0.3, 2.5, 1.5); scene.add(fill);
  // With baked light, the probes carry the sky and every bounce; these stand-ins would count it twice.
  if (GIMODE) for (const l of [hemi, bounce, fill, ...winLights]) l.visible = false;
  // recessed downlights, for the evening
  const downs = [];
  for (const [x, z] of [[-1.15, -1.3], [1.15, -1.3], [-1.15, 0.55], [1.15, 0.55], [-1.15, 2.4], [1.15, 2.4], [-1.15, 4.25], [1.15, 4.25]]) {
    put(CY(0.075, 0.075, 0.012, 32), M.trim, room, x, RH - 0.006, z).castShadow = false;
    const disc = new THREE.Mesh(new THREE.CircleGeometry(0.055, 32), new THREE.MeshBasicMaterial({ color: '#cfc9be' }));
    disc.rotation.x = Math.PI / 2;
    put(new THREE.TorusGeometry(.06,.0035,8,48),M.chrome,room,x,RH-.012,z).rotation.x=Math.PI/2; disc.position.set(x, RH - 0.0125, z); room.add(disc); noAO.push(disc);
    downs.push({ m: disc.material });
  }
  // Each cone is centred on the matching recessed luminaire.
  for (const x of [-1.15,1.15])for (const z of [-1.3, 0.55, 2.4, 4.25]) {
    const l = new THREE.SpotLight('#ffeacc',0,4.56,.98,.91,2);l.position.set(x,RH-.023,z);l.target.position.set(x,0,z); scene.add(l, l.target);
    l.name="down";downs.push({ l });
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
      if(drawers[id]){
        if(m.userData.pid||m.userData.noClose)return;
        for(let p=m.parent;p && p!==root;p=p.parent)if(p===drawers[id].inner)return;
      }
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
  glassPanes.forEach(p=>addObject(p.mesh.userData.pid,p.mesh,{frame:[.9,1.83],dir:[0,0,1],noProxy:true}));
  function onFocus(id, fn) { animators.push({ id, k: 0, fn }); }

  // ---------- desk ----------
  await step(0.38, 'Setting the desk');
  // Honey-coloured wood with a large black leather top, as in the photograph of him at work.
  // He sits with his back to the windows; everything on it is laid out for him, so the group is turned to face the room.
  const desk = new THREE.Group(); desk.position.set(-.195, 0, -2.13); desk.rotation.y = Math.PI; desk.userData.dirFrame = true; room.add(desk);
  desk.updateMatrixWorld(true);
  // 2.3 m long: the extra length is on his left, the side of the sofa (local -x is world +x)
  const DX = -0.15;
  block(-1.195, 1.105, -1.51, -0.65);
  let writingPad;
  const desktop=put(RB(2.3, 0.045, 0.86, 0.012, 3), M.honey.clone(), desk, DX, DESK - 0.0225, -1.05);
  put(RB(2.26, 0.02, 0.82, 0.006), M.honeyDark, desk, DX, DESK - 0.054, -1.05);
  {
    const inlay = ctex(1212, 400, (g, w, h) => {
      const r = rng(77);
      g.fillStyle = '#282122'; g.fillRect(0, 0, w, h);
      for (let i = 0; i < 9000; i++) { g.fillStyle = `rgba(${r() < .5 ? '255,255,255' : '0,0,0'},${0.02 + r() * 0.03})`; g.fillRect(r() * w, r() * h, 1 + r() * 2, 1 + r() * 2); }
      g.strokeStyle = 'rgba(196,160,92,.7)'; g.lineWidth = 2; g.strokeRect(14, 14, w - 28, h - 28);
      g.strokeStyle = 'rgba(196,160,92,.35)'; g.lineWidth = 1; g.strokeRect(22, 22, w - 44, h - 44);
    }, { scale: 1.5 });
    writingPad=put(RB(1.94, 0.004, 0.64, 0.002), std('#ffffff', { map: inlay, bumpMap: leatherTex('#777', 7), bumpScale: .008, roughness: .43 }), desk, DX, DESK - .0008,-1.06);writingPad.castShadow=false;
  }
  // Raised mouldings around the desk panels.
  for(const [cx,cy,w,h,z] of [[DX,.44,1.11,.43,-1.419],[-1.03,.39,.39,.528,-1.454],[.73,.39,.39,.528,-1.454]]){
    for(const sign of [-1,1]){
      put(RB(w,.016,.014,.006),M.honey,desk,cx,cy+sign*h/2,z);
      put(RB(.016,h,.014,.006),M.honey,desk,cx+sign*w/2,cy,z);
    }
  }
  for(const y of [.705,.718,.732])put(RB(2.289,.006,.852,.002),y===.718?M.oldBrass:M.honey,desk,DX,y,-1.05);
  const DRAWER_NAMES = { 'drawer-l1': 'Personal', 'drawer-r2': 'Letters', 'drawer-l3': 'Files A–L', 'drawer-r1': 'Tanya 5744', 'drawer-l2': 'Post', 'drawer-r3': 'Files M–Z' };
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
      const dg = new THREE.Group(); dg.position.set(px, dy, -0.711); desk.add(dg);
      const fr = new THREE.Group(); dg.add(fr);
      put(RB(0.449, 0.18, 0.022, 0.006), M.honey2, fr, 0, 0, 0);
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
      toggles[id] = direct => toggleDrawer(id,undefined,direct);
    }
  }
  put(RB(1.22, 0.07, 0.022, 0.005), M.honey2, desk, DX, 0.695, -0.711);
  put(B(1.26, 0.52, 0.02), M.honey, desk, DX, 0.44, -1.4);
  put(RB(1.08, 0.4, 0.014, 0.005), M.honey2, desk, DX, 0.44, -1.412);

  // his chair: a high-backed executive chair in black leather
  {
    const ch = new THREE.Group(); ch.position.set(-.195, 0, -2.04); room.add(ch);
    const blk = std('#ffffff', { map: leatherTex('#40383a', 9), bumpMap: leatherTex('#777', 10), bumpScale:.00145, roughness:.39 });
    const base = std('#1b1b1d', { roughness: 0.3, metalness: 0.5 });
    put(RB(0.54, 0.1, 0.5, 0.04, 3), blk, ch, 0, 0.5, 0.02);
    put(RB(0.5, 0.05, 0.46, 0.03, 3), blk, ch, 0, 0.56, 0.03);
    const back = new THREE.Group(); back.position.set(0, 0.55, -0.22); back.rotation.x = -0.12; ch.add(back);
    put(RB(.493,.79,.106,.052,6),blk,back,0,.412,-.013);
    const piping=std('#251e1a',{roughness:.48});
    function welt(parent,w,h,y,z,r){
      const p=new THREE.Shape(),a=w/2,b=h/2;
      p.moveTo(-a+r,b);p.lineTo(a-r,b);p.quadraticCurveTo(a,b,a,b-r);p.lineTo(a,-b+r);
      p.quadraticCurveTo(a,-b,a-r,-b);p.lineTo(-a+r,-b);p.quadraticCurveTo(-a,-b,-a,-b+r);
      p.lineTo(-a,b-r);p.quadraticCurveTo(-a,b,-a+r,b);
      const pts=p.getSpacedPoints(96).slice(0,-1).map(v=>new THREE.Vector3(v.x,v.y,.006*Math.cos(v.x*7)));
      put(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts,true),96,.0022,5,true),piping,parent,0,y,z);
    }
    const hide=blk.clone();hide.vertexColors=true;hide.roughness=.345;
    const panels=[[.178,.249,.043],[.456,.315,.029],[.728,.214,.047]];
    for(const [i,[y,h,d]] of panels.entries()){
      const w=i===2?.492:.506;
      put(RB(w,h,.086,.041,6),blk,back,0,y,.038);
      put(chairPad(w-.014,h-.011,d,i*1.44),hide,back,0,y,.082);
      welt(back,w-.022,h-.018,y,.088,.029);
    }
    // the chrome arm frames run down and in under the seat, where a plate bolts them to it
    for(const sx of [-1,1]){
      const rail=new THREE.CatmullRomCurve3([[.2,.462,-.15],[.272,.487,-.172],[.294,.535,-.17],[.294,.664,-.126],[.294,.695,-.025],[.294,.69,.165],[.294,.65,.193],[.294,.528,.153],[.272,.483,.142],[.2,.462,.13]].map(([x,y,z])=>new THREE.Vector3(x*sx,y,z)));
      put(new THREE.TubeGeometry(rail,48,.015,12),M.chrome,ch);
    }
    for(const z of [-.15,.13])put(RB(.43,.008,.05,.003),M.chrome,ch,0,.447,z);
    for (const sx of [-1, 1]) {
      put(RB(0.07, 0.04, 0.38, 0.015), blk, ch, sx * 0.3, 0.72, 0.04);

    }
    put(CY(0.028, 0.028, 0.3, 20), base, ch, 0, 0.3, 0);
    put(CY(0.05, 0.06, 0.05, 20), base, ch, 0, 0.42, 0);
    for (let i = 0; i < 5; i++) {
      const a = i * TAU / 5 + 0.3, arm = put(RB(0.33, 0.035, 0.05, 0.012), base, ch, Math.cos(a) * 0.15, 0.07, Math.sin(a) * 0.15); arm.rotation.y = -a;
      const wheel=new THREE.Group();wheel.position.set(Math.cos(a)*.301,.026,Math.sin(a)*.301);wheel.rotation.y=-a;ch.add(wheel);
      for(const side of [-1,1]){
        put(CY(.026,.026,.015,20),base,wheel,0,0,.014*side).rotation.x=Math.PI/2;
        put(CY(.011,.011,.002,16),M.chrome,wheel,0,0,.022*side).rotation.x=Math.PI/2;
      }
      put(CY(.008,.009,.03,12),M.chrome,wheel,0,.025,0);
    }
    addObject('chair', ch, { noView: true, pad: 0.02 });
    block(-.535, .145, -2.38, -1.7);
  }

  // ---------- cupboards and drawers that open ----------
  // Every cupboard door and drawer in the room is registered like the desk drawers: a click opens it (and closes
  // any other) and brings the view round to look inside; a second click, or Back, closes it.
  const openParts = [],collections=[];
  function keep(id,parent,build){
    const g=new THREE.Group();parent.add(g);build(g);collections.push([id,g]);return g;
  }
  function openable(id, kind, name, part, apply, look) {
    drawers[id] = { k: 0, open: false, apply, view: look, kind, name };
    toggles[id] = direct => toggleDrawer(id,undefined,direct);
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
    openable(id, o.kind || 'Cupboard', name, pv, k => { pv.rotation.y = -s * k * (id==="bcr-2"?1.615:1.78); }, look);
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
    drawers[id].inner=inner;
    // Only the front and its pull close a drawer.
    for(const child of g.children)if(child!==inner&&child.position.z<-.0001)child.userData.noClose=true;
    return inner;
  }
  // what is kept inside: labelled boxes, stacks of paper, rows of books, hanging files
  function keptBox(parent, x, y, z, w, h, d, color, a, b) {
    put(RB(w+.005,.008,d+.005,.002),std(color),parent,x,y+h-.005,z);
    put(B(w+.001,.0018,d+.001),M.oldBrass,parent,x,y+h-.011,z);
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
  const lamp = new THREE.Group(); lamp.position.set(-.477, DESK, -1.29); lamp.rotation.y = 0; desk.add(lamp);
  put(CY(0.075, 0.085, 0.022, 40), M.oldBrass, lamp, 0, 0.011, 0);
  put(CY(0.009, 0.009, 0.3, 16), M.oldBrass, lamp, 0, 0.17, 0);
  put(new THREE.TorusGeometry(0.05, 0.005, 8, 32, Math.PI), M.oldBrass, lamp, 0, 0.31, 0);
  const shadeMat = std('#0a522e', { roughness: 0.09, metalness: 0.32, side: THREE.DoubleSide, emissive: '#b5ff66', emissiveIntensity: 0.06 });
  const shade = put(CY(0.068, 0.068, 0.27, 40, true, 0, Math.PI), shadeMat, lamp, 0, 0.34, 0); shade.rotation.z = Math.PI / 2;
  const shadeIn = put(CY(0.064, 0.064, 0.265, 40, true, 0, Math.PI), std('#fff6e6', { emissive: '#ffd9a0', emissiveIntensity: 0.6, side: THREE.BackSide }), lamp, 0, 0.34, 0); shadeIn.rotation.z = Math.PI / 2;
  for (const sx of [-1, 1]) { const cap = put(CY(0.07, 0.07, 0.006, 40, false, 0, Math.PI), M.oldBrass, lamp, sx * 0.137, 0.34, 0); cap.rotation.z = Math.PI / 2; }
  const turned=new THREE.LatheGeometry([[0,.021],[.069,.021],[.069,.027],[.045,.03],[.033,.042],[.026,.057],[.018,.062],[.014,.078],[.016,.084],[.011,.096],[.009,.14]].map(v=>new THREE.Vector2(...v)),40);
  put(turned,M.brass,lamp);
  for(const x of [-1,1]){
    put(CY(.003,.003,.27,20),M.brass,lamp,0,.339,x*.067).rotation.z=Math.PI/2;
    put(new THREE.SphereGeometry(.012,16,8),M.brass,lamp,x*.143,.352,.002);
  }
  // the light the shade and the lit desk send up to the wall and ceiling: a cone that opens upward, so nothing of it
  // reaches the floor in front of the desk, which the desk and the shade keep dark (a point light shone through the desk)
  const lampLight = new THREE.SpotLight('#ffc27a', .1, 3.8, 1.52, 0.6, 1.6); lampLight.position.set(0, 0.3, 0); lampLight.target.position.set(0, 1.3, 0); lamp.add(lampLight, lampLight.target);
  const lampSpot = new THREE.SpotLight('#ffc78a', 0, 1.9, 0.95, 0.75, 2);
  lampSpot.castShadow = !soft; lampSpot.shadow.mapSize.set(512, 512); lampSpot.shadow.bias = -0.0008; lampSpot.shadow.normalBias = 0.01;
  lampSpot.shadow.camera.near = 0.04; lampSpot.shadow.camera.far = 2.2;
  lampSpot.position.set(0, 0.3, 0); lampSpot.target.position.set(.118,0,.241); lamp.add(lampSpot, lampSpot.target);
  const bulb = put(new THREE.SphereGeometry(0.017, 20, 14), new THREE.MeshBasicMaterial({ color: '#fff1d6' }), lamp, 0, 0.329, 0); bulb.castShadow = bulb.receiveShadow = false;
  put(CY(.0008,.0008,.103,8),M.oldBrass,lamp,.09,.275,.04);
  const chain=new THREE.InstancedMesh(new THREE.SphereGeometry(.00165,8,5),M.brass,27);
  for(let j=0;j<27;j++)chain.setMatrixAt(j,new THREE.Matrix4().makeTranslation(.09,.226+.00375*j,.04));
  lamp.add(chain);
  for(const h of [.018,.029,.058,.081,.092,.283,.29,.30]){
    const radius=h<.025?.079:h<.035?.061:h<.061?.024:.014;
    put(new THREE.TorusGeometry(radius,.0022,6,40),M.brass,lamp,0,h,0).rotation.x=Math.PI/2;
  }
  put(new THREE.SphereGeometry(0.0045, 12, 8), M.brass, lamp, 0.09, 0.224, 0.04);
  let lampOn = true, lampK = 1;
  addObject('lamp', lamp, { noView: true, pad: 0.02 });
  const bulbM = bulb.material;
  toggles.lamp = () => { lampOn = !lampOn; sfx('click'); };
  function applyLamp(k) {
    lampSpot.intensity=(soft?.39:.49)*k;lampLight.intensity=(soft?.156:.19)*k;
    chain.rotation.z=.095*Math.sin(Math.PI*k);
    renderer.shadowMap.needsUpdate=true;
    applyEvening(eveK);
    shadeIn.material.emissiveIntensity = 0.03 + 1.6 * k; shade.material.emissiveIntensity = 0.024 * k;
    bulbM.color.set('#fff1d6').multiplyScalar(0.25 + 2.4 * k);
  }

  // Gemara, glasses → "about"
  const study = new THREE.Group(); study.position.set(.035, DESK + 0.002, -.887); study.rotation.y = 0; desk.add(study);
  put(RB(0.47, 0.012, 0.31, 0.004), std('#ffffff', { map: leatherTex('#3a2418', 33), roughness: 0.6 }), study, 0, 0.006, 0);
  const pageEdge = std('#ffffff', { map: pageEdgeTex(false), roughness: 0.9 }), tEdgeD = pageEdge;
  for (const side of [0, 1]) {
    const mats = [pageEdge, pageEdge, std('#ffffff', { map: gemaraTex(side, 50 + side), roughness: 0.88 }), pageEdge, pageEdge, pageEdge];
    const pg = put(B(0.218, 0.022, 0.29), mats, study, side ? 0.111 : -0.111, 0.023, 0);
    pg.rotation.z = side ? -0.045 : 0.045;
  }
  // reading glasses, folded, set down on the desk pad beside the Gemara, at its reader's right hand
  // (the pad's surface is 1.2 mm above the desk; the rims rest on it)
  const glasses = new THREE.Group(); glasses.position.set(.382, DESK + 0.0031, -.80); glasses.rotation.y = -0.32; desk.add(glasses);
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
  addObject('glasses',glasses,{noProxy:true,dir:[0,1,.53],size:.18});
  const grab=put(B(.133,.012,.069),proxyMat,glasses,0,.005,0);
  grab.userData.pid='glasses';grab.castShadow=grab.receiveShadow=false;

  // His Story is assembled here and placed on the reading table below.
  const a1=new THREE.Group();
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
  onFocus('albums', k => { a1.position.x=-.107*(1-Math.min(1,k/.36)); cvP.rotation.z = -Math.PI * (1 - Math.min(1, k / 0.55)); leafPivot.rotation.z = Math.max(0, (k - 0.5) / 0.5) * Math.PI * 0.985; });

  // desk photo frame — Mrs. Yael Alpern
  const frame = new THREE.Group(); frame.position.set(.794,DESK,-1.14);frame.rotation.y=-.21; desk.add(frame);
  const fBody = new THREE.Group(); fBody.position.y = 0.0; frame.add(fBody);
  const fTilt = new THREE.Group(); fTilt.rotation.x = -0.12; fBody.add(fTilt);
  put(RB(0.2, 0.26, 0.016, 0.005), M.silver, fTilt, 0, 0.13, 0);
  put(B(0.164, 0.224, 0.002), std('#f1ece0', { roughness: 0.9 }), fTilt, 0, 0.13, 0.008);
  const yaelPhoto = put(new THREE.PlaneGeometry(0.13, 0.17), std('#ffffff', { map: printTex('woman', 74), roughness: 0.35 }), fTilt, 0, 0.135, 0.0095);
  const strut = put(B(0.03, 0.2, 0.004), M.black, fTilt, 0, 0.1, -0.05); strut.rotation.x = 0.45;
  addObject('yael', frame, { dir: [0.3, 0.22, 0.95] });
  onFocus('yael', k => { fBody.rotation.y = -k * 0.3; });

  // The diameter of the rolled rim matches the pencil cup, 72 mm.
  const push = new THREE.Group(); push.position.set(.49,DESK,-1.36); desk.add(push);
  async function printed(path){
    const t=await new THREE.TextureLoader().loadAsync(path);
    t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=ANISO;return t;
  }
  const [wrap,bcCover,blessingCover,principioTitle]=await Promise.all(['pushka.jpg','read/1-01.webp','read/0-001.webp','read/3-001.webp'].map(printed));
  const nickel=std('#dddddc',{metalness:.79,roughness:.28});
  put(CY(.035,.035,.094,64,true,0),std('#fff',{map:wrap,roughness:.46}),push,0,.05,0);
  put(CY(.036,.036,.004,64),nickel,push,0,.002,0);
  const lid=new THREE.Shape();lid.absarc(0,0,.036,0,TAU,false);
  const slit=new THREE.Path();slit.moveTo(-.016,-.002);slit.lineTo(-.016,.002);slit.lineTo(.016,.002);slit.lineTo(.016,-.002);slit.closePath();lid.holes.push(slit);
  put(new THREE.ExtrudeGeometry(lid,{depth:.002,bevelEnabled:true,bevelSize:.00035,bevelThickness:.00035,bevelSegments:2,curveSegments:36}),nickel,push,0,.097,0).rotation.x=-Math.PI/2;
  put(CY(.034,.034,.002,48),M.black,push,0,.092,0);
  for(const y of [.004,.099])put(new THREE.TorusGeometry(.0354,.0009,7,64),nickel,push,0,y,0).rotation.x=Math.PI/2;
  const coin = put(CY(0.011, 0.011, 0.0022, 28), std('#c9a24a', { metalness: 1, roughness: 0.3 }), push, 0, 0.22, 0); coin.rotation.x = Math.PI / 2; coin.visible = false; coin.castShadow = false;
  addObject('pushka',push,{dir:[.3,.4,-1],size:.23,pad:.016});views.pushka.local.set(0,.087,0);
  let coinT = -1, coins = 0;
  let give=false;
  toggles.pushka=(direct=false)=>{
    if(give||coinT>=0)return;
    if(direct){coinT=0;coin.visible=true;ptrDirty=true;return}
    if(mode.id!=='pushka'||manual){pushHistory();closeDrawers();manual=false;mode={kind:'obj',id:'pushka',side:'none',frac:0};focusedId='pushka';apply(false);notify()}
    give=true;
  };
  {
    const cup = new THREE.Group(); cup.position.set(.62,DESK,-1.255); desk.add(cup);
    const cupM = std('#141414', { roughness: 0.35, side: THREE.DoubleSide });
    put(CY(0.036, 0.033, 0.1, 32, true), cupM, cup, 0, 0.05, 0);
    put(CY(0.033, 0.033, 0.004, 32), cupM, cup, 0, 0.002, 0);
    [['#121212', 0.01, 0.006, 0.12], ['#1d2f5a', -0.012, 0.004, -0.1], ['#c99a2e', 0.002, -0.012, 0.06]].forEach(([c, x, z, r]) => { const p = put(CY(0.0045, 0.0045, 0.15, 12), std(c, { roughness: 0.3 }), cup, x, 0.08, z); p.rotation.set(r, 0, -r * 0.6); });
  }
  // Bent acrylic with polished edges and a recessed label pocket.
  {
    const clear=new THREE.MeshPhysicalMaterial({color:'#e4f7fa',roughness:.085,clearcoat:1,ior:1.49,transparent:true,opacity:.165,depthWrite:false});
    const crystal=new THREE.MeshPhysicalMaterial({color:'#cdf0fa',roughness:.13,metalness:.18,clearcoat:1,transparent:true,opacity:.62,depthWrite:false});
    function basket(x, z, label, seed, n) {
      const bk = new THREE.Group(); bk.position.set(x, DESK, z); desk.add(bk);
      const W = 0.27, D = 0.34, H = 0.06, HF = 0.035;
      const pane=(w,h,d,x,y,z,edge=false)=>{
        const slab=put(RB(w,h,d,.0012),edge?crystal:clear,bk,x,y,z);
        slab.castShadow=slab.receiveShadow=false;
      };
      pane(W,.004,D,0,.004,0);
      pane(W,H,.004,0,H/2+.006,-D/2);
      pane(W,HF,.004,0,HF/2+.006,D/2);
      for(const side of [-1,1]){
        pane(.004,H,D,side*W/2,.006+H/2,0);
        pane(.0045,.002,D,side*W/2,H+.006,0,true);
        pane(.0045,.002,D,side*W/2,.003,0,true);
        pane(W,.002,.004,0,.006+(side>0?HF:H),side*D/2,true);
        for(const end of [-1,1]){
          pane(.004,.061,.004,side*W/2,.036,end*D/2,true);
          pane(.014,.003,.014,side*.116,.0015,end*.146,true);
        }
      }
      pane(.082,.032,.004,0,.023,D/2+.003,true);
      // the label clipped to the front
      const lb = put(new THREE.PlaneGeometry(0.075, 0.028), std('#ffffff', { map: labelTex(label[0], label[1]), roughness: 0.8 }), bk, 0, HF * 0.55 + 0.004, D / 2 + 0.0053); lb.castShadow = false;
      // squared papers inside
      for (let i = 0; i < n; i++) put(B(0.21, 0.0012, 0.297), [M.paper, M.paper, std('#ffffff', { map: letterTex(seed + i, { typed: true, lines: 14 }), roughness: 0.9 }), M.paper, M.paper, M.paper], bk, 0, 0.007 + i * 0.0013, 0.0);
      addObject(label[0].toLowerCase(),bk,{dir:[-.68,1,.4],size:.46});return bk;
    }
    basket(.235,-1.26, ['Today', 'hoje'], 310, 4);
    basket(-.105,-1.26, ['Other', 'outros'], 320, 7);
  }

  // iMac with a live screen
  const imac = new THREE.Group(); imac.position.set(-.945, DESK, -1.30); imac.rotation.y = .13; desk.add(imac);
  put(RB(0.56, 0.37, 0.012, 0.012, 4), M.alu, imac, 0, 0.255, 0);
  put(B(0.544, 0.305, 0.001), M.white, imac, 0, 0.278, 0.0062);
  const scr = document.createElement('canvas'); scr.width = 1024; scr.height = 576;
  const scrTex = new THREE.CanvasTexture(scr); scrTex.colorSpace = THREE.SRGBColorSpace; scrTex.anisotropy = ANISO;
  const scrMat = new THREE.MeshBasicMaterial({ map: scrTex }); scrMat.color.setScalar(1.35);
  const scrMesh = put(new THREE.PlaneGeometry(0.522, 0.294), scrMat, imac, 0, 0.278, 0.0068); scrMesh.castShadow = false;
  // the screen's own light on the desk and keyboard: unseen by day, the brightest thing near it at night
  const scrLight = soft ? null : new THREE.RectAreaLight('#dfe6ff', 0.55, 0.5, 0.28);
  if (scrLight) { scrLight.position.set(0, 0.278, 0.012); scrLight.rotation.y = Math.PI; imac.add(scrLight); }
  // Brushed aluminium housing, cable aperture, hinge and a recessed maker's mark.
  const finishAl=std('#dddfe3',{roughness:.365,metalness:.53});
  put(RB(.552,.36,.013,.006),finishAl,imac,0,.255,-.006);
  const support=new THREE.Shape();
  support.moveTo(-.068,0);support.lineTo(.068,0);support.lineTo(.047,.218);support.lineTo(-.047,.218);support.closePath();
  const aperture=new THREE.Path();aperture.absarc(0,.128,.017,0,TAU,false);support.holes.push(aperture);
  const stand=put(new THREE.ExtrudeGeometry(support,{depth:.006,bevelSize:.0015,bevelThickness:.0015,bevelSegments:3,curveSegments:24}),finishAl,imac,0,.007,-.084);
  stand.rotation.x=.286;
  put(CY(.016,.016,.104,36),M.alu,imac,0,.212,-.022).rotation.z=Math.PI/2;
  put(RB(.15,.008,.137,.004),finishAl,imac,0,.004,-.029);
  const logoInk=std('#242327',{metalness:.32,roughness:.33});
  const crest=new THREE.Shape();
  crest.moveTo(0,.016);
  crest.bezierCurveTo(.010,.024,.018,.019,.024,.012);
  crest.bezierCurveTo(.011,.005,.016,-.008,.024,-.011);
  crest.bezierCurveTo(.013,-.035,.009,-.022,0,-.022);
  crest.bezierCurveTo(-.009,-.022,-.012,-.036,-.023,-.011);
  crest.bezierCurveTo(-.034,.014,-.018,.026,0,.016);
  const badge=put(new THREE.ShapeGeometry(crest,22),logoInk,imac,0,.295,-.0128);badge.rotation.y=Math.PI;
  const leaf=put(new THREE.SphereGeometry(.004,16,8),logoInk,imac,-.004,.028+.295,-.0129);
  leaf.scale.set(1,2.3,.16);leaf.rotation.z=.69;
  for(let j=-15;j<=15;j++)put(B(.0022,.005,.001),logoInk,imac,j*.008,.094,-.0128);
  const kb = put(RB(0.28, 0.008, 0.11, 0.004), [M.alu, M.alu, std('#ffffff', { map: keyboardTex(), roughness: 0.4 }), M.alu, M.alu, M.alu], desk, -.93, DESK + 0.004, -.91); kb.rotation.y = .13;
  const mouse = put(new THREE.SphereGeometry(0.03, 32, 20), M.white, desk, -.685, DESK + 0.002, -.94); mouse.scale.set(0.62, 0.22, 1.05);
  addObject('videos', imac, { dir:[.23,.12,1],frame:[.63,.44],size:.62 });
  addObject('videos', kb, { noView: true });

  // archive tray with clippings and the City Hall scroll
  const tray = new THREE.Group();
  put(RB(0.3, 0.01, 0.25, 0.003), M.walnut, tray, 0, 0.005, 0);
  for (const [x, z, w, d] of [[-0.145, 0, 0.01, 0.25], [0.145, 0, 0.01, 0.25], [0, -0.12, 0.3, 0.01]]) put(RB(w, 0.06, d, 0.003), M.walnut, tray, x, 0.03, z);
  put(RB(0.3, 0.025, 0.01, 0.003), M.walnut, tray, 0, 0.0125, 0.12);
  const clips = new THREE.Group(); tray.add(clips);
  for (let i = 0; i < 5; i++) { const s = put(B(0.21, 0.002, 0.27), [M.paper, M.paper, std('#ffffff', { map: newsTex(i), roughness: 0.9 }), M.paper, M.paper, M.paper], clips, 0, 0.012 + i * 0.003, 0.012); }
  const topClip = clips.children[4];
  const scroll = put(CY(0.022, 0.022, 0.275, 24), std('#efe6cf', { map: T.paper, roughness: 0.85 }), tray, 0, 0.05, -0.085); scroll.rotation.set(0, 0, Math.PI / 2);
  put(CY(0.0232, 0.0232, 0.018, 24), std('#9e1f2b', { roughness: 0.6 }), tray, 0, 0.05, -0.085).rotation.set(0, 0, Math.PI / 2);

  onFocus('archive', k => { topClip.position.z=.012+k*.054;topClip.position.y=.024+k*.031;topClip.rotation.x=.09*k; });

  // ---------- what is kept in the drawers ----------
  let biteBar;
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
    onFocus('barmitzvah',k=>{g.position.y=DF+.028*k;g.rotation.x=.18*k});
    const mag = new THREE.Group(); mag.position.set(0.125, DF + 0.004, -0.12); mag.rotation.y = 0.0; drawers['drawer-l1'].inner.add(mag);
    put(new THREE.TorusGeometry(0.034, 0.0035, 10, 48), M.brass, mag, 0, 0, 0).rotation.x = Math.PI / 2;
    const lens = flat(new THREE.CircleGeometry(0.032, 40), M.glass, mag, 0, 0, 0); noAO.push(lens);
    put(CY(0.006, 0.0075, 0.09, 16), std('#2b1a12', { roughness: 0.4 }), mag, 0, 0, 0.083).rotation.x = Math.PI / 2;
  }
  {
    // Personal, too: a Portuguese dictionary (a reconstruction). When the Alperns came to Brazil he spoke no
    // Portuguese, so he bought the daily papers and read them with a dictionary beside him; strips of newsprint
    // still keep his places. Picked up, it falls open at the B's: banana is ringed in pencil, and água is written
    // at the foot of the facing page. For his first weeks they were the only two words he knew.
    const W=.098,H=.142,T=.03,BT=.0024,ph=T/2-BT;
    const DICT=[
      [['avenida','s.f.','avenue'],['avental','s.m.','apron'],['aventura','s.f.','adventure'],['avião','s.m.','aeroplane'],['avisar','v.','to warn; to let know'],['aviso','s.m.','notice, warning'],['avó','s.f.','grandmother'],['avô','s.m.','grandfather'],['azar','s.m.','bad luck'],['azedo','adj.','sour'],['azeite','s.m.','olive oil'],['azeitona','s.f.','olive'],['azul','adj.','blue'],['azulejo','s.m.','glazed tile']],
      [['babá','s.f.','nanny'],['bacia','s.f.','basin, bowl'],['bagagem','s.f.','luggage'],['bairro','s.m.','district'],['baixo','adj.','low; short'],['bala','s.f.','bullet; sweet'],['balança','s.f.','scales'],['balcão','s.m.','counter'],['balde','s.m.','bucket'],['banana','s.f.','banana'],['banco','s.m.','bank; bench'],['bandeira','s.f.','flag'],['banho','s.m.','bath']]
    ];
    const pageT=side=>ctex(300,434,(g,w,h)=>{
      const r=rng(70+side);
      agedPaper(g,w,h,r,'#efe7d2');
      const gx=side?0:w,gr=g.createLinearGradient(gx,0,side?40:w-40,0);
      gr.addColorStop(0,'rgba(92,70,40,.24)');gr.addColorStop(1,'rgba(92,70,40,0)');g.fillStyle=gr;g.fillRect(0,0,w,h);
      const ink='#2a2520',L=side?24:16,R=w-(side?16:24),list=DICT[side];
      g.fillStyle=ink;g.font=`600 12px ${SERIF}`;
      g.textAlign='left';g.fillText(list[0][0].toUpperCase(),L,24);
      g.textAlign='right';g.fillText(list.at(-1)[0].toUpperCase(),R,24);
      g.textAlign='center';g.fillText(String(61+side),w/2,24);g.fillRect(L,31,R-L,1);
      if(side){g.font=`700 38px ${SERIF}`;g.fillText('B',w/2,80)}
      g.textAlign='left';
      let y=side?102:58;
      for(const [word,gram,en] of list){
        g.font=`700 16px ${SERIF}`;g.fillStyle=ink;g.fillText(word,L,y);
        const ww=g.measureText(word).width;
        g.font=`italic 12px ${SERIF}`;g.fillStyle='#5d5446';g.fillText(gram,L+ww+6,y);
        const gw=g.measureText(gram).width;
        g.font=`400 14px ${SERIF}`;g.fillStyle=ink;g.fillText(en,L+ww+gw+12,y);
        if(word==='banana'){
          g.strokeStyle='rgba(62,63,72,.8)';g.lineCap='round';
          for(const [dx,dy,lw] of [[0,0,2.1],[1.6,.9,1.1]]){
            g.lineWidth=lw;g.beginPath();g.ellipse(L+ww/2+dx-1,y-6+dy,ww/2+11,13.5,-.05,.35,TAU+.62);g.stroke();
          }
        }
        y+=25;
      }
      if(!side){
        g.save();g.translate(L+10,h-24);g.rotate(-.05);g.font=`500 27px ${HAND}`;g.fillStyle='rgba(66,66,76,.84)';
        g.fillText('água = water',0,0);g.lineWidth=1.3;g.strokeStyle='rgba(66,66,76,.6)';
        g.beginPath();g.moveTo(-2,7);g.quadraticCurveTo(60,11,132,5);g.stroke();g.restore();
      }
    },{scale:2});
    const coverT=ctex(280,406,(g,w,h)=>{
      const r=rng(64);
      g.fillStyle='#23364c';g.fillRect(0,0,w,h);
      for(let i=0;i<6000;i++){g.fillStyle=r()<.5?`rgba(255,255,255,${r()*.045})`:`rgba(0,0,0,${r()*.07})`;g.fillRect(r()*w,r()*h,1.6,1.6)}
      const wr=g.createRadialGradient(w*.92,h*.95,0,w*.92,h*.95,120);
      wr.addColorStop(0,'rgba(205,190,160,.32)');wr.addColorStop(1,'rgba(205,190,160,0)');g.fillStyle=wr;g.fillRect(0,0,w,h);
      g.fillStyle='#d6bb78';g.textAlign='center';
      g.fillRect(30,80,w-60,2);g.fillRect(30,198,w-60,2);
      g.font=`600 31px ${SERIF}`;g.fillText('DICIONÁRIO',w/2,128);
      g.font=`400 18px ${SERIF}`;g.fillText('Português · Inglês',w/2,160);g.fillText('Inglês · Português',w/2,184);
    },{scale:2});
    const board=std('#22344a',{roughness:.7}),cloth=std('#ffffff',{map:coverT,roughness:.66});
    const leftM=std('#ffffff',{map:pageT(0),roughness:.9}),rightM=std('#ffffff',{map:pageT(1),roughness:.9});
    // the left page is the underside of the block that turns over: its print is turned with it
    leftM.map.center.set(.5,.5);leftM.map.rotation=Math.PI;
    const dict=new THREE.Group();dict.position.set(.118,DF+.0004,-.232);dict.rotation.y=-.035;
    const lift=new THREE.Group();dict.add(lift);
    // the back cover and the right-hand pages stay put
    put(RB(W+.004,BT,H+.006,.0009),board,lift,.002,BT/2,0);
    put(B(W-.002,ph,H-.002),[pageEdge,pageEdge,rightM,pageEdge,pageEdge,pageEdge],lift,0,BT+ph/2,0);
    // the front cover and the left-hand pages turn on the spine, and the round spine turns half as far
    const hinge=new THREE.Group();hinge.position.set(-W/2,T/2,0);lift.add(hinge);
    put(B(W-.002,ph,H-.002),[pageEdge,pageEdge,pageEdge,leftM,pageEdge,pageEdge],hinge,W/2,ph/2,0);
    put(RB(W+.004,BT,H+.006,.0009),[board,board,cloth,board,board,board],hinge,W/2+.002,ph+BT/2,0);
    const sp=new THREE.Group();sp.position.copy(hinge.position);lift.add(sp);
    put(CY(T/2,T/2,H+.006,20,false,Math.PI,Math.PI),board,sp).rotation.x=Math.PI/2;
    // newsprint bookmarks
    for(const [x,len,seed] of [[-.014,.027,5],[.021,.02,6]]){
      const nt=newsTex(seed);nt.repeat.set(.16,.11);nt.offset.set(.38+seed*.04,.42);
      put(B(.014,.0006,len),std('#ffffff',{map:nt,roughness:.85}),lift,x,T/2+.0004,-H/2-len/2+.006).rotation.y=seed===5?.05:-.07;
    }
    inDrawer('drawer-l1','dictionary',dict,{size:.3});
    onFocus('dictionary',k=>{
      lift.position.set(-.012*k,.05*k,.006*k);lift.rotation.x=.33*k;
      hinge.rotation.z=Math.PI*.94*Math.min(1,Math.max(0,(k-.12)/.88));sp.rotation.z=hinge.rotation.z/2;
    });
  }
  {
    // Letters: two letters from Rebbetzin Chana, tied with a ribbon
    const g = new THREE.Group(); g.position.set(-0.08, DF, -0.13);
    flat(new THREE.PlaneGeometry(0.17, 0.105), std('#ffffff', { map: oldEnvelopeTex(31), roughness: 0.88 }), g, 0, 0.001, 0.006);
    flat(new THREE.PlaneGeometry(0.17, 0.105), std('#ffffff', { map: oldEnvelopeTex(32), roughness: 0.88 }), g, 0.004, 0.0024, -0.004);
    const rib = std('#7d93b2', { roughness: 0.55 });
    put(B(0.176, 0.0016, 0.011), rib, g, 0.004, 0.0036, -0.004); put(B(0.011, 0.0016, 0.11), rib, g, 0.03, 0.0038, -0.004);
    for (const sx of [-1, 1]) { const bw = put(new THREE.TorusGeometry(0.009, 0.0025, 8, 20), rib, g, 0.03 + sx * 0.009, 0.0048, -0.004); bw.rotation.x = Math.PI / 2; bw.scale.set(1, 0.55, 1); }
    inDrawer('drawer-r2', 'chana', g);
    // and a bar of milk chocolate, in the Elite milk-chocolate wrapper
    const choc = new THREE.Group(); choc.position.set(0.105, DF + 0.0065, -0.2); choc.rotation.y = Math.PI / 2 + 0.06; drawers['drawer-r2'].inner.add(choc);
    const elite=await printed('elite.png');
    const wrapT=ctex(324,676,(ctx,w,h)=>{
      ctx.translate(w,0);ctx.rotate(Math.PI/2);ctx.drawImage(elite.image,31,122,335,160,0,0,h,w);
    });
    elite.dispose();
    const wrapM=std('#ffffff',{map:wrapT,roughness:.29}),red=std('#c01926',{roughness:.36});
    put(RB(.076,.012,.157,.003),[red,red,wrapM,red,red,red],choc);
    for(const end of [-1,1])put(RB(.074,.002,.004,.0006),red,choc,0,0,.079*end);
    const foil=choc.children.slice(),pieces=[];
    const paper=new THREE.Group();choc.add(paper);
    const silver=std('#c9c8c2',{metalness:.71,roughness:.31});
    put(RB(.079,.0015,.167,.0006),red,paper,0,-.006,0);
    put(RB(.077,.001,.162,.00045),silver,paper,0,-.0055,0);
    for(const sign of [-1,1])for(let j=0;j<10;j++){
      const x=put(RB(.006,.002,.016,.0006),silver,paper,sign*.038,-.004,(j-4.5)*.016);
      x.rotation.z=sign*(.51+.4*Math.sin(j*6.7));
    }
    paper.visible=false;
    const cocoa=std('#723c28',{roughness:.38}),base=std('#512819',{roughness:.4});
    for(let i=0;i<6;i++)for(let j=0;j<3;j++){
      const pc=new THREE.Group();choc.add(pc);
      pc.position.set((j-1)*.0246,0,(i-2.5)*.0254);
      put(RB(.0245,.004,.0253,.001),base,pc,0,-.0024,0);
      put(RB(.0228,.009,.0233,.0025,3),cocoa,pc,0,.0016,0);
      put(RB(.015,.001,.016,.00045),base,pc,0,.0063,0);
      put(RB(.0136,.001,.0146,.00045),cocoa,pc,0,.0066,0);
      pc.visible=false;pieces.push(pc);
    }
    let eaten=-1;
    biteBar=()=>{
      if(eaten===18){eaten=-1;sfx('unwrap')}
      else {eaten++;sfx(eaten?'bite':'unwrap')}
      foil.forEach(m=>m.visible=eaten<0);paper.visible=eaten>=0;
      pieces.forEach((m,i)=>m.visible=eaten>=0&&i>=eaten);
      labels.elite=eaten<0?'Unwrap Elite chocolate':eaten===18?'Another bar':'Bite one square · '+(18-eaten)+' left';
      opt.onSweet?.(labels.elite);
      pulse(choc,'chocolate');ptrDirty=true;renderer.shadowMap.needsUpdate=true;
    };
    toggles.elite=()=>{if(!drawers['drawer-r2'].open){toggleDrawer('drawer-r2',true);return}biteBar();cachePickMeshes();repaint=true;};
    labels.elite='Unwrap Elite chocolate';
    inDrawer('drawer-r2','elite',choc,{size:.21});
    const ab = put(RB(0.09, 0.016, 0.12, 0.003), [M.paper, std('#2b3a5a', { roughness: 0.5 }), std('#ffffff', { map: bookCoverTex('#2b3a5a', 'Endereços', '#d9c08a', 9), roughness: 0.5 }), M.paper, M.paper, M.paper], drawers['drawer-r2'].inner, 0.12, DF + 0.008, -0.075);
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
    inDrawer('drawer-l2', 'stamps', g);
  }
  {
  // Post: the airmail letters, ready for the airport. Personal: his pen tray, at the back of the drawer
  const letter = new THREE.Group(); letter.position.set(0.075, DF + 0.0035, -0.14);
  const envLift = new THREE.Group(); letter.add(envLift);
  const env = put(new THREE.PlaneGeometry(0.22, 0.11), std('#ffffff', { map: envelopeTex(), roughness: 0.85, side: THREE.DoubleSide }), envLift, 0, 0.001, 0); env.rotation.x = -Math.PI / 2;
  // a second, older letter squared beneath it
  const env2 = put(new THREE.PlaneGeometry(0.22, 0.11), std('#ffffff', { map: envelopeTex(1), roughness: 0.85, side: THREE.DoubleSide }), letter, 0, -0.002, 0); env2.rotation.x = -Math.PI / 2;
  inDrawer('drawer-l2', 'letters', letter, { size: 0.3 });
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
  const contactMap=ctex(256,256,g=>{
    g.shadowColor='rgba(34,15,6,.74)';g.shadowBlur=10;
    g.fillStyle='#2a180f';g.fillRect(19,19,218,218);
  });
  const contactMat=new THREE.MeshBasicMaterial({transparent:true,opacity:.56,depthWrite:false,map:contactMap});
  function frameShadow(parent,x,y,w,h){
    const m=new THREE.Mesh(new THREE.PlaneGeometry(w*1.16,h*1.16),contactMat);
    m.position.set(x+.007,y-.012,.001);m.userData.noPick=true;parent.add(m);noAO.push(m);
  }
  function hangFrame(x, w, h, o = {}) {
    const g = new THREE.Group(); g.position.set(x, (o.top ?? TOPLINE) - h / 2, 0.002); o.parent.add(g);frameShadow(o.parent,x,g.position.y,w,h);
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
    put(CY(.005,.005,len*.89,20),new THREE.MeshBasicMaterial({color:0xffedc1,toneMapped:false}),pl,0,-.013,.055).rotation.z=Math.PI/2;
    s.name="galleryLight";s.intensity=.31;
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
    const g = new THREE.Group(); g.position.set(u, cy, 0.002); parent.add(g);frameShadow(parent,u,cy,fw,fh);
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
  const BUSH_U = LU(-2.75);
  floatFrame(leftW, BUSH_U, 1.97, 0.31, 0.28, 0.264, 0.22, 'office/bush-signed.jpg', 'bush-signed');
  floatFrame(leftW, BUSH_U, 1.61, 0.30, 0.26, 0.264, 0.213, 'office/oval-office.jpg', 'oval-office');
  floatFrame(leftW, BUSH_U + 0.005, 1.265, 0.36, 0.29, 0.303, 0.219, 'office/card-40-anos.jpg', 'card-40');

  // the fluted white pilaster between the letters and the window, repeated at the far window corner
  // and between the door and his portrait
  function pilaster(wall, u) {
    const pil = new THREE.Group(); pil.position.set(u, 0, 0); wall.add(pil);
    const shaftH = RH - .5;
    // A roundel set in the capital below the ceiling cornice.
    put(RB(.17,.167,.092,.004),M.trim,pil,0,RH-.0835,.046);
    put(RB(.207,.024,.103,.004),M.trim,pil,0,RH-.012,.0515);
    for(const rad of [.042,.049])put(new THREE.TorusGeometry(rad,.0035,7,42),M.trim,pil,0,RH-.093,.0935);
    put(CY(.038,.038,.004,36),M.trim,pil,0,RH-.093,.093).rotation.x=Math.PI/2;
    put(RB(0.2, 0.22, 0.072, 0.006), M.trim, pil, 0, 0.11, 0.036);
    put(RB(0.18, 0.03, 0.062, 0.006), M.trim, pil, 0, 0.235, 0.031);
    put(RB(0.16, shaftH, 0.05, 0.004), M.trim, pil, 0, 0.25 + shaftH / 2, 0.025);
    const fluteT = ctex(32, 8, (g, w, h) => { const gr = g.createLinearGradient(0, 0, w, 0); gr.addColorStop(0, '#9c968c'); gr.addColorStop(0.45, '#d9d3c8'); gr.addColorStop(1, '#fbf8f2'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
    const fluteM = std('#ffffff', { map: fluteT, roughness: 0.5 });
    for (const fx of [-0.05, -0.017, 0.017, 0.05]) put(new THREE.PlaneGeometry(0.018, shaftH - 0.16), fluteM, pil, fx, 0.25 + shaftH / 2, 0.0505).castShadow = false;
    put(RB(0.19, 0.05, 0.065, 0.006), M.trim, pil, 0, 0.25 + shaftH + 0.025, 0.032);
    put(RB(0.22, 0.035, 0.112, 0.006), M.trim, pil, 0, 0.25 + shaftH + 0.067, 0.056);
  }
  pilaster(leftW, LU(-2.34)); pilaster(rightW, RU(-2.88)); pilaster(leftW, LU(0.41));

  // the console under the letters, in honey-coloured wood like the desk
  let togetherPhoto = null,consoleUnit,calendarDrawer;
  const stored={bulletins:'bcr-1',prayers:'bcr-2',postcards:'con-d1',anniversary:'con-d3',distribution:'con-c2',candles:'con-c3',press:'con-c1',honours:'con-c1',reserve:'crd-1',shabbat:'crd-2',copies:'crd-3',archive:'con-c1',luach:'con-d2',blessings:'con-c3'};
  {
    const con = new THREE.Group(); con.position.set(LU(-1.94), 0, 0); leftW.add(con);consoleUnit=con;
    const CL = 2.02, CDp = 0.42, CHt = 0.78;
    put(RB(CL, 0.035, CDp + 0.012, 0.008), M.honey, con, 0, CHt - 0.0175, CDp / 2 + 0.006);
    // a hollow body in three bays, each with a drawer above and a cupboard below, all of which open
    carcass(con, M.honey, -CL / 2 + 0.01, CL / 2 - 0.01, 0.08, CHt - 0.035, 0.004, CDp - 0.005, { dividers: [-CL / 6, CL / 6], shelves: [0.33], rails: [0.6] });
    put(RB(CL - 0.08, 0.08, CDp - 0.07, 0.004), std('#3a281a', { roughness: 0.6 }), con, 0, 0.04, CDp / 2 - 0.03);
    const pullH = (g, t) => {
      put(CY(0.005, 0.005, 0.13, 12), M.chrome, g, 0, 0, t + 0.024).rotation.z = Math.PI / 2;
      for (const ex of [-0.05, 0.05]) put(CY(0.004, 0.004, 0.02, 8), M.chrome, g, ex, 0, t + 0.014).rotation.x = Math.PI / 2;
    };
    const pullV = (leaf, x, t) => put(CY(0.005, 0.005, 0.1, 12), M.chrome, leaf, x, 0.125, t + 0.014);
    const DRW = [['Airmail'], ['Pocket luach'], ['Anniversary card']];
    const CUP = [['Press and honours', 'Chabad News'], ['Tanyas', 'to give away'], ['Mashke and kiddush cup', '']];
    for (let i = 0; i < 3; i++) {
      const bx = -CL / 2 + CL / 6 + i * CL / 3, bw = CL / 3 - 0.014;
      const dIn = drawerBox(con, `con-d${i + 1}`, `Console, ${DRW[i][0].toLowerCase()}`, bx - bw / 2, bx + bw / 2, CHt - 0.175, CHt - 0.045, CDp + 0.01, 0.34, M.honey2, M.honey, 0.316,
        lookInto(con, [bx, .644, .566], .318, .697), { handle: pullH, kind: 'Drawer' });
      const leaf = cupDoor(con, `con-c${i + 1}`, `Console, ${CUP[i][0].toLowerCase()}`, bx - bw / 2, bx + bw / 2, 0.095, 0.595, CDp + 0.01, M.honey2, i === 2 ? 'r' : 'l',
        lookInto(con, [bx, .345, .298], .875, .125), { handle: pullV, panel: 0.08, panelMat: M.honey, kind: 'Cupboard' });
      if(i===1)calendarDrawer=dIn;
      // in the drawers
      if(!i)keep('postcards',dIn,g=>{
        for(let j=0;j<6;j++)flat(new THREE.PlaneGeometry(.208,.127),std('#ffffff',{map:oldEnvelopeTex(10+j)}),g,-.064+j*.004,.002+j*.002,-.155).rotation.z=j*.028;
        flat(new THREE.PlaneGeometry(.11,.142),std('#fff',{map:stampsTex()}),g,.153,.002,-.144);
      });
      if(i===2)keep('anniversary',dIn,g=>{
        put(RB(.221,.009,.159,.002),M.paper,g,0,.005,-.156);
        const card=flat(new THREE.PlaneGeometry(.221,.159),std('#fff'),g,0,.010,-.156);
        docMeshes.push([card,'office/card-40-anos.jpg',.221/.159]);
      });
      // in the cupboards, on the floor of the bay and on the shelf
      if(!i){
        keep('press',con,g=>{
          for(let j=0;j<3;j++){
            const m=std(['#d0b792','#e5d3af','#eddfc3'][j]);
            put(RB(.233,.031,.213,.003),m,g,bx-.14,.114+j*.032,.232);
            put(new THREE.PlaneGeometry(.185,.024),std('#fff',{map:tabTex(['Folha','Veja SP','Pesquisa'][j])}),g,bx-.14,.114+j*.032,.34);
          }
        });
        keep('honours',con,g=>{
          const velvet=std('#182c51',{roughness:.95});
          const podium=new THREE.Group();g.add(podium);podium.position.set(bx+.136,.098,.24);
          put(RB(.221,.031,.166,.006),velvet,podium,0,.016,0);
          put(RB(.221,.002,.165,.0009),M.brass,podium,0,.03,0);
          const tilt=new THREE.Group();podium.add(tilt);tilt.position.set(0,.034,.067);
          put(RB(.215,.012,.144,.005),velvet,tilt,0,0,-.072);
          const stripe=std('#a52227'),silk=std('#faf7ed'),ink=std('#171b20');
          for(const x of [-.049,.049]){
            const ribbon=[stripe,silk,ink];
            for(let j=0;j<3;j++)put(B(.009,.002,.056),ribbon[j],tilt,x+.009*(j-1),.008,-.104);
            put(CY(.007,.007,.003,24),M.brass,tilt,x,.009,-.076);
          }
          put(CY(.028,.028,.005,48),M.silver,tilt,-.049,.011,-.046);
          put(new THREE.TorusGeometry(.025,.0015,6,40),M.chrome,tilt,-.049,.014,-.046).rotation.x=Math.PI/2;
          for(let j=0;j<4;j++){
            const arm=new THREE.Group();arm.position.set(.049,.01,-.046);arm.rotation.y=Math.PI*j/2;tilt.add(arm);
            for(const side of [-1,1]){
              put(B(.012,.004,.029),silk,arm,side*.006,0,.014).rotation.y=side*.33;
              put(B(.008,.002,.026),stripe,arm,side*.006,.003,.014).rotation.y=side*.33;
            }
          }
          put(CY(.015,.015,.005,28),M.brass,tilt,.049,.015,-.046);
          put(CY(.012,.012,.002,28),ink,tilt,.049,.018,-.046);
          tilt.rotation.x=.65;
          onFocus('honours',k=>{tilt.rotation.x=.65+.48*k;podium.position.z=.24+.05*k});
          put(new THREE.PlaneGeometry(.146,.022),std('#fff',{map:tabTex('Honrarias')}),g,bx+.136,.115,.325);
        });
        con.add(tray);tray.position.set(bx,.341,.235);
        put(new THREE.PlaneGeometry(.226,.037),std('#ffffff',{map:labelTex('Imprensa','Homenagens')}),tray,0,.023,.127);
        addObject('archive',tray,{dir:[0,.31,1],size:.31});
      }
      if(i===1)keep('distribution',con,g=>{keptBooks(g, bx, 0.098, 0.2, 9, 0.026, 0.2, 0.14, '#1d2b4a', 'תניא'); keptBox(g, bx, 0.342, 0.22, 0.3, 0.12, 0.22, '#d8cdb6', 'Tanya','Brasil · 5744');});
      if(i===2)keep('candles',con,g=>keptBox(g,bx,.098,.2,.32,.136,.24,'#efe3c5','Shabat','Velas'));
    }
    // at the end by the door, a small silver frame: the photograph of him and a companion from behind, arm in arm
    {
      const knurl = ctex(256, 256, (g, w, h) => {
        g.fillStyle = '#b9b9b6'; g.fillRect(0, 0, w, h);
        for (let y = 0; y < h; y += 8) for (let x = (y / 8) % 2 * 4; x < w; x += 8) { g.fillStyle = '#e9e9e6'; g.fillRect(x, y, 3, 3); g.fillStyle = '#8c8c88'; g.fillRect(x + 3, y + 3, 2, 2); }
      }, { repeat: [3, 3] });
      const kn = std('#f2f2ee', { map: knurl, bumpMap: knurl, bumpScale: 0.075, metalness: 0.55, roughness: 0.3 }), pol = std('#f4f4f0', { metalness: 0.7, roughness: 0.1 });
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
    block(-RW, -RW + 0.44, -3.00, -.89);
  }

  // on the console: the award of the Americas, and his pocket luach for 5786
  {
    const aw = new THREE.Group(); aw.position.set(LU(-2.56), 0.78, 0.2); leftW.add(aw);
    const gold = std('#f3be51', { metalness:.79, roughness: 0.22 }), bronze = std('#8a5a32', { metalness: 0.9, roughness: 0.38 });
    const lacq = std('#0c0c0d', { roughness: 0.18, metalness: 0.2 });
    // Low rectangular plinth and open hoop, with successive reliefs on the Brazil side.
    put(RB(.309,.017,.205,.003),lacq,aw,0,.0085,0);
    put(RB(.289,.005,.187,.002),gold,aw,0,.0195,0);
    put(RB(.235,.004,.068,.001),[gold,gold,std('#fff',{map:engravedTex(92,4),metalness:.52,roughness:.32}),gold,gold,gold],aw,0,.023,.052);
    put(RB(.215,.013,.084,.002),gold,aw,0,.028,-.031);
    const RC=.134;
    put(new THREE.TorusGeometry(.101,.004,12,112),gold,aw,0,RC,-.031);
    put(CY(.102,.102,.011,112,true),bronze,aw,0,RC,-.031).rotation.x=Math.PI/2;
    put(new THREE.TorusGeometry(.099,.002,8,112),gold,aw,0,RC,-.025);
    const relief=(pts,x,y,z,d,mat,scale)=>{
      const path=new THREE.Shape(pts.map(([u,v])=>V2(u*scale,v*scale)));
      put(new THREE.ExtrudeGeometry(path,{depth:d,bevelEnabled:true,bevelThickness:.0012,bevelSize:.001,bevelSegments:2}),mat,aw,x,y,z);
    };
    const north=[[-53,71],[-35,83],[-11,84],[1,92],[32,92],[26,83],[35,80],[18,75],[21,68],[7,64],[-3,55],[-19,51],[-27,39],[-35,43],[-40,38],[-29,29],[-25,18],[-13,13],[-8,6],[3,4],[5,0],[-8,1],[-18,7],[-32,11],[-45,27],[-49,44],[-54,51],[-51,63]];
    const south=[[-7,3],[5,2],[18,-5],[31,-11],[43,-23],[40,-38],[30,-48],[24,-62],[10,-70],[6,-81],[1,-91],[-6,-82],[-10,-64],[-10,-42],[-24,-21],[-22,-9],[-13,0]];
    for(const poly of [north,south])relief(poly,0,RC,-.036,.009,bronze,.001);
    for(let j=0;j<3;j++){
      const layer=BRAZIL.map(([u,v])=>[(u+54)*1.14+.24*v,v*.79]);
      relief(layer,.052+.014*j,RC-.001-.009*j,-.023+.015*j,.013,gold,.00185);
    }
    for(let j=0;j<2;j++)put(RB(.005,.044,.005,.001),gold,aw,.062+j*.011,.053,-.009+j*.011).rotation.z=.19;
    onFocus('award',k=>aw.rotation.y=-.2*k);
    addObject('award', aw, { dir: [0.12, 0.22, 1], size: 0.3 });
  }
  const luach = new THREE.Group(); luach.position.set(0,.005,-.139);calendarDrawer.add(luach);
  const luachLift = new THREE.Group(); luach.add(luachLift);
  {
    const orange = std('#e8761a', { roughness: 0.55 }), edge = std('#f4efe4', { roughness: 0.9 });
    put(RB(0.088, 0.007, 0.152, 0.0025), [orange, orange, std('#ffffff', { map: pocketLuachTex(), roughness: 0.5 }), orange, edge, orange], luachLift, 0, 0.0035, 0);
  }
  addObject('luach', luach, { dir: [0.05, 1, 0.55], size: 0.22 });
  onFocus('luach', k => { luachLift.position.y = k * .026; luachLift.rotation.x = k * .31; });

  // the wall of letters: three letters of the Rebbe in English and three in Hebrew,
  // and the São Paulo decrees naming the street Rua Chabad and other public places
  const GRID = [
    [['wall-letter-1', 'letter-1', 0.33, 0.39], ['wall-letter-2', 'letter-2', 0.33, 0.40], ['wall-letter-3', 'letter-3', 0.33, 0.40]],
    [['wall-letter-4', 'letter-4', 0.28, 0.33], ['wall-letter-5', 'letter-5', 0.33, 0.36], ['wall-letter-6', 'letter-6', 0.325, 0.38]],
    [['decree-1', 'decree-1', 0.31, 0.45], ['decree-2', 'decree-2', 0.35, 0.43], ['decree-3', 'decree-3', 0.36, 0.45]],
  ];
  const ASPECT = { 'letter-1': 0.766, 'letter-2': 0.761, 'letter-3': 0.791, 'letter-4': 0.739, 'letter-5': 0.818, 'letter-6': 0.779, 'decree-1': 0.678, 'decree-2': 0.673, 'decree-3': 0.676 };
  const COLZ = [-1.056,-1.54,-2.024], ROWY = [1.97, 1.54, 1.11];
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
  const estherF = hangFrame(RU(2.77), 0.42, 0.5, { parent: rightW, top: 2.14, pw: 0.25, ph: 0.3, fillet: true, placeholder: estherCard });
  const estherPhoto = estherF.photo;
  const estherLight = picLightOver(rightW, RU(2.77), 2.14, 0.0, new THREE.Vector3(RW - 0.14, 2.26, 2.77), new THREE.Vector3(RW, 1.86, 2.77), 0.22);
  addObject('esther', estherF.g, { dir: [0, 0.04, 1] });

  // ---------- bookcase ----------
  await step(0.6, 'Shelving the books');
  // Against the left wall, between his portrait and the front wall: two bays, five shelves.
  // Built in its own frame with its back to WZ; x runs left to right as you face it.
  const bc = new THREE.Group(); bc.rotation.y = Math.PI / 2; bc.position.set(-RW - WZ, 0, 3.28); bc.userData.dirFrame = true; room.add(bc);
  block(-RW, -RW + 0.4, 2.50, 4.06);
  const bx0 = -0.75, bx1 = 0.75, bw = bx1 - bx0, bd = 0.36, bh = 2.2, bcx = 0, bcz = WZ + bd / 2 + 0.005;
  for (const x of [bx0 + 0.015, bx1 - 0.015]) put(RB(0.03, bh, bd, 0.006), M.maple, bc, x, bh / 2, bcz);
  put(RB(0.024, bh - 0.12, bd - 0.02, 0.004), M.maple, bc, 0, 0.1 + (bh - 0.12) / 2, bcz);
  put(RB(bw + 0.04, 0.05, bd + 0.04, 0.01), M.maple, bc, bcx, bh + 0.025, bcz + 0.01);
  put(RB(bw, 0.1, bd, 0.006), M.mapleEdge, bc, bcx, 0.05, bcz);
  put(B(bw, bh, 0.01), M.mapleEdge, bc, bcx, bh / 2, WZ + 0.01);
  const shelves = [0.1, 0.52, 0.94, 1.36, 1.78];
  for (const y of shelves) put(RB(bw - 0.05, 0.025, bd - 0.02, 0.004), M.maple, bc, bcx, y + 0.0125, bcz);
  for(const y of shelves.concat([bh])){
    put(RB(1.49,.032,.019,.003),M.maple,bc,0,y+.012,bcz+.176);
    put(B(1.468,.002,.002),M.oldBrass,bc,0,y+.008,bcz+.186);
  }
  // Gradual darkening behind the spines and under each shelf.
  const recess=ctex(256,128,(g,w,h)=>{
    const k=g.createLinearGradient(0,0,0,h);
    for(const [a,v] of [[0,.58],[.14,.28],[.51,.08],[.91,.16],[1,.59]])k.addColorStop(a,'rgba(39,18,7,'+v+')');
    g.fillStyle=k;g.fillRect(0,0,w,h);
    const t=g.createLinearGradient(0,0,w,0);
    for(const [a,v] of [[0,.51],[.15,0],[.85,0],[1,.51]])t.addColorStop(a,'rgba(25,10,4,'+v+')');
    g.fillStyle=t;g.fillRect(0,0,w,h)
  });
  const deep=new THREE.MeshBasicMaterial({map:recess,transparent:true,depthWrite:false});
  for(const h of shelves){
    for(const d of [-1,1]){
      const shade=put(new THREE.PlaneGeometry(.71,.397),deep,bc,.366*d,h+.222,WZ+.016);
      shade.userData.noPick=true;shade.castShadow=false;
    }
    put(RB(bw-.012,.011,.022,.004),M.mapleEdge,bc,0,h-.006,bcz+.163);
  }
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
  // a row of books whose spines come from an atlas: the bodies are instanced, the spines are one mesh
  function spineRow(x, surf, n, w, h, d, color, atlas, o = {}) {
    const cover = std(color, { roughness: o.rough ?? 0.62 });
    const im = new THREE.InstancedMesh(bookBox, [cover, cover, pageTop, pageTop, cover, cover], n);
    im.castShadow = im.receiveShadow = true;
    const pos = [], uv = [], idx = [];
    for (let k = 0; k < n; k++) {
      const cx = x + k * (w + GAP) + w / 2;
      mtx.compose(new THREE.Vector3(cx, surf + h / 2, front - d / 2), q.identity(), new THREE.Vector3(w, h, d)); im.setMatrixAt(k, mtx);
      // Hebrew sets stand with the first volume on the right, as they are read
      const c = (o.rtl ? n - 1 - k : k) % atlas.n, u0 = (c % atlas.cols) / atlas.cols, u1 = u0 + 1 / atlas.cols, v1 = 1 - Math.floor(c / atlas.cols) / atlas.rows, v0 = v1 - 1 / atlas.rows;
      const b0 = pos.length / 3;
      pos.push(cx - w / 2, surf, front, cx + w / 2, surf, front, cx + w / 2, surf + h, front, cx - w / 2, surf + h, front);
      uv.push(u0, v0, u1, v0, u1, v1, u0, v1);
      idx.push(b0, b0 + 1, b0 + 2, b0, b0 + 2, b0 + 3);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    geo.setIndex(idx); geo.computeVertexNormals();
    const spines = new THREE.Mesh(geo, std('#ffffff', { map: atlas.map, roughness: 1, metalness: 1, roughnessMap: atlas.orm, metalnessMap: atlas.orm, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 }));
    spines.castShadow = false; spines.receiveShadow = true;
    cur.add(im, spines);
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
    const t = cover===blessingCover?.011:.0034, im = new THREE.InstancedMesh(bookBox, std('#ffffff', { roughness: 0.7 }), n);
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
  item('bk-shas'); spineRow(L0, S0[0], 15, 0.045, 0.31, 0.25, '#4a3432', spineAtlas(15, 0.045, 0.31, shasSpine), { rtl: true });
  let x = R0 + 0.01;
  item('bk-chabadnews', { extra: true }); x = magStack(x, S0[0], 24, 0.21, 0.28, ['#f1ece0', '#e7dfcf', '#2f5d43'], magCoverTex('Chabad News', 'Beit Chabad do Brasil', '#2f5d43', '#f6f0e1', 31, 'Tishrei 5762 · 2001', 'São Paulo')) + 0.015;
  item('bk-bcnews', { extra: true }); x = magStack(x, S0[0], 18, 0.21, 0.28, ['#f4f1ea', '#1d3557', '#e9e4d8'], bcCover) + 0.015;
  item('bk-magazines', { extra: true }); magStack(x, S0[0], 20, 0.205, 0.28, ['#f4efe6', '#7a1f2b', '#ece6da'], magCoverTex('כפר חב״ד', 'שבועון חב״ד', '#7a1f2b', '#fff8ec', 33, 'גליון שבועי', ''));

  // second shelf: Likkutei Sichos and the Rebbe's letters; the Rambam and Torat Menachem
  item('bk-sichos'); x = spineRow(L0, S0[1], 11, 0.031, 0.229, 0.153, '#14284a', spineAtlas(11, 0.031, 0.229, sichosSpine), { rtl: true });
  item('bk-igros'); spineRow(x + 0.006, S0[1], 10, 0.03, 0.25, 0.19, '#5a1c1e', spineAtlas(10, 0.03, 0.25, igrosSpine), { rtl: true });
  item('bk-rambam'); x = spineRow(R0, S0[1], 11, 0.034, 0.28, 0.21, '#a99f86', spineAtlas(11, 0.034, 0.28, rambamSpine), { rtl: true });
  item('bk-torat'); spineRow(x + 0.006, S0[1], 8, 0.028, 0.24, 0.19, '#2a2522', spineAtlas(1, 0.028, 0.24, toratSpine));

  // middle shelf: Beit Chabad's books in Portuguese, then the booklets of blessings lying flat;
  // on the right, the magazine files
  const trajetoria = spineAtlas(1, 0.028, 0.305, trajetoriaSpine);
  item('bk-trajetoria', { extra: true }); x = spineRow(L0, S0[2], 3, 0.028, 0.305, 0.305, '#8a857a', trajetoria);
  item('bk-memorias'); x = spineRow(x + 0.004, S0[2], 3, 0.013, 0.21, 0.21, '#d4cdbf', spineAtlas(1, 0.013, 0.21, memoriasSpine));
  item('bk-licoes'); x = spineRow(x + 0.004, S0[2], 7, 0.03, 0.22, 0.16, '#d6cf98', spineAtlas(7, 0.03, 0.22, licoesSpine));
  item('bk-minhaprece'); x = titled(x + 0.004, S0[2], 3, 0.02, 0.21, 0.15, '#24466b', 'Minha Prece', '#f1ead8');
  item('bk-principio'); x = titled(x + 0.004, S0[2], 3, 0.018, 0.24, 0.17, '#ece4d2', 'Princípios Judaicos', '#3a2a1c', '#7a1f2b');
  item(null); x = bookend(x + 0.006, S0[2]);
  item('bk-bencaos', { size: 0.34 }); magStack(x + 0.012, S0[2], 5, 0.14, 0.21, ['#fbf8f1', '#f3eee3', '#b8892f'], blessingCover);
  x = R0 + 0.008;
  item('bk-chabadnews', { extra: true }); x = magHolder(x, S0[2], 'Chabad News', '1996–2002', '#2f5d43', ['#f1ece0', '#2f5d43', '#e7dfcf']);
  item('bk-bcnews'); x = magHolder(x, S0[2], 'BC News', '2011–2016', '#1d3557', ['#f4f1ea', '#1d3557', '#d9d4c8']);
  item('bk-magazines'); x = magHolder(x, S0[2], 'Beis Moshiach', 'English', '#5b2333', ['#efe9dc', '#5b2333', '#c6a15b']);
  item('bk-kfar'); x = magHolder(x, S0[2], 'Kfar Chabad', 'כפר חב״ד', '#7a1f2b', ['#f4efe6', '#7a1f2b', '#e3dccd']);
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
    // a square book, 30.5 cm a side, in printed linen
    const hero = new THREE.Group(); hero.position.set(R0 + 0.165, S0[3] + 0.004, back + 0.165); hero.rotation.x = -0.16; cur.add(hero);
    const cloth = std('#8a857a', { roughness: 0.75 });
    put(RB(0.305, 0.305, 0.028, 0.003), [pageTop, cloth, pageTop, pageTop, std('#ffffff', { map: heroCoverTex(), roughness: 0.72 }), cloth], hero, 0, 0.1525, 0);
    // the brass plate stand
    put(B(0.2, 0.004, 0.06), M.oldBrass, cur, R0 + 0.165, S0[3] + 0.002, back + 0.165);
    put(B(0.2, 0.02, 0.003), M.oldBrass, cur, R0 + 0.165, S0[3] + 0.01, back + 0.1815);
  }
  x = spineRow(R0 + 0.336, S0[3], 3, 0.028, 0.305, 0.305, '#8a857a', trajetoria);
  item('bk-hag'); x = titled(x + 0.004, S0[3], 2, 0.03, 0.26, 0.18, '#3a2418', 'Hagadá de Pêssach', '#e8d3a0', '#c9a75a');
  item(null); bookend(x + 0.006, S0[3]);

  // top shelf: the Tanya in Hebrew and in Portuguese; the siddur, the Chumash and Hayom Yom
  item('bk-tanya'); x = bookSet(L0, S0[4], 12, 0.024, 0.22, 0.15, '#1d2b4a', 'תניא', { band: '#d9c08a' });
  item("bk-tanya-pt");x = spineRow(x + 0.008, S0[4], 6, 0.034, 0.23, 0.16, '#6b1d27', spineAtlas(1, 0.034, 0.23, tanyaPtSpine));
  bookend(x + 0.008, S0[4]);
  item('bk-siddur'); x = bookSet(R0, S0[4], 8, 0.03, 0.2, 0.14, '#2a2420', 'תהלת ה׳', { band: '#c9a75a' });
  item("bk-chumash"); x = bookSet(x + 0.006, S0[4], 5, 0.042, 0.26, 0.19, '#3b2418', 'חומש');
  item("bk-hayom");bookSet(x + 0.006, S0[4], 6, 0.018, 0.17, 0.12, '#5a1e22', 'היום יום', { band: '#d9c08a' });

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
  const BC0 = 1.15, BC1 = 2.17, BCD = 0.45, BCH = 0.72, bccx = (BC0 + BC1) / 2;
  {
    const dk=M.maple,dk2=M.mapleEdge;
    put(RB(BC1 - BC0, 0.03, BCD + 0.01, 0.006), dk, room, bccx, BCH - 0.015, WZ + BCD / 2 + 0.005);
    const n = 2, bw = (BC1 - BC0) / n;
    // hollow, with a shelf, behind two doors that open
    carcass(room, dk2, BC0 + 0.01, BC1 - 0.01, 0.07, BCH - 0.03, WZ + 0.005, WZ + BCD - 0.012, { dividers: [BC0 + bw], shelves: [0.37] });
    put(RB(BC1 - BC0 - 0.06, 0.07, BCD - 0.06, 0.004), std('#1c120b', { roughness: 0.6 }), room, bccx, 0.035, WZ + BCD / 2 - 0.02);
    const barPull = (leaf, x, t) => put(CY(0.005, 0.005, 0.11, 12), M.chrome, leaf, 0, 0.26, t + 0.014).rotation.z = Math.PI / 2;
    const KEEP = [['Publications'],['Prayer books']];
    for (let i = 0; i < n; i++) {
      const x = BC0 + bw * (i + 0.5);
      cupDoor(room, `bcr-${i + 1}`, `Credenza behind his chair, ${KEEP[i][0].toLowerCase()}`, x - (bw - 0.014) / 2, x + (bw - 0.014) / 2, 0.08, BCH - 0.04, WZ + BCD + 0.01, dk, i === 1 ? 'r' : 'l',
        lookInto(room,[x,.378,WZ+.296],.867,.131), { handle: barPull, kind: 'Cupboard' });
    }
    {
      const zc = WZ + BCD / 2 + 0.01, xs = [0, 1, 2].map(i => BC0 + bw * (i + 0.5));
      keep('bulletins',room,g=>{
        for(const [j,title] of ['BC News','Chabad News','Princípios'].entries()){
          const col=['#2e5355','#76362b','#1a2d46'][j],paint=std(col);
          put(RB(.089,.245,.227,.004),[paint,paint,paint,paint,std('#fff',{map:binderTex(title,'São Paulo',col)}),paint],g,xs[0]+(j-1)*.097,.212,zc);
          put(CY(.01,.01,.004,20),M.brass,g,xs[0]+(j-1)*.097,.128,zc+.115).rotation.x=Math.PI/2;
        }
        keptBox(g,xs[0],.379,zc,.321,.118,.25,'#dbc7a1','BC News','Março 2013');
      });
      keep('prayers',room,g=>{
        keptBooks(g,xs[1],.088,zc,9,.026,.2,.14,'#1d2b4a','תניא');
        keptBooks(g,xs[1],.379,zc,8,.03,.2,.14,'#702e2c','תהלת ה׳');
      });
    }
    block(BC0, BC1, WZ, WZ + BCD + 0.02);
  }
  // the telephone and the Antarctica plate
  const st = new THREE.Group(); st.position.set(BC1 - 0.6, BCH - 0.625, WZ + 0.261); room.add(st);
  const phone = new THREE.Group(); phone.position.set(-0.03, 0.625, -0.04); phone.rotation.y = 0.35; st.add(phone);
  const cream = std('#e7dcc4', { roughness: 0.3 });
  put(RB(0.17, 0.06, 0.2, 0.02, 3), cream, phone, 0, 0.03, 0);
  const slope = put(RB(0.15, 0.05, 0.1, 0.015, 3), cream, phone, 0, 0.07, 0.035); slope.rotation.x = 0.45;
  const dial = put(CY(0.042, 0.042, 0.006, 40), [cream, std('#ffffff', { map: dialTex(), roughness: 0.35 }), cream], phone, 0, 0.092, 0.05); dial.rotation.x = 0.45;
  const handset = new THREE.Group(); handset.position.set(0, 0.11, -0.03); phone.add(handset);
  const grip=new THREE.CatmullRomCurve3([[-.086,.004,0],[-.065,.021,0],[0,.026,0],[.065,.021,0],[.086,.004,0]].map(p=>new THREE.Vector3(...p)));
  put(new THREE.TubeGeometry(grip,32,.013,16),cream,handset);
  for(const side of [-1,1]){
    put(CY(.022,.032,.032,36),cream,handset,side*.085,.003,0);
    put(CY(.031,.031,.004,36),M.oldBrass,handset,side*.085,-.013,0);
    put(CY(.03,.029,.009,36),cream,handset,side*.085,-.019,0);
    put(RB(.016,.043,.054,.006),cream,phone,side*.061,.083,-.03);
  }
  put(new THREE.TorusGeometry(.041,.00125,6,48),M.oldBrass,dial,0,.0035,0).rotation.x=Math.PI/2;
  // Coil runs from the body to the left earpiece. Two equal-length meshes
  // interpolate in place, with strain relief at both ends.
  const cordMat=std('#bcae91',{roughness:.47});
  function cable(up){
    const end=new THREE.Vector3(-.108,0,0).applyAxisAngle(new THREE.Vector3(0,0,1),up*.18)
      .add(new THREE.Vector3(-.012*up,.11+.106*up,-.03+up*.118));
    const rail=new THREE.CatmullRomCurve3([new THREE.Vector3(-.081,.034,.025),
      new THREE.Vector3(-.137,.018,.059),new THREE.Vector3(-.191,.015,.014),
      new THREE.Vector3(-.17,.052+.087*up,-.035+.09*up),end]);
    const axis=new THREE.Vector3(0,1,0),pts=[];
    for(let i=0;i<=300;i++){
      const t=i/300,p=rail.getPointAt(t),v=rail.getTangentAt(t);
      axis.addScaledVector(v,-axis.dot(v)).normalize();
      const r=.0075*Math.min(1,t*17,(1-t)*17),theta=t*TAU*29;
      pts.push(p.addScaledVector(axis,r*Math.cos(theta)).addScaledVector(new THREE.Vector3().crossVectors(v,axis),r*Math.sin(theta)));
    }
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),360,.00185,6);
  }
  const wireGeo=cable(0),extended=cable(1);
  for(const ch of ['position','normal'])wireGeo.morphAttributes[ch]=[extended.attributes[ch]];
  const phoneWire=put(wireGeo,cordMat,phone);
  addObject('antarctica', st, { dir: [-0.15, 0.85, 1], size: 0.45 });
  // silver-dollar eucalyptus in a tall glass vase at the end of the credenza, by the corner, as in his office
  {
    const eu = new THREE.Group(); eu.position.set(BC1 - 0.13, BCH, WZ + 0.2); room.add(eu);
    eu.scale.set(1.025,1.14,1);
    const glassV = std('#e4eeea', { transparent: true, opacity: 0.22, roughness: 0.04, depthWrite: false });
    put(new THREE.LatheGeometry([V2(0, 0), V2(0.07, 0), V2(0.074, 0.01), V2(0.078, 0.3), V2(0.084, 0.31), V2(0.078, 0.31), V2(0.072, 0.3), V2(0.068, 0.012), V2(0, 0.012)], 40), glassV, eu).castShadow = false;
    put(CY(0.066, 0.066, 0.17, 32), std('#cfe0dc', { transparent: true, opacity: 0.16, roughness: 0.05, depthWrite: false }), eu, 0, 0.095, 0).castShadow = false;
    for(const [r,y] of [[.069,.18],[.082,.308],[.073,.009]]){
      put(new THREE.TorusGeometry(r,.0018,8,56),std('#d1e6e6',{roughness:.05,transparent:true,opacity:.64,depthWrite:false}),eu,0,y,0).rotation.x=Math.PI/2;
    }
    put(CY(.07,.07,.002,48),std('#89b5b0',{roughness:.05,transparent:true,opacity:.32,depthWrite:false}),eu,0,.18,0).castShadow=false;
    for(const x of [-.053,.063])put(CY(.0012,.001,.282,8),std('#fff',{transparent:true,opacity:.56,depthWrite:false}),eu,x,.158,Math.sqrt(.075**2-x**2));
    const eTex = ctex(192, 192, (g, w, h) => {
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
      const base=new THREE.Vector3((er()-.5)*.064,.28,(er()-.5)*.064);
      const end=new THREE.Vector3(.054*Math.sin(i*2.4),.014,.041*Math.cos(i*2.4));
      stems.push(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(end,new THREE.Vector3(base.x*.65,.175,base.z*.65),base),7,.0018+i%3*.00033,6));
      branch(base, d.normalize(), 0.5 + er() * 0.6, 0);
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
    const leafShape=new THREE.CircleGeometry(1,16);
    const lp=leafShape.attributes.position;
    for(let i=0;i<lp.count;i++){
      const x=lp.getX(i),y=lp.getY(i);
      lp.setXYZ(i,x*.805*(1-.198*y),y,.28*x*x+.095*y);
    }
    leafShape.computeVertexNormals();
    const lm = new THREE.InstancedMesh(leafShape,leafM,leaves.length);
    const c = new THREE.Color();
    leaves.forEach((m, i) => { lm.setMatrixAt(i, m); lm.setColorAt(i, c.setHSL(0.227 + er() * 0.096, 0.27 + er() * 0.17, 0.36 + er() * 0.32)); });
    lm.castShadow = true; eu.add(lm);
  }
  onFocus('antarctica', k => {
    handset.position.set(-.012*k,.11+.106*k,-.03+.118*k);
    handset.rotation.z=.18*k;phoneWire.morphTargetInfluences[0]=k;
  });

  await step(0.78, 'Dusting the credenza');
  // built in its own frame with its back to WZ, then turned to stand against the right wall
  const crG = new THREE.Group(); crG.rotation.y = -Math.PI / 2; crG.position.set(RW + WZ, 0, -1.42 - 1.95); crG.userData.dirFrame = true; room.add(crG);
  block(RW - 0.49, RW, -2.08, -0.76);
  const cr = new THREE.Group(); crG.add(cr);
  const cx0 = 1.3, cx1 = 2.6, ccx = (cx0 + cx1) / 2, cw = cx1 - cx0, cdz = WZ + 0.245;
  carcass(cr, M.maple, cx0, cx1, 0.08, 0.76, cdz - 0.235, cdz + 0.222, { dividers: [cx0 + cw / 3, cx0 + 2 * cw / 3], shelves: [0.42] });
  put(RB(cw + 0.05, 0.04, 0.52, 0.01), M.maple, cr, ccx, 0.78, cdz + 0.01);
  for (const [x, z] of [[cx0 + 0.05, cdz - 0.19], [cx1 - 0.05, cdz - 0.19], [cx0 + 0.05, cdz + 0.19], [cx1 - 0.05, cdz + 0.19]]) put(CY(0.02, 0.014, 0.08, 12), M.mapleEdge, cr, x, 0.04, z);
  {
    const knob = (leaf, x, t) => put(new THREE.SphereGeometry(0.012, 16, 12), M.oldBrass, leaf, x, 0.04, t + 0.02);
    const KEEP = ['bottles for l\'chaim', 'cups and candles', 'Tanyas to give'];
    for (let i = 0; i < 3; i++) {
      const dx = cx0 + cw / 6 + i * cw / 3;
      // full-overlay doors: they close flat against the body, covering its edges, with even gaps between them
      cupDoor(cr, `crd-${i + 1}`, `Credenza, ${KEEP[i]}`, cx0 + i * cw / 3, cx0 + (i + 1) * cw / 3, 0.082, 0.757, cdz + 0.238, M.mapleEdge, i === 2 ? 'r' : 'l',
        lookInto(cr,[dx,.409,cdz+.095],.844,.121), { handle: knob, panel: 0.1, kind: 'Cupboard', t: 0.016 });
    }
    const zc = cdz + 0.01, xs = [0, 1, 2].map(i => cx0 + cw / 6 + i * cw / 3);
    const glassG = std('#2b3a22', { roughness: 0.15, metalness: 0.1 }), glassB = std('#3b1d07', { roughness: 0.15 });
    keep('reserve',cr,g=>{
    for (let k = 0; k < 4; k++) { const b = put(new THREE.LatheGeometry([V2(0, 0), V2(0.035, 0), V2(0.036, 0.2), V2(0.014, 0.26), V2(0.013, 0.31), V2(0, 0.31)], 24), k % 2 ? glassG : glassB, g, xs[0] - 0.13 + k * 0.085, 0.098, zc); }
    keptBox(g, xs[0], 0.429, zc, 0.3, 0.1, 0.24, '#e6dccb', 'Mashke', 'reserva');
      for(let i=0;i<4;i++){const x=xs[0]-.13+i*.085;put(CY(.014,.014,.018,24),M.brass,g,x,.398,zc);put(CY(.0365,.0365,.083,32),M.paper,g,x,.216,zc);put(CY(.037,.037,.004,32),M.brass,g,x,.25,zc)}
    });
    keep('shabbat',cr,g=>{
    for (let k = 0; k < 3; k++) put(CY(0.04, 0.034, 0.22, 20, true), std('#f4f4f2', { roughness: 0.3, transparent: true, opacity: 0.85, side: THREE.DoubleSide }), g, xs[1] - 0.1 + k * 0.1, 0.098 + 0.11, zc);
    keptBox(g, xs[1], 0.429, zc, 0.3, 0.09, 0.2, '#f3efe6', 'Velas', 'Shabat');
    });
    keep('copies',cr,g=>{
    keptBooks(g, xs[2], 0.098, zc, 10, 0.026, 0.2, 0.14, '#1d2b4a', 'תניא');
    keptBooks(g, xs[2], 0.429, zc, 9, 0.03, 0.17, 0.12, '#7a1f2b', 'Tanya');
    });
  }
  const TOP = 0.8;

  // glass cloche: mashke bottle and kiddush cup
  const clo = new THREE.Group(); clo.position.set(.6733,.341,.262); consoleUnit.add(clo);
  put(CY(0.1, 0.105, 0.025, 48), M.walnut, clo, 0, 0.0125, 0);
  const bottle = put(new THREE.LatheGeometry([V2(0, 0), V2(0.028, 0), V2(0.03, 0.006), V2(0.03, 0.1), V2(0.026, 0.12), V2(0.012, 0.142), V2(0.011, 0.172), V2(0.0135, 0.175), V2(0.0135, 0.185), V2(0, 0.186)], 40), std('#3b1d07', { roughness: 0.08, transparent: true, opacity: 0.88 }), clo, -0.032, 0.025, 0);
  // The seam faces the back of the cabinet. A decorative label, without a brand.
  const paperBand=ctex(1024,240,(g,w,h)=>{
    g.fillStyle='#efe2c2';g.fillRect(0,0,w,h);
    g.strokeStyle='#b48237';g.lineWidth=3;g.strokeRect(4,9,w-8,h-18);
    g.strokeStyle='#663021';g.lineWidth=1.5;g.strokeRect(10,17,w-20,h-34);
    g.translate(w/2,h/2);
    for(const k of [-1,1]){
      g.save();g.scale(1,k);
      for(let i=-3;i<=3;i++){
        g.beginPath();g.ellipse(i*10,63+Math.abs(i)*3,3.9,10,-.23*i,0,TAU);g.stroke();
      }
      g.restore();
    }
    g.textAlign='center';g.textBaseline='middle';g.fillStyle='#5a1e22';
    g.font='italic bold 57px Georgia,serif';g.fillText('L’chaim',0,2);
  });
  put(CY(.0305,.0305,.045,64,true,Math.PI),std('#ffffff',{map:paperBand,roughness:.76}),clo,-.032,.085,0);

  put(new THREE.LatheGeometry([V2(0, 0), V2(0.024, 0), V2(0.024, 0.004), V2(0.008, 0.012), V2(0.006, 0.04), V2(0.012, 0.046), V2(0.022, 0.06), V2(0.025, 0.09), V2(0.0235, 0.09), V2(0.02, 0.062), V2(0, 0.058)], 40), M.silver, clo, 0.045, 0.029, 0.01);
  put(CY(0.036, 0.036, 0.004, 40), M.silver, clo, 0.045, 0.027, 0.01);
  put(CY(.014,.014,.016,20),M.oldBrass,clo,-.032,.217,0);
  put(new THREE.TorusGeometry(.024,.0012,6,32),M.oldBrass,clo,.045,.119,.01).rotation.x=Math.PI/2;
  for(const [h,r] of [[.028,.0355],[.034,.022],[.053,.0071],[.059,.0071],[.111,.0244],[.114,.0247]]){
    put(new THREE.TorusGeometry(r,.00065,6,48),M.oldBrass,clo,.045,h,.01).rotation.x=Math.PI/2;
  }
  for(const h of [.207,.21,.222])put(new THREE.TorusGeometry(.014,.00074,6,40),M.brass,clo,-.032,h,0).rotation.x=Math.PI/2;
  addObject('blessings',clo,{dir:[0,.1,1],size:.245});
  onFocus('blessings', k => { clo.position.z=.262+.066*k; });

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
  const al2 = closedAlbum(crG, 1.655, TOP, WZ + 0.364, 0, '#1d2b4a', 'Beit Chabad', 'Central · São Paulo', 63, false, { file: 'beit-chabad-central.jpg', x: 330, y: 238, w: 230, h: 290 });
  addObject('album-2', al2.g, { dir: [-0.15, 1, 0.75] });
  onFocus('album-2', k => { al2.hinge.rotation.z = k * 1.46; });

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
  put(new THREE.PlaneGeometry(0.16, 0.012), std('#ffffff', { map: plaqueTex('Beit Chabad Central · 5762'), metalness: 0.7, roughness: 0.4 }), mdl, 0, 0.011, 0.1405);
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
  const vt=new THREE.Group();vt.position.set(2.086,0,1.552);vt.rotation.y=-Math.PI/2;vt.userData.dirFrame=true;room.add(vt);
  block(1.797,2.375,1.262,1.842);
  const VT=.57;
  put(CY(.285,.283,.035,72),M.maple,vt,0,VT-.0175,0);
  put(CY(.277,.268,.014,72),M.oldBrass,vt,0,VT-.042,0);
  put(CY(.047,.068,.49,32),M.maple,vt,0,.28,0);
  put(CY(.18,.202,.045,60),M.maple,vt,0,.023,0);
  const shelfEnd=new THREE.Group();shelfEnd.position.set(-.467,1.055,.245);frontW.add(shelfEnd);
  const kb2 = new THREE.Group(); kb2.position.set(-.08,0,.01);shelfEnd.add(kb2);
  const paint = std('#ffffff', { roughness: 0.6, map: noiseTex('#2d8a96', 5, 0.05, 128) });
  put(RB(.239,.013,.16,.004),paint,kb2,0,.0065,0);
  for(const side of [-1,1]){
    put(RB(.24,.077,.007,.002),paint,kb2,0,.0465,side*.0765);
    put(RB(.008,.077,.148,.002),paint,kb2,side*.116,.0465,0);
    put(CY(.004,.004,.035,12),M.oldBrass,kb2,side*.065,.083,-.079).rotation.z=Math.PI/2;
  }
  const lining=std('#e9d4a7',{roughness:.87});
  put(RB(.222,.029,.146,.004),lining,kb2,0,.028,0);
  // A little keepsake, illustrated for the visit.
  const drawing=ctex(600,470,(g,w,h)=>{
    g.fillStyle='#fff7df';g.fillRect(0,0,w,h);
    g.lineCap='round';g.lineWidth=8;
    for(let i=0;i<9;i++){
      g.beginPath();g.moveTo(12,394+i*4);g.lineTo(590,411-i*6);g.strokeStyle='#82af61';g.stroke();
    }
    for(let i=0;i<6;i++){
      g.strokeStyle=['#e96543','#f6a132','#eacd32','#65ad66','#599dbf','#7d63a7'][i];g.lineWidth=17;
      g.beginPath();g.arc(289,378,227-i*17,Math.PI,TAU);g.stroke();
    }
    g.fillStyle='#f7bf28';g.beginPath();g.arc(500,89,53,0,TAU);g.fill();
    g.font='bold 58px Georgia';g.fillStyle='#386079';g.textAlign='center';g.fillText('Felicidade',261,89);
  });
  const card=put(RB(.137,.003,.112,.001),[lining,lining,std('#fff',{map:drawing}),lining,lining,lining],kb2,-.035,.055,0);
  card.rotation.y=.12;
  for(const [i,c] of ['#e35b45','#fbb83f','#2b9087','#438ec6'].entries()){
    const mat=std(c,{roughness:.63}),x=.051+i*.014;
    put(CY(.005,.005,.09,12),mat,kb2,x,.05,.009).rotation.x=Math.PI/2;
    put(CY(.005,.0001,.016,12),lining,kb2,x,.05,-.044).rotation.x=Math.PI/2;
    put(CY(.0018,.0001,.006,12),mat,kb2,x,.05,-.052).rotation.x=Math.PI/2;
  }
  const lidPivot = new THREE.Group(); lidPivot.position.set(0, 0.085, -0.082); kb2.add(lidPivot);
  put(RB(0.25, 0.022, 0.168, 0.006), [paint, paint, std('#ffffff', { map: lidTex(), roughness: 0.55 }), paint, paint, paint], lidPivot, 0, 0.011, 0.083);
  const ribbon = put(new THREE.PlaneGeometry(0.018, 0.08), std('#c9343e', { side: THREE.DoubleSide }), kb2, 0.06, 0.06, 0.083); ribbon.rotation.x = 0.2;
  const mem = put(RB(0.15, 0.022, 0.21, 0.004), [pageEdge, std('#8d2f2a'), std('#ffffff', { map: bookCoverTex('#8d2f2a', 'Memórias do Coração', '#f3e9d6', 4), roughness: 0.7 }), std('#8d2f2a'), pageEdge, pageEdge], shelfEnd, .15,.011,0);
  addObject('felicidade', kb2, { dir: [-0.3, 0.9, 0.85], size: 0.32 });
  addObject('memory',mem,{dir:[0,1,1],size:.28});
  onFocus('memory',k=>{mem.position.y=.011+.03*k;mem.rotation.x=k*.16});
  onFocus('felicidade', k => { lidPivot.rotation.x = -k * 1.61; card.position.y=.055+.043*k;card.rotation.x=.36*k; });
  // his story album lies open on the low table, for visitors
  vt.add(a1); a1.position.set(-.107, VT, 0.0); a1.scale.setScalar(.754); a1.rotation.y = 0;
  addObject('albums',a1,{dir:[0,1,.87],size:.55,noProxy:true});
  views.albums.fixed=vt.localToWorld(new THREE.Vector3(0,VT+.026,0));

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
  carcass(cab, M.maple, -CW / 2, CW / 2, 0.06, CH, 0.01, CD + 0.008, { dividers: [0], rails: [.383, .697] });
  put(RB(CW + 0.04, 0.035, CD + 0.03, 0.008), M.maple, cab, 0, CH + 0.0175, CD / 2 + 0.02);
  put(RB(CW - 0.04, 0.06, CD - 0.03, 0.006), M.mapleEdge, cab, 0, 0.03, CD / 2);
  const cabLabels = [['Correspondência', '1961–1979'], ['Correspondência', '1980–1999'], ['Correspondência', '2000–'], ['Imprensa', 'recortes'], ['Projetos', 'Felicidade · Lev'], ['Eventos', 'Kinus · jantares']];
  // six file drawers, each one pulls out on its runners to show the hanging files and their tabs
  const CAB_TABS = [['1961–64', '1965–69', '1970–74', '1975–79'], ['1980–84', '1985–89', '1990–94', '1995–99'], ['2000–04', '2005–09', '2010–14', '2015–'],
    ['Jornais', 'Revistas', 'Televisão', 'Exterior'], ['Felicidade', 'Lev', 'Tanya', 'Escolas'], ['Kinus', 'Jantares', 'Chanucá', 'Lag BaOmer']];
  for (let r = 0; r < 3; r++) for (let c = 0; c < 2; c++) {
    const fx = (c - 0.5) * (CW / 2 - .009), fy = .54 + (1-r)*.314, fw = CW / 2 - 0.033, k = r * 2 + c;
    const handle = (g, t) => {
      put(CY(0.006, 0.006, 0.12, 12), M.oldBrass, g, 0, 0.06, t + 0.025).rotation.z = Math.PI / 2;
      for (const ex of [-0.055, 0.055]) put(CY(0.005, 0.005, 0.016, 10), M.oldBrass, g, ex, 0.06, t + 0.017).rotation.x = Math.PI / 2;
      put(B(0.12, 0.048, 0.003), M.oldBrass, g, 0, -0.035, t + 0.0015);
      put(new THREE.PlaneGeometry(0.106, 0.038), std('#ffffff', { map: labelTex(...cabLabels[k]), roughness: 0.8 }), g, 0, -0.035, t + 0.0033);
    };
    const inner = drawerBox(cab, `cab-${k + 1}`, cabLabels[k].join(' '), fx - fw / 2, fx + fw / 2, fy - .145, fy + .145, CD + 0.008, CD - 0.05, M.mapleEdge, M.maple, 0.34,
      lookInto(cab,[fx,fy+.079,CD+.175],.36,.795), { handle, kind: 'File drawer' });
    stored['file'+k]='cab-'+(k+1);
    keep('file'+k,inner,g=>hangingFiles(g,fw-.02,CD-.06,CAB_TABS[k],50+k));
  }
  [['Shluchim', 'Brasil', '#1f2c46'], ['Kinus', '5760–5779', '#7a1f2b'], ['Suriname', 'Bar Mitzvah', '#25402f'], ['Chanucá', 'praças', '#b8892f'], ['Doações', 'recibos', '#3b2418']].forEach(([t, y, c], i) => {
    const m = std('#ffffff', { map: binderTex(t, y, c), roughness: 0.5 }), g = std(c, { roughness: 0.45 });
    const spine=put(RB(.062,.29,.24,.005), [g,g,g,g,m,g], cab,.209+i*.066,CH+.18,CD/2+.06);
    addObject('cabinet',spine,{noProxy:true});
  });
  put(B(0.012, 0.16, 0.12), M.oldBrass, cab, .209 + 5 * 0.066 - 0.025, CH + 0.115, CD / 2 + 0.1);

  block(-CW / 2 - 0.02, CW / 2 + 0.02, FZ - CD - 0.04, FZ);
  // a potted plant at the other end of the cabinet
  {
    const plant = new THREE.Group(); plant.position.set(0.661, CH + 0.035, CD / 2 + 0.02); cab.add(plant);
    put(new THREE.LatheGeometry([V2(0, 0), V2(0.06, 0), V2(0.075, 0.12), V2(0.08, 0.125), V2(0.08, 0.14), V2(0.07, 0.14), V2(0, 0.13)], 32), std('#ffffff', { roughness: 0.85, map: noiseTex('#e9e4da', 3, 0.05, 128) }), plant);
    const leafShape = new THREE.Shape(); leafShape.moveTo(0.5, 0); leafShape.bezierCurveTo(0.9, 0.12, 0.98, 0.7, 0.5, 1); leafShape.bezierCurveTo(0.02, 0.7, 0.1, 0.12, 0.5, 0);
    const leafG = new THREE.ShapeGeometry(leafShape, 12); leafG.translate(-0.5, 0, 0);
    const verts=leafG.attributes.position;
    for(let i=0;i<verts.count;i++){
      const u=verts.getX(i),v=verts.getY(i);
      verts.setZ(i,.43*u*u-.37*v*v+.11*Math.sin(4*v)*u);
    }
    leafG.computeVertexNormals();
    put(CY(.069,.069,.01,32),std('#452f22'),plant,0,.135,0);
    const leafM = std('#ffffff', { map: leafTex(), roughness: 0.55, side: THREE.DoubleSide });
    const lr = rng(99);
    for (let i = 0; i < 16; i++) {
      const a = i * 2.4, h = 0.16 + lr() * 0.26, rad = 0.05 + lr() * 0.14, s = 0.06 + lr() * 0.06;
      const end = new THREE.Vector3(Math.sin(a) * rad, h, Math.cos(a) * rad);
      const curve = new THREE.QuadraticBezierCurve3(new THREE.Vector3(0, 0.13, 0), new THREE.Vector3(end.x * 0.3, h * 0.8, end.z * 0.3), end);
      put(new THREE.TubeGeometry(curve, 8, 0.0025, 5), std('#4c6b35'), plant);
      const lf = put(leafG, leafM, plant, end.x, end.y, end.z); lf.scale.set(s*.87,s*1.37,s); lf.rotation.set(0.7 + lr() * 0.6, a, 0, 'YXZ');
    }
  }
  // Family album alongside the open book, behind the lamp
  const fam = closedAlbum(desk,-.407,.763,-.88,0, '#2a3d2c', 'The Alpern Family', 'Children · grandchildren', 64, true, { file: 'haggadah-tzuf-amarim.jpg', x: 330, y: 238, w: 215, h: 300 });
  addObject('family', fam.g, { dir: [0, 1, 0.8] });
  onFocus('family', k => { fam.hinge.rotation.z = k * 1.46; }); // the cover stands up, clear of the photograph beside it
  wallPhoto('rua-chabad', frontW, FU(-1.4), 2.01, 0.66, 0.54, 0.52, 0.4);

  // the door, cream with white applied mouldings, chrome hinges on the side of the letters
  const door = new THREE.Group(); door.position.set(DOOR_U, 0, 0); leftW.add(door);
  {
    const doorM = std('#efe5cd', { roughness: 0.5, bumpMap: T.paper, bumpScale: 0.2 });
    put(RB(0.82, 2.08, 0.042, 0.004), doorM, door, 0, 1.04, 0.012);
    const mould = (cx, cy, w, h) => { const t = 0.024; for (const [x, y, bw, bh] of [[cx, cy + h / 2 - t / 2, w, t], [cx, cy - h / 2 + t / 2, w, t], [cx - w / 2 + t / 2, cy, t, h - 2 * t], [cx + w / 2 - t / 2, cy, t, h - 2 * t]]) put(RB(bw, bh, 0.012, 0.004), M.trim, door, x, y, 0.038); };
    mould(0, 1.427, .606,1.115); mould(0,.485,.606,.558);
    for(const [yy,hh] of [[1.427,1.115],[.485,.558]])for(const side of [-1,1]){
      put(RB(.009,hh-.028,.009,.004),M.trim,door,side*.289,yy,.046);
      put(RB(.579,.009,.009,.004),M.trim,door,0,yy+side*(hh/2-.014),.046);
    }
    for(const side of [-1,1])for(const dx of [.425,.47])put(RB(.013,2.155,.018,.004),M.trim,door,side*dx,1.0775,.031);
    put(RB(.975,.013,.018,.004),M.trim,door,0,2.136,.031);
    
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
  const sw = new THREE.Group(); sw.position.set(LU(.579), 1.15, 0); leftW.add(sw);
  put(RB(.085,.128,.006,.003),std('#aea18f'),sw,0,0,.003);
  put(RB(.043,.074,.005,.002),std('#645b4f'),sw,0,0,.010);
  for(const y of [-.049,.049]){
    put(CY(.0035,.0035,.0015,16),M.chrome,sw,0,y,.009).rotation.x=Math.PI/2;
    put(B(.004,.0007,.001),M.black,sw,0,y,.01).rotation.z=y*14;
  }
  put(RB(0.078, 0.122, 0.008, 0.003), std('#f5f3ee', { roughness: 0.35 }), sw, 0, 0, 0.004);
  const rocker = put(RB(.037,.066,.014,.004), std('#fbfaf7', { roughness: 0.3 }), sw, 0, 0, 0.017);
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
  addObject('clock', wallClock, { dir: [0, -0.34, 1], size: 0.66 });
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

  // the coat stand beside the shelves, his hat and coat on it
  const coat = new THREE.Group(); coat.position.set(-RW + 0.285, 0, 2.10); coat.rotation.y = -Math.PI / 2 + .18; room.add(coat);
  block(-RW, -RW + .56, 1.82, 2.38);
  const ebony = std('#1d1713', { map: T.walnut2, roughness: 0.4 });
  put(CY(0.17, 0.2, 0.035, 40), ebony, coat, 0, 0.0175, 0);
  put(CY(0.016, 0.02, 1.9, 20), ebony, coat, 0, 0.97, 0);
  put(new THREE.SphereGeometry(0.03, 20, 14), ebony, coat, 0, 1.92, 0);
  // the hat rests on the knob: the dent of its crown sits on the knob's top, the brim clear above the coat
  const hat=new THREE.Group();hat.position.set(-.005,1.858,-.018);hat.rotation.set(.10,-.38,-.082);coat.add(hat);
  tailorCoat(coat,hat,M.oldBrass,M.honeyDark);
  for(const sign of [-1,1]){
    const path=new THREE.CatmullRomCurve3([[0,1.64,0],[.062*sign,1.657,.01],[.096*sign,1.70,.008],[.11*sign,1.745,0]].map(p=>new THREE.Vector3(...p)));
    put(new THREE.TubeGeometry(path,20,.006,8),M.brass,coat);
    put(new THREE.SphereGeometry(.011,16,10),M.oldBrass,coat,.11*sign,1.745,0);
  }
  for(const y of [.037,.058,.18,1.586,1.63,1.873])put(CY(.022,.023,.008,24),M.oldBrass,coat,0,y,0);
  // his portrait on the wall by the door, lit
  const portraitFrame=wallPhoto('portrait', leftW, LU(0.98), 2.12, 0.58, 0.68, 0.4, 0.47, { moldMat: moldM, mold: 0.045, fillet: true });
  {
    const pl2 = new THREE.Group(); pl2.position.set(LU(0.98), 2.18, 0.07); leftW.add(pl2);
    put(CY(.005,.005,.244,20),new THREE.MeshBasicMaterial({color:0xffedc1,toneMapped:false}),pl2,0,-.013,.004).rotation.z=Math.PI/2;
    const wash=new THREE.SpotLight('#ffda9f',.32,1.24,.83,.73,2);
    wash.name='galleryLight';wash.position.set(-RW+.155,2.208,.98);wash.target.position.set(-RW,1.684,.98);scene.add(wash,wash.target);
    put(CY(0.014, 0.014, 0.28, 24), M.brass, pl2, 0, 0, 0).rotation.z = Math.PI / 2;
    put(CY(0.005, 0.005, 0.07, 10), M.brass, pl2, 0, -0.02, -0.035).rotation.x = Math.PI / 2;
  }

  // the right-hand side of the room: the sofa and the armchair in beige, a gallery of photographs above
  // ivory woven upholstery with a fine diamond lattice, as on the sofa he sits on in the films
  // Woven chevrons from the interview still. UVs follow actual fabric dimensions.
  const weave=cloth;
  function linen(color){return new THREE.MeshPhysicalMaterial({color,map:weave,bumpMap:weave,bumpScale:.0019,roughness:.92,sheen:.68,sheenColor:new THREE.Color('#f9f8f3'),sheenRoughness:.86,vertexColors:true})}
  const beige=linen('#fffef8'),beige2=linen('#fffffb'),welt=std('#d5cec0',{roughness:.96});
  function tailor(geo,w,h,d,back=false,cush=false){
    const {position:p,uv,normal}=geo.attributes;
    const rgb=[];
    for(let i=0;i<p.count;i++){
      let x=p.getX(i),y=p.getY(i),z=p.getZ(i);
      const u=2*x/w,v=2*y/h,t=2*z/d,a=Math.abs(normal.getX(i)),b=Math.abs(normal.getY(i));
      const plane=a>.68?d:w,height=b>.68?d:h;
      uv.setXY(i,uv.getX(i)*plane/.332,uv.getY(i)*height/.332);
      const face=back?v:t,ed=Math.max(Math.abs(u),Math.abs(face));
      let occlusion=.93-.17*Math.pow(Math.abs(u),7)-.12*Math.pow(Math.abs(face),6);
      if(cush){
        const full=(1-u*u)*(1-face*face),fold=(.004*Math.sin(u*24+face*6)+.002*Math.cos(u*55-face*13))*Math.pow(Math.abs(face),4);
        if(back){z+=t*(.043*full+fold);y+=.016*v*(1-u*u);occlusion*=.79+.21*THREE.MathUtils.smoothstep(v,-.98,-.52)}
        else{y+=v*(.021*full+fold);z+=.016*t*(1-u*u);occlusion*=.72+.28*THREE.MathUtils.smoothstep(t,-.72,0)}
        x*=1+.012*(1-v*v);
        occlusion+=.1*full+.05*fold*100;
      }else occlusion*=.69+.31*THREE.MathUtils.smoothstep(v,-1,.55);
      p.setXYZ(i,x,y,z);rgb.push(occlusion,occlusion,occlusion);
    }
    geo.setAttribute('color',new THREE.Float32BufferAttribute(rgb,3));geo.computeVertexNormals();return geo;
  }
  const legM = std('#2a1c12', { roughness: 0.4 });
  function seat(x, z, ry, len, n) {
    const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; room.add(g);
    const D = 0.9, arm = 0.158, inner = len - 2 * arm, sw = inner / n;
    function cushion(w,h,d,x,y,z,back=false){
      const geo=tailor(new RoundedBoxGeometry(w,h,d,lite?5:9,.065),w,h,d,back,true);
      const m=put(geo,beige2,g,x,y,z);if(back)m.rotation.x=-.17;
      // Fine welt stitched around the front edge of each cushion.
      const A=w/2-.032,H=(back?h:d)/2-.032,rad=.055,points=[];
      for(let k=0;k<4;k++)for(let j=0;j<=8;j++){
        const q=Math.PI/2*(k+j/8),X=(k===0||k===3?1:-1)*(A-rad)+rad*Math.cos(q),Y=(k<2?1:-1)*(H-rad)+rad*Math.sin(q);
        const dist=(back?d:h)/2-.007+.004*(1-X*X/A/A);
        points.push(back?new THREE.Vector3(X,Y,dist):new THREE.Vector3(X,dist,Y));
      }
      const seam=new THREE.CatmullRomCurve3(points,true);
      const piping=put(new THREE.TubeGeometry(seam,112,.0026,6,true),welt,g,x,y,z);piping.rotation.x=m.rotation.x;piping.castShadow=false;
    }
    const padded=(w,h,d,r,x,y,z)=>put(tailor(new RoundedBoxGeometry(w,h,d,5,r),w,h,d),beige,g,x,y,z);
    padded(len,.255,D,.045,0,.211,0);
    for (let i = 0; i < n; i++) cushion(sw-.009,.156,D-.225,-inner/2+sw*(i+.5),.417,.115);
    // low rounded arms, and a low back with a soft rounded top, cushions plump against it
    for (const sx of [-1, 1]) padded(arm,.545,D,.078,sx*(len-arm)/2,.353,0);
    padded(len,.72,.22,.1,0,.44,-D/2+.11);
    for(let i=0;i<n;i++)cushion(sw-.008,.455,.179,-inner/2+sw*(i+.5),.702,-.213,true);
    for (const [lx, lz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) put(CY(0.022, 0.017, 0.08, 12), legM, g, lx * (len / 2 - 0.06), 0.04, lz * (D / 2 - 0.06));
    return g;
  }
  // Four places to sit, each approached from the open side of the group.
  for (const [id,x,z,angle,width,n] of [['sit-north',1.264,.926,.95,.976,1],['sit-sofa',1.936,2.815,0,1.85,2],['sit-south',1.29,4.364,-.94,.976,1]]) {
    const piece=seat(x,z,-Math.PI/2+angle,width,n);
    addObject(id,piece,{noView:true,noProxy:true});
    const radius=n===2?.935:.667;
    block(n===2?1.46:x-radius,n===2?RW:x+radius,z-radius,z+radius);
    toggles[id]=()=>goPlace(id);
  }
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
      const rope = new THREE.TubeGeometry(curve, Math.ceil(segs/2), 0.015, 9, true);
      const uv = rope.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setX(i, uv.getX(i) * L / 0.036);
      const m = put(rope, ropeM, parent, 0, 0, 0.011); m.castShadow = false;
      const band = put(new THREE.TubeGeometry(curve, Math.ceil(segs/2), 0.03, 8, true), M.trim, parent, 0, 0, 0.002); band.scale.z = 0.2; band.castShadow = false;
    }
    for (const [z0, z1] of [[0.06,1.69],[1.81,3.73],[3.85,4.88]]) {
      const u0 = RU(z0), u1 = RU(z1);
      ropePanel(rightW, u0, u1, 0.2, 0.92, 0.075);
      ropePanel(rightW, u0, u1, 1.04, 2.74, 0.11);
    }
  }
  // the gallery of photographs over the credenza
  [['inauguration', 'city-hall', 'curitiba'], ['suriname', 'meeting', 'ceremony']].forEach((row, r) => row.forEach((key, c) => {
    wallPhoto(key, rightW, RU(-1.97 + c * 0.59), 2.24 - r * 0.47, 0.46, 0.37, 0.34, 0.25);
  }));
  // the sanctuary he built, over the armchair
  wallPhoto('sanctuary', rightW, RU(4.365), 2.07, .805, .43, .655, .251, { moldMat: moldM, mold: 0.04 });
  // The regional Kinus, in the panel above the armchair.
  wallPhoto('congresso', rightW, RU(.881), 2.19, 1.06,.632,.887,.48,{fillet:true});

  // evening: the switch by the door dims the sun and lights the room
  const daylight={value:1};let eveOn = false, eveK = 0, envDay = scene.environmentIntensity;
  // Night, with the ceiling lights switched off: no sun, only the street's glow in the glass, the desk
  // lamp, the iMac's screen and the picture lights over the portraits.
  const glassDay=glassM.color.clone(),glassNight=new THREE.Color(.04,.042,.056).multiplyScalar(soft?1.4:GLASS_GAIN/1.65);
  const dayColor=new THREE.Color('#ffe7cc'),duskColor=new THREE.Color('#ffac68');
  // the ceiling lights, brighter than before; their lenses glow while they are on
  const DOWN=soft?1.35:3.0,discDay=new THREE.Color('#fff2da').multiplyScalar(2.3),discOff=new THREE.Color('#3f3a35');
  const galleries=[];scene.traverse(o=>{if(o.isLight&&o.name==='galleryLight')galleries.push(o)});
  for(const g of galleries)g.userData.day=g.intensity;
  // how bright the room is at night, relative to the day, for reflections captured in the other state
  const NIGHT_ENV=.09,envAt=k=>1+(NIGHT_ENV-1)*k;let envCapK=0;
  function applyEvening(k){
    daylight.value=1-.9*k;reflectedLamps.value=1-k;
    for(const s of suns){s.intensity=6.35*(1-k);s.color.copy(dayColor).lerp(duskColor,k)}
    for(const l of winLights){l.intensity=2.55-2.3*k;l.color.copy(dayColor).lerp(duskColor,k)}
    glassM.color.copy(glassDay).lerp(glassNight,k);
    torahGlass.color.copy(glassM.color);glassM2.color.copy(glassM.color);
    beamMat.uniforms.intensity.value=.012*(1-k);
    dust.material.opacity=.38-.34*k;
    scene.environmentIntensity=GIMODE?envDay*envAt(k)/envAt(envCapK):envDay*(1.19-.9*k)+.025*lampK;
    if(GIMODE)GI.uniforms.giMix.value=k;
    bounce.intensity=.11-.09*k;fill.intensity=.21-.19*k;
    hemi.intensity=.55-.46*k+.065*lampK;
    if(soft){
      hemi.intensity=1.426-.95*k+.092*lampK;
      const wash=scene.getObjectByName('windowWash');
      if(wash){wash.intensity=2.1-1.9*k;wash.color.copy(dayColor).lerp(duskColor,k)}
    }
    for(const g of galleries)g.intensity=g.userData.day*(1+.45*k);
    // the eye adapts to the dark, part of the way: the room stays legible and still looks like night
    if(pipe)pipe.finish.uniforms.adaptHi.value=1.55+.3*k;
    for(const d of downs){if(d.l)d.l.intensity=DOWN*(1-k);else d.m.color.copy(discDay).lerp(discOff,k)}
  }
  toggles.switch = () => { eveOn = !eveOn; rocker.rotation.x = eveOn ? 0.16 : -0.16; sfx('click'); };
  rocker.rotation.x = -0.16;

  // everything that opens answers to its own name when clicked
  for (const [id, part] of openParts) addObject(id, part, { noView: true, noProxy: true });
  for(const [id,g] of collections){
    addObject(id,g,{pad:.026});
    if(id.startsWith('file'))views[id].local.y=.201;
    const h=g.position.y;onFocus(id,k=>{g.position.y=h+.013*k});
  }
  // ---------- photographs, when supplied ----------
  const loader = new THREE.TextureLoader();
  function fitPhoto(mesh, file, aspect, crop) {
    if (!file) return;
    const [ct = 0, cr = 0, cb = 0, cl = 0] = crop || [];
    photoWaits.push(new Promise(res => loader.load(photoBase + file, (t) => {
      t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = ANISO;
      let rx = 1 - cl - cr, ry = 1 - ct - cb, ox = cl, oy = cb;
      const a = (t.image.width * rx) / (t.image.height * ry);
      if(a>aspect) mesh.scale.y*=aspect/a;else mesh.scale.x*=a/aspect;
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
  let composer = null, gtao = null, bloom = null, finish = null, pipe = null;
  if(!soft && GIMODE && ctx.getExtension("EXT_color_buffer_float"))try {
    pipe = new StudyPipeline(renderer, scene, camera, { samples: DPR > 1.3 ? 2 : 4, maxStill: PHONE ? 8 : 18, aoSamples: PHONE ? 8 : 12, pdSamples: PHONE ? 8 : 12, exposure: EXPOSURE, toneMapping: TONE });
    pipe.setSize(innerWidth, innerHeight, DPR);
    ({ gtao, bloom } = pipe);
    // glass with light behind it, the backdrop and the lamps' lenses take no occlusion
    keepFromAO(outside.material); for (const d of downs) if (d.m) keepFromAO(d.m); for (const m of [glassM, glassM2, torahGlass]) keepFromAO(m);
  } catch (e) { console.warn('Post-processing unavailable', e); pipe = null; }
  else if(!soft && ctx.getExtension("EXT_color_buffer_float"))try {     const rt = new THREE.WebGLRenderTarget(innerWidth * DPR, innerHeight * DPR, { type: THREE.HalfFloatType, samples: DPR > 1.3 ? 2 : 4 });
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
    bloom = new UnrealBloomPass(new THREE.Vector2(innerWidth, innerHeight), 0.173, 0.64, 1.04);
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
  const camPos = new THREE.Vector3(-0.45, 1.55, 2.87), camTarget = new THREE.Vector3(0.18, 1.16, -1.72);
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
  // Shift the lens, never the visitor, to make space for a reading panel.
  let shiftX=0,shiftY=0;
  function frameLens(dt) {
    const x=mode.side==='right'?mode.frac/2:0,y=mode.side==='bottom'?(mode.frac-topBand())/2:0;
    const a=reduced||!tw?1:Math.min(1,11*dt);
    shiftX+=(x-shiftX)*a;shiftY+=(y-shiftY)*a;
    if(shiftX||shiftY)camera.setViewOffset(innerWidth,innerHeight,innerWidth*shiftX,innerHeight*shiftY,innerWidth,innerHeight);
    else if(camera.view?.enabled)camera.clearViewOffset();
  }
  // on phones the page's header covers the top of the view: keep what we frame below it
  function topBand() {
    if (innerWidth > 760) return 0;
    const b = document.querySelector('.bar');
    return b ? Math.min(0.3, b.offsetHeight / innerHeight) : 0;
  }
  function homeView(side, frac) {
    // standing just inside the room, looking down its length to the desk and the windows
    const pos = new THREE.Vector3(-.73,1.314,1.39), target = new THREE.Vector3(-.302,1.396,-1.95);
    if(camera.aspect>=1.22){
      pos.z+=Math.min(1.14,Math.max(-.19,4.89/camera.aspect-2.68));
      target.y-=.026;
    }else pos.z+=.99;
    if(camera.aspect<.9){pos.set(.035,1.356,3.17);target.set(.06,1.315,-1.8)}
    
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
    if(stored[id]){
      const d=drawers[stored[id]],v=drawerView(d);
      if(d.kind==='Cupboard'&&['press','honours','candles','archive','blessings'].includes(id)){
        const at=views[id].root.localToWorld(views[id].local.clone());
        v.target.lerp(at,.86);v.pos.y=v.target.y+.115;
      }
      return v;
    }
    if (dd) {
      const z0 = dd.g.position.z; dd.g.position.z = -0.711 + (dd.low ? 0.36 : 0.33); dd.g.updateMatrixWorld(true);
      target = v.root.localToWorld(v.local.clone()); dd.g.position.z = z0; dd.g.updateMatrixWorld(true);
    } else target = v.fixed || v.root.localToWorld(v.local.clone());
    const pos = target.clone().addScaledVector(v.dir, dist);
    if(id==='albums'){pos.x=1.18;pos.y=1.26;pos.z=1.49}
    if(id==='map'){pos.x=.982;pos.z=side==='bottom'?3.03:3.51}
    if(id==='writings'){pos.set(side==='bottom'?1.13:.44,1.18,3.23)}
    if(id==='videos'){pos.z=Math.max(-2.04,pos.z);pos.x=Math.max(.64,pos.x)}
    if(id==='wedding'||id==='yael'){pos.z=Math.max(-2.07,pos.z)}
    if(id==='photo-suriname')pos.x=Math.min(1.52,pos.x);
    if(id==='family')pos.set(.19,1.338,-1.885);
    if(id==='album-2')pos.set(1.446,1.337,-1.708);
    if(id==='memory'||id==='cabinet')pos.set(.456,1.515,4.225);
    if(id==='about'){pos.z=Math.max(-1.95,pos.z);pos.y=Math.min(1.67,pos.y)}
    if(id==='photo-suriname')pos.z=-1.68;
    if(id==='felicidade')pos.set(.539,1.548,4.322);
    if(id==='glasses')pos.set(-.36,1.167,-1.543);
    if(id==='antarctica')pos.set(1.395,1.23,-2.244);
    if(id==='award')pos.set(-1.59,1.132,-2.369);
    if(id==='together')pos.set(-1.62,1.128,-1.211);
    if(id==='about')pos.set(-.095,1.41,-1.887);

    if(id==='barmitzvah'){
      // The paper is flat. Keep the sight line beyond the front edge of the desk.
      pos.copy(target).add(new THREE.Vector3(.015,side==='bottom'?.525:.40,-.176));
    }
    if(dd){pos.z=Math.max(-2.16,pos.z);pos.y=Math.max(.66,pos.y);}
    if(id==='pushka'){pos.x=-.674;pos.z=-.49;pos.y=.973}
    if(id==='bk-bcnews'||id==='bk-bencaos'||id==='bk-derher'){pos.y=target.y+.26;pos.x=target.x+.46}
    if(id==='esther')pos.x=Math.min(1.55,pos.x);
    if(pos.z>2.41&&pos.z<4.12&&pos.x< -1.92)pos.x=-1.92;
    if(id==='photo-sanctuary'||id==='photo-inauguration')pos.x=Math.max(-.9,pos.x);
    if(id==='emblem'||id==='scroll'||id==='basket'){pos.z=Math.max(-.26,pos.z);pos.y=1.94}

    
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
    if(reduced){tw=null;camPos.copy(pos);camTarget.copy(target);ptrDirty=true;repaint=true;return}
    const distance=camPos.distanceTo(pos);
    dur=Math.max(.38,Math.min(1.8,.35+distance*.285));
    if(distance<.05)dur=Math.min(.34,dur);
    const route = distance<.05?null:planRoute(camPos, pos);
    if (!route) {
      tw = { kind: 'line', p0: camPos.clone(), t0: camTarget.clone(), p1: pos.clone(), t1: target.clone(), k: 0, dur, arc: o.walk ? 0 : Math.min(0.3, camPos.distanceTo(pos) * 0.07) };
      return;
    }
    const curve=new THREE.CurvePath();
    for(let j=1;j<route.length;j++){
      const v=([x,z])=>new THREE.Vector3(x,0,z);
      curve.add(new THREE.LineCurve3(v(route[j-1]),v(route[j])));
    }
    const len = curve.getLength();
    tw = { kind: 'route',walk:o.walk, curve, p0: camPos.clone(), t0: camTarget.clone(), p1: pos.clone(), t1: target.clone(), y0: camPos.y, y1: pos.y, d0: Math.max(0.5, camPos.distanceTo(camTarget)), d1: Math.max(0.3, pos.distanceTo(target)), k: 0, dur: Math.max(dur, Math.min(2.52, .23 + len / (o.walk ? 2.17 : 3.55))) };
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
      {
        const yaw = turnAng(yawOf(_b), yawOf(_c), k), pit = pitOf(_b) + (pitOf(_c) - pitOf(_b)) * k, dl = _b.length() + (_c.length() - _b.length()) * k;
        camTarget.set(Math.sin(yaw) * Math.cos(pit), Math.sin(pit), Math.cos(yaw) * Math.cos(pit)).multiplyScalar(dl).add(camPos);
      }
      const rise=Math.sin(Math.PI*k)*tw.arc;camPos.y+=rise;camTarget.y+=rise;
    } else {
      // walk the route, looking first where we were looking, then ahead along the way, then at what we came to see
      tw.curve.getPointAt(k, camPos); camPos.y=THREE.MathUtils.lerp(THREE.MathUtils.lerp(tw.y0,1.58,smooth(0,.21,k)),tw.y1,smooth(.79,1,k));
      tw.curve.getPointAt(Math.min(1, k + 0.1), _a); _a.y = camPos.y; _a.sub(camPos);
      _b.copy(tw.t0).sub(tw.p0).normalize(); _c.copy(tw.t1).sub(tw.p1).normalize();
      if (_a.lengthSq() < 1e-6) _a.copy(_c); _a.y = 0; _a.normalize(); _a.y = -0.12; _a.normalize();
      const pit=pitOf(_b)*(1-smooth(0,.35,k))+pitOf(_c)*smooth(.65,1,k);
      let yaw=turnAng(yawOf(_b),yawOf(_c),smooth(0,1,k));
      if(tw.walk) yaw=turnAng(yaw,yawOf(_a),.68*Math.sin(k*Math.PI));
      _d.set(Math.sin(yaw) * Math.cos(pit), Math.sin(pit), Math.cos(yaw) * Math.cos(pit));
      camTarget.copy(camPos).addScaledVector(_d, tw.d0 + (tw.d1 - tw.d0) * k);
      if (tw.k >= 1) camTarget.copy(tw.t1);
    }
    if (tw.k >= 1) {const done=tw.done;tw=null;ptrDirty=true;done?.()}
  }
  function currentView() {
    if(mode.pose && mode.inspection)return mode.pose;
    if (mode.kind === 'obj' && views[mode.id]) return objView(mode.id, mode.side, mode.frac);
    if (mode.kind === 'pose') { const p = mode.pose.pos.clone(), t = mode.pose.target.clone();  return { pos: clampInside(p), target: t }; }
    return homeView(mode.side, mode.frac);
  }
  function apply(instant, dur = 1.5) {
    repaint=true;
    const v = currentView();
    zoomT = mode.zoom ?? 1;
    if (instant || reduced) { camPos.copy(v.pos); camTarget.copy(v.target); tw = null; ptrDirty=true;return; }
    flyTo(v.pos, v.target, dur);
  }

  // places one can go to, by name
  const PLACES = {
    shelves:{pos:[.425,1.17,3.28],target:[-2.32,1.17,3.28]},
    gallery:{pos:[.67,1.58,-.623],target:[2.31,1.28,-1.425]},
    'sit-north':{pos:[1.245,1.145,.954],target:[1.01,1.05,3.5]},
    'sit-sofa':{pos:[1.85,1.17,2.43],target:[-.7,1.12,1.93]},
    'sit-south':{pos:[1.256,1.145,4.31],target:[1.06,1.05,1.24]},
    overview: null,
    wide:{pos:[-.32,1.49,3.55],target:[-.1,1.23,-1.42]},
    desk: { pos: [-.16, 1.53, -.08], target: [-.18, .81, -1.12] },
    chair: { pos: [-.195, 1.22, -2.02], target: [-.195, .75, .03] },
    letters: { pos: [-.52,1.58,-1.37], target: [-2.45, 1.5, -1.81] },
    corner: {pos:[-1.005,1.598,-2.56],target:[-2.45,1.61,-2.66]},
    door:{pos:[-.32,1.43,.077],target:[-2.45,1.32,-.046]},
    windows: { pos: [0, 1.56, .62], target: [0, 1.88, -2.66] },
    sofa: { pos: [-1.47,1.37,2.727],target:[2,.995,2.59] },
    front: { pos: [0.3, 1.6, 0.45], target: [0, 1.53, 5.1] },
  };
  let place = 'overview';
  const hist = [];
  function snapshot() { return { zoom:zoomT,home: mode.kind === 'home' && !manual, place, pos: camPos.clone(), target: camTarget.clone() }; }
  function pushHistory() { if (tw) return; hist.push(snapshot()); if (hist.length > 24) hist.shift(); }
  function closeDrawers() { let any = false; for (const k in drawers) if (drawers[k].open) { drawers[k].open = false; any = true; } if (any) sfx('drawer'); }
  function goPlace(name) {
    stopFilm();
    if(name===place && !manual && !mode.inspection && !mode.drawer && !mode.walking && (mode.kind==='pose'||mode.kind==='home') && zoomT===1)return;
    if(mode.inspection && mode.back){hist.push(mode.back);if(hist.length>24)hist.shift()}
    else if(name!==place||manual||mode.kind!==(PLACES[name]?'pose':'home'))pushHistory();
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
    if(!inside){const [x,z]=nearestFree(camPos.x,camPos.z);walkTo(x,z);return} if (inside && !freeAt(nx, nz)) { if (freeAt(nx, camPos.z)) nz = camPos.z; else if (freeAt(camPos.x, nz)) nx = camPos.x; else return; }
    const p = clampInside(new THREE.Vector3(nx, camPos.y, nz)), dx = p.x - camPos.x, dz = p.z - camPos.z;
    if (mode.kind !== 'pose' || !mode.walking) { pushHistory(); stopFilm(); closeDrawers(); toggleCb('walk'); mode = { kind: 'pose', id: null, side: 'none', frac: 0, pose: { pos: camPos.clone(), target: camTarget.clone() }, walking: true }; focusedId = null; place = null; notify(); }
    camPos.x += dx; camPos.z += dz; camTarget.x += dx; camTarget.z += dz;
    if (Math.abs(camPos.y - EYE) > 0.004) { const dy = (EYE - camPos.y) * Math.min(1, dt * 3); camPos.y += dy; camTarget.y += dy; }
    mode.pose.pos.copy(camPos); mode.pose.target.copy(camTarget);
    tw = null; ptrDirty = true;
  }
  let navCb = () => {}, navKey = '';
  function canBack() { return Object.values(drawers).some(d=>d.open)||Math.abs(zoomT - 1) > 0.02 || hist.length > 0 || mode.kind !== 'home' || manual; }
  function notify() { const k = `${canBack()}|${place}|${mode.kind}|${mode.drawer}|${!!drawers[mode.drawer]?.open}`; if (k === navKey) return; navKey = k; navCb({ canBack: canBack(), place, kind: mode.kind,drawer:drawers[mode.drawer]?.open?mode.drawer:null }); }
  function goBack() {
    if(!mode.drawer&&Object.values(drawers).some(d=>d.open)){closeDrawers();notify();return true}
    if (!mode.drawer && Math.abs(zoomT - 1) > 0.02) { zoomT = 1; notify(); return true; }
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
      // The player is our own sandboxed frame: it may run and play, but it cannot open YouTube in a
      // new tab or take the page there (no popups, no top navigation), so a visitor never leaves the study.
      const q = new URLSearchParams({ autoplay: 1, controls: 0, rel: 0, playsinline: 1, iv_load_policy: 3, cc_load_policy: 0, fs: 0, disablekb: 1, enablejsapi: 1, origin: location.origin, ...(list.length > 1 ? { playlist: list.slice(1).join(',') } : {}) });
      const frame = document.createElement('iframe');
      frame.sandbox = 'allow-scripts allow-same-origin';
      frame.allow = 'autoplay; encrypted-media; picture-in-picture';
      frame.title = title; frame.width = frame.height = '100%'; frame.style.border = '0';
      frame.src = 'https://www.youtube-nocookie.com/embed/' + encodeURIComponent(list[0]) + '?' + q;
      mount.replaceWith(frame);
      yp = new YT.Player(frame, {
        events: {
          onReady: () => { ready = true; yp.getIframe().title = title; try { yp.unloadModule('captions'); } catch { /* none loaded */ } yp.playVideo(); onState(); },
          onError:()=>{if(!dead){stopFilm();opt.onFilmError?.(title)}},

          onStateChange: e => { state = e.data; onState(); },
        },
      });
    }).catch(() => { if (!dead){stopFilm();opt.onFilmError?.(title)} });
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
  // Only ray-test visible meshes. Aggregate bounds reject whole instance sets
  // (particularly the plant) before testing individual triangles.
  const pickMeshes=[],hits=[],sphere=new THREE.Sphere();
  function cachePickMeshes(){
    pickMeshes.length=0;
    room.traverseVisible(o=>{
      if(!o.isMesh||noPick.has(o)||o.userData.noPick)return;
      const source=o.isInstancedMesh?o:o.geometry;
      if(!source.boundingSphere)source.computeBoundingSphere();
      if(source.boundingSphere)pickMeshes.push([o,source.boundingSphere]);
    })
  }
  // what is under the pointer: an object's id, or a spot on the floor one can walk to
  function rayHit(x, y) {
    const r = canvas.getBoundingClientRect();
    ndc.set((x - r.left) / r.width * 2 - 1, -((y - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    let proxyId = null;
    hits.length=0;
    for(const [o,bounds] of pickMeshes){
      sphere.copy(bounds).applyMatrix4(o.matrixWorld);
      if(ray.ray.intersectsSphere(sphere))o.raycast(ray,hits);
    }
    hits.sort((a,b)=>a.distance-b.distance);
    for (const h of hits) {
      const o = h.object;
      if(!o.visible)continue;let a=o.parent;while(a&&a.visible)a=a.parent;if(a)continue;
      if (!o.isMesh || noPick.has(o) || o.userData.noPick) continue;
      if (o.userData.proxy) { proxyId ||= o.userData.id; continue; }
      const id = o.userData.pid || (o.userData.floor?proxyId:null);
      if (id) return { id };
      if (proxyId && drawers[drawerOf[proxyId]||stored[proxyId]]?.open) return {id:proxyId};
      if (o.userData.floor) return { id: null, floor: h.point };
      return { id: null };
    }
    return { id: proxyId };
  }
  const pickAt = (x, y) => rayHit(x, y).id;
  // a drawer is looked into from his side of the desk
  function drawerView(d) {
    if(d.view){
      const view=d.view();
      if(d.kind==='Cupboard'&&d.name.startsWith('Credenza behind')){
        view.pos.z=WZ+1.13;view.pos.x=view.target.x-.027;view.pos.y=view.target.y+.074;
      }
      if(d.kind==='Cupboard'&&camera.aspect<.8){
        view.pos.y=view.target.y+.086;
        // Keep the camera in the aisle between the credenza and desk.
        if(d.name.startsWith('Credenza behind')){
          view.pos.z=WZ+1.205;view.pos.x=view.target.x-.028;
        }
        if(d.name.startsWith('Console'))view.pos.x=Math.min(-1.34,view.pos.x+.075);
      }
      return view;
    }
    const c = d.g.parent.localToWorld(new THREE.Vector3(d.px, d.dy - 0.03, -0.711 + 0.33 - 0.13));
    const dir = new THREE.Vector3(...(d.low ? [0, 0.8, 1] : [0, 1, 0.55])).normalize().applyQuaternion(desk.quaternion);
    return { pos: c.clone().addScaledVector(dir, d.low ? .62 : camera.aspect<.72?.585:.52), target: c };
  }
  function toggleDrawer(id, force, direct=false) {
    const d = drawers[id];
    d.open = typeof force === 'boolean' ? force : !d.open;
    sfx(d.open?'drawer':'shut');
    if (!d.open) { if(mode.drawer===id)goBack();return; }
    for (const k in drawers) if (k !== id) drawers[k].open = false;
    manual=false;lookQ.set(0,0);zoomT=1;
    ptrDirty=true;
    if(!mode.drawer&&!mode.inspection)pushHistory();
    const v = drawerView(d);
    mode = { kind: 'pose', id: null, side: 'none', frac: 0, pose: v, drawer: id }; focusedId = null; place = null;
    flyTo(clampInside(v.pos), v.target, 1.3); notify();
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
    if (dragged || !canMove()) return;
    let hit=rayHit(e.clientX,e.clientY);
    const openID=Object.keys(drawers).find(k=>drawers[k].open);
    if(openID&&!hit.id&&!hit.floor){
      // Small, visible objects get a second chance on touch. Each ray still respects occlusion.
      for(const [dx,dy] of [[0,9],[9,0],[0,-9],[-9,0],[-13,12],[13,12],[-13,-12],[13,-12]]){
        const near=rayHit(e.clientX+dx,e.clientY+dy);
        if(near.id&&(stored[near.id]||drawerOf[near.id])===openID){hit=near;break}
      }
    }
    if(pickCb(null,hit.id))return;
    if (hit.id && toggles[hit.id]) { if(mode.inspection){mode={kind:'pose',pose:snapshot(),side:'none',frac:0};focusedId=null;tw=null;ptrDirty=true} toggles[hit.id](true); toggleCb(hit.id); return; }
    if (hit.id) { pickCb(hit.id); return; }

    if(!hit.id&&!hit.floor)return;
    if(hit.floor)closeDrawers();
    if (hit.floor && canMove()) walkTo(hit.floor.x, hit.floor.z);
  });

  // ---------- loop ----------
  let gesture=null;
  function pulse(root,kind){
    if(reduced||!root)return;
    gesture?.finish();
    const s=root.scale.clone(),y=root.position.y;
    gesture={t:0,finish(){root.scale.copy(s);root.position.y=y},
      draw(t){const v=Math.sin(t*Math.PI);
        root.scale.copy(s).multiplyScalar(1+(kind==='chocolate'?.046:.017)*v);
        if(kind==='chocolate')root.position.y=y+.009*v;
      }};
    repaint=true;
  }
  const hlColor = new THREE.Color('#ffd49a');
  const hlAmt = {};
  let wasMoving=false,shadowStamp=0;
  let slowFrame=false, lastDraw=-2000,wasChanging=true, pendingDraw=null, repaint=true;
  // A picture that has settled is not drawn again until something changes. A photograph or a page
  // arriving late is such a change: any texture refreshed (other than the iMac's slides) asks for a new frame.
  if (pipe) {
    const nu = Object.getOwnPropertyDescriptor(THREE.Texture.prototype, 'needsUpdate');
    Object.defineProperty(THREE.Texture.prototype, 'needsUpdate', { configurable: true, get: nu.get, set(v) { nu.set.call(this, v); if (v && this !== scrTex) repaint = true; } });
  }
  // Keep at most one software-rendered frame in flight. Poll without blocking input.
  function trackDraw(){
    if(soft&&!lost&&ctx.fenceSync){
      pendingDraw=ctx.fenceSync(ctx.SYNC_GPU_COMMANDS_COMPLETE,0);
      ctx.flush();
    }
  }
  let last = performance.now(), t0 = last, frames = 0, lastScreen = 0;

  renderer.shadowMap.needsUpdate = true;
  drawScreen(0);
  applyLamp(1);

  const camSig = new Float64Array(32);
  // what moves on its own, drawn over the settled picture: dust in the sun, the iMac's slides, the clock's hands, the floor ring
  const liveFrustum = new THREE.Frustum(), liveM = new THREE.Matrix4(), liveBox = new THREE.Box3();
  const liveThings = pipe ? [dust, beamGroup, scrMesh, hHour, hMin, hSec, ring] : [];
  for (const o of liveThings) o.traverse(c => c.layers.set(OVERLAY));
  if (pipe) scene.traverse(o => { if (o.isLight) o.layers.enable(OVERLAY); });
  function overlayInView() {
    liveM.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse); liveFrustum.setFromProjectionMatrix(liveM);
    for (const o of liveThings) { if (!o.visible) continue; liveBox.setFromObject(o); if (!liveBox.isEmpty() && liveFrustum.intersectsBox(liveBox)) return true; }
    return false;
  }
  function tick(now) {
    // while light is being baked the room must hold still: no transitions, captures or redraws
    if (lost || baking) { last = now; requestAnimationFrame(tick); return; }
    if(document.hidden||document.querySelector('dialog[open],#lightbox.open')||document.getElementById('book')?.classList.contains('open')||document.body.classList.contains('reading')||!document.querySelector('#loader').classList.contains('gone')){last=now;requestAnimationFrame(tick);return}
    if(pendingDraw){
      if(ctx.clientWaitSync(pendingDraw,0,0)===ctx.TIMEOUT_EXPIRED){
        requestAnimationFrame(tick);return;
      }
      ctx.deleteSync(pendingDraw);pendingDraw=null;
      if(now-lastDraw>220 && frames)slowFrame=true;
    }
    const rawDt = (now - last) / 1000, dt = Math.min(soft?.105:.05, rawDt); last = now;
    const t = (now - t0) / 1000;
    if(soft && wasChanging && frames>0 && rawDt>.21)slowFrame=true;
    const over=ptr?.pointerType==='mouse'&&ptrDirty&&!touches.size;
    const changing=!!(gesture||repaint||tw||manual&&lookQ.lengthSq()>.0000005||keys.size||(!soft&&over)||give||coinT>=0||Math.abs(zoom-zoomT)>.0001||lampK!==(lampOn?1:0)||eveK!==(eveOn?1:0)||animators.some(a=>Math.abs(a.k-(a.id===focusedId?1:0))>.0005)||Object.values(drawers).some(d=>d.k!==(d.open?1:0)));
    if(soft&&!changing&&over){
      ptrDirty=false;
      const hit=rayHit(ptr.clientX,ptr.clientY),id=hit.id;
      const name=id==='switch'?(eveOn?'Switch on the ceiling lights':'Switch off the ceiling lights'):
        id==='lamp'?(lampOn?'Switch off the lamp':'Switch on the lamp'):drawers[id]?drawers[id].name:labels[id];
      hoverCb(id,name,ptr.clientX,ptr.clientY);
      canvas.style.cursor=id?'pointer':'';
      hoverId=id;
    }
    if(pipe){
      // still: refine the picture until it settles, then draw only what moves on its own, 25 times a second
      if(frames>0&&!repaint&&!changing&&!wasChanging&&!film&&pipe.settled&&now-lastDraw<(PHONE?66:40)){requestAnimationFrame(tick);return}
    }
    else if(frames>0&&!repaint&&!changing&&(soft||!wasChanging)&&!film&&now-lastDraw<(soft?12000:42)){requestAnimationFrame(tick);return}
    lastDraw=now;wasChanging=changing;const repainting=repaint;repaint=false;let visual=false;
    const motionDt=soft&&slowFrame?Math.max(rawDt,.24):dt;
    if(tw)stepTween(Math.min(rawDt,tw.dur*(soft&&slowFrame?.30:.14)));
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
      zoom += (zoomT - zoom) * Math.min(1, reduced?1:rawDt*9); if (Math.abs(zoomT - zoom) < 1e-4) zoom = zoomT;
      camera.fov = baseFov * zoom; camera.updateProjectionMatrix(); ptrDirty = true;
    }
    const pf = manual||mode.portrait ? 0 : mode.kind === 'home' && mode.side === 'none' ? 1 : mode.kind === 'pose' && !mode.drawer ? 0.35 : 0.2;
    if(!soft){par.lerp(parT, Math.min(1, dt * 3.3));if(par.distanceToSquared(parT)<1e-8)par.copy(parT);}
    const breathe = reduced||soft||pipe||mode.portrait ? 0 : Math.sin(t * 0.5) * 0.005;
    frameLens(dt);
    camera.position.copy(camPos);
    camera.position.x += par.x * 0.12 * pf;
    camera.position.y += -par.y * 0.06 * pf + breathe;
    camera.lookAt(camTarget);
    tickClock();

    // hover: a label for things, a ring on the floor where a click walks to
    let ringOn = false;
    if (ptr && !tw && ptr.pointerType === 'mouse' && !touches.size) {
      if (ptrDirty || tw) {
        ptrDirty = false;
        const hit = rayHit(ptr.clientX, ptr.clientY), id = hit.id;
        if (id !== hoverId) { hoverId = id; canvas.style.cursor = id ? 'pointer' : ''; }
        const dl = id === 'switch' ? (eveOn ? 'Switch on the ceiling lights' : 'Switch off the ceiling lights') : id === 'lamp' ? `Desk lamp · switch ${lampOn ? 'off' : 'on'}` : id === 'chair' ? 'His chair · sit here' : drawers[id] ? `${drawers[id].kind || 'Drawer'} · ${drawers[id].name} · ${drawers[id].open ? 'close' : 'open'}` : id === 'pushka' && coins ? `Tzedakah box · ${coins} coin${coins > 1 ? 's' : ''} given` : null;
        hoverCb(id, dl || labels[id], ptr.clientX, ptr.clientY);
        ring.userData.hit = !soft && !id && hit.floor && canMove() && !tw ? hit.floor : null;
      }
      if (ring.userData.hit) { ring.position.set(ring.userData.hit.x, 0.004, ring.userData.hit.z); ringOn = true; }
    }
    ringT += ((ringOn ? 0.55 : 0) - ringT) * Math.min(1, dt * 10); if (Math.abs((ringOn ? 0.55 : 0) - ringT) < 0.003) ringT = ringOn ? 0.55 : 0; ringM.opacity = ringT; ring.visible = ringT > 0.01;
    for (const id in hl) {
      const tgt = id === hoverId && id !== focusedId ? 1 : 0, prev = hlAmt[id] || 0;
      if (prev === tgt) continue;
      let a = prev + (tgt - prev) * Math.min(1, dt * 8);
      if (Math.abs(tgt - a) < 0.003) a = tgt;
      hlAmt[id] = a; visual = true;
      for (const m of hl[id]) m.emissive.copy(m.userData.base).lerp(hlColor, a * 0.056);
    }
    let moving = false;
    if(gesture){
      gesture.t=Math.min(1,gesture.t+Math.min(rawDt*3.4,.43));
      gesture.draw(gesture.t);moving=true;
      if(gesture.t===1){gesture.finish();gesture=null}
    }
    for (const an of animators) {
      const tgt = an.id === focusedId ? 1 : 0;
      if (Math.abs(tgt - an.k) < 0.0005) continue;
      an.k += (tgt - an.k) * (reduced?1:Math.min(.61,motionDt*7));
      if (Math.abs(tgt - an.k) < 0.0005) an.k = tgt;
      an.fn(ease(an.k)); moving = true;
    }
    const lt = lampOn ? 1 : 0;
    if (lampK !== lt) { lampK += (lt - lampK) * Math.min(1, motionDt * 14); if (Math.abs(lt - lampK) < 0.002) lampK = lt; applyLamp(lampK); visual = true; }
    for (const id in drawers) {
      const d = drawers[id], dt2 = d.open ? 1 : 0;
      if (d.k === dt2) continue;
      d.k += (dt2 - d.k) * (reduced?1:Math.min(.62,rawDt*8.6)); if (Math.abs(dt2 - d.k) < 0.001) d.k = dt2;
      if(d.inner)d.inner.visible=d.k>0;
      if (d.apply) d.apply(ease(d.k)); else d.g.position.z = -0.711 + ease(d.k) * (d.low ? 0.36 : 0.33);
      moving = true;
    }
    const et = eveOn ? 1 : 0;
    if (eveK !== et) { eveK += (et - eveK) * Math.min(1, motionDt * 2.2); if (Math.abs(et - eveK) < 0.002) eveK = et; applyEvening(eveK); visual = true; if (GIMODE && eveK === et) { captureRoom(); applyEvening(eveK); } }
    if(give&&!tw){ give=false;if(mode.id==='pushka'){coinT=0;coin.visible=true;} }
    if (coinT >= 0) {
      visual = true;
      coinT += Math.min(motionDt,.28); const ck = Math.min(1, coinT / 0.55);
      coin.position.y=.192-ck*ck*.111;coin.rotation.y=Math.max(0,.68-ck)*4;
      if (ck >= 1) { coin.visible = false; coinT = -1; coins++;sfx('coin');
        const note=document.querySelector('#gave');note.textContent=coins===1?'One coin for tzedakah · Tap the tin to give again':coins+' coins for tzedakah';note.hidden=false;clearTimeout(note.timer);note.timer=setTimeout(()=>note.hidden=true,2900); }
    }
    if (moving && (!wasMoving || now-shadowStamp>65) || wasMoving&&!moving){
      renderer.shadowMap.needsUpdate=true;shadowStamp=now;
    }
    wasMoving=moving;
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
    if (now - lastScreen > (soft?500:85) && !film) { drawScreen(t); lastScreen = now; }
    let drawKind = 'move';
    if (pipe) {
      // a fresh picture when the view or anything lit in the room has changed; otherwise refine
      camera.updateMatrixWorld();
      const e = camera.matrixWorld.elements, pm = camera.projectionMatrix.elements;
      let camMoved = false;
      for (let i = 0; i < 16; i++) if (Math.abs(e[i] - camSig[i]) > 1e-6 || Math.abs(pm[i] - camSig[16 + i]) > 1e-6) { camMoved = true; break; }
      if (camMoved) for (let i = 0; i < 16; i++) { camSig[i] = e[i]; camSig[16 + i] = pm[i]; }
      drawKind = !frames || repainting || visual || moving || camMoved ? 'move' : pipe.settled ? 'overlay' : 'still';
      if (drawKind === 'overlay' && !overlayInView()) drawKind = null;
    }
    if (pipe) { if (drawKind) pipe.render(drawKind, t); } else if (composer) { finish.uniforms.time.value = t; composer.render(); } else renderer.render(scene, camera);
    if(moving||!frames||repaint)cachePickMeshes();
    trackDraw();updateFilm();
    if (frames % 15 === 0) notify();

    frames++;
    requestAnimationFrame(tick);
  }

  function resize() {
    repaint=true;
    const w = innerWidth, h = innerHeight;
    renderer.setSize(w, h, false); cssR.setSize(w, h);
    camera.aspect = w / h; fitFov();
    if (pipe) pipe.setSize(w, h, renderer.getPixelRatio());
    else if (composer) { composer.setSize(w, h); finish.uniforms.texel.value.set(1 / (w * renderer.getPixelRatio()), 1 / (h * renderer.getPixelRatio())); }
    if(!manual&&!tw)apply(false,.34);
  }
  addEventListener('resize', resize);

  camera.aspect = innerWidth / innerHeight; fitFov();
  if (DEBUG) window.__dbg = { PHONE, THREE, scene, camera, renderer, suns, composer, pipe, gtao, bloom, views, camPos, camTarget, toggles, drawers, pickAt, rayHit, room, occ, region, GX, GN, freeAt, planRoute, goPlace, walkTo, PLACES, get mode() { return mode; }, get tw() { return tw; }, trace(n = 2000) { const out = []; let k = 0; while (tw && k++ < n) { stepTween(1 / 60); if (k % 10 === 0) out.push([+camPos.x.toFixed(2), +camPos.y.toFixed(2), +camPos.z.toFixed(2)]); } camera.position.copy(camPos); camera.lookAt(camTarget); return out; }, get degraded() { return degraded; }, get eve() { return eveK; }, get lamp() { return lampK; } };
  await step(0.94, 'Framing the photographs');
  await Promise.allSettled(photoWaits);
  if(soft) {
    const cache=new Map();
    function simple(m){
      if(!m.isMeshStandardMaterial)return m;
      if(cache.has(m))return cache.get(m);
      const n=new THREE.MeshLambertMaterial();
      for(const k of ['color','emissive','emissiveIntensity','emissiveMap','map','alphaTest','alphaMap','opacity','side','transparent','depthWrite','depthTest','vertexColors','toneMapped','polygonOffset','polygonOffsetFactor','polygonOffsetUnits'])n[k]=m[k];
      studioLight(n,m,daylight);cache.set(m,n);return n;
    }
    scene.traverse(o=>{
      if(o.isLight&&o!==hemi&&o!==lampLight&&o!==lampSpot&&o.name!=='galleryLight'&&o.name!=='down')o.visible=false;
      if(o.isMesh && o.material)o.material=Array.isArray(o.material)?o.material.map(simple):simple(o.material);
    });
    const sun=new THREE.DirectionalLight('#ffe4c2',2.1);sun.position.set(2,4,-4);scene.add(sun);
    hemi.intensity=1.65;hemi.groundColor.set('#c5ac97');
    sun.name='windowWash';
    const c=document.createElement('canvas');c.width=c.height=128;
    const g=c.getContext('2d'),grad=g.createRadialGradient(64,64,0,64,64,64);
    grad.addColorStop(0,'#291606ba');grad.addColorStop(.67,'#25150aa0');grad.addColorStop(1,'#311a0d00');g.fillStyle=grad;g.fillRect(0,0,128,128);
    const mat=new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c),transparent:true,depthWrite:false});
    // Contact shadows follow the feet even when ambient occlusion is unavailable.
    for(const [x,z,angle,w] of [[1.264,.926,.95,.976],[1.936,2.815,0,1.85],[1.29,4.364,-.94,.976]]){
      const a=angle-Math.PI/2;
      for(const sign of [-1,1])for(const end of [-1,1]){
        const dx=sign*(w/2-.06),dz=end*.39;
        foot(x+dx*Math.cos(a)+dz*Math.sin(a),z-dx*Math.sin(a)+dz*Math.cos(a),.26,.25,.006);
      }
      const shade=new THREE.Mesh(new THREE.PlaneGeometry(w*1.39,1.32),mat);
      shade.rotation.order='YXZ';shade.rotation.set(-Math.PI/2,a,0);shade.position.set(x,.004,z);
      shade.userData.noPick=true;room.add(shade);
    }
    function foot(x,z,w,h,y){
      const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),mat);m.rotation.x=-Math.PI/2;m.position.set(x,y,z);m.userData.noPick=true;room.add(m);
    }
  }
  const atlas=document.createElement('canvas');
  const paneSize=PHONE?256:512;
  atlas.width=paneSize*3;atlas.height=paneSize*2;
  const paneContext=atlas.getContext('2d');
  glassPanes.forEach(({mesh},n)=>paneContext.drawImage(mesh.material.map.image,n*paneSize,0,paneSize,paneSize*2));
  const reflectionTex=new THREE.CanvasTexture(atlas);reflectionTex.colorSpace=THREE.SRGBColorSpace;
  if(!GIMODE){
    glazing(floor,reflectionTex,daylight,'stone');
    glazing(desktop,reflectionTex,daylight,'lacquer');
    glazing(writingPad,reflectionTex,daylight,'leather');
    const roomWall=room.children.find(o=>o.isMesh && o.material?.map===T.plaster);
    if(roomWall)bakedSurface(roomWall.material,irradiance,daylight,'wall',soft);
    for(const o of [floor,desktop,writingPad])bakedSurface(o.material,irradiance,daylight,o===floor?'floor':'desk',soft);
  }
  await step(0.95, 'Preparing the textures');
  // Contents keep their own interaction targets but do not draw through shut drawers.
  for(const d of Object.values(drawers))if(d.inner)d.inner.visible=d.open;
  const texs = new Set();
  scene.traverse(o => { const ms = o.material ? (Array.isArray(o.material) ? o.material : [o.material]) : []; for (const m of ms) for (const k of ['map', 'bumpMap', 'alphaMap']) if (m[k]) texs.add(m[k]); });
  let ti = 0;
  if(!soft)for (const tx of texs) { renderer.initTexture(tx); if (++ti % 10 === 0) await step(0.95 + 0.03 * ti / texs.size, 'Preparing the textures'); }
  await step(0.985, 'Warming up the lights');
  apply(true);
  if (DEBUG) window.__loadLog.push(['compile start', Math.round(performance.now())]);
  // compile for the target the room is really drawn into (the composer's buffer, or the screen without one):
  // the shaders differ, and compiling the wrong set only doubles the wait
  try { if (!soft&&renderer.compileAsync) { renderer.setRenderTarget(pipe ? pipe.sceneRT : composer ? composer.readBuffer : null); await renderer.compileAsync(scene, camera); } } catch { /* compiled on the first frame instead */ } finally { renderer.setRenderTarget(null); }
  if (DEBUG) window.__loadLog.push(['compiled', Math.round(performance.now())]);
  // The room lights itself: capture it from the middle, twice, so light bounces off walls and floor
  // and the polished granite reflects the real room. With baked light, the capture is projected
  // back onto the room's walls, so each reflection comes from where it really is.
  const ENV_AT = new THREE.Vector3(0.1, 1.3, -0.4);
  let envTex = null;
  function captureRoom() {
    try {
      const crt = new THREE.WebGLCubeRenderTarget(ENV_SIZE, { type: THREE.HalfFloatType });
      const cc = new THREE.CubeCamera(0.05, 20, crt); cc.position.copy(ENV_AT); scene.add(cc);
      const shown = [dust.visible, beamGroup.visible, ring.visible];
      dust.visible = false; beamGroup.visible = false; ring.visible = false;
      if (GIMODE) {
        const U = GI.uniforms; U.giRef.value.copy(ENV_AT);
        U.boxMin.value.set(-RW, 0, WZ); U.boxMax.value.set(RW, RH, FZ); U.boxOn.value = 1;
      }
      for (let pass = 0; pass < (soft?0:2); pass++) {
        renderer.shadowMap.needsUpdate = pass===0;
        if (GIMODE) scene.environmentIntensity = pass ? ENV_K : 0;
        cc.update(renderer, scene);
        const env = pmrem.fromCubemap(crt.texture).texture;
        scene.environment = env; envTex?.dispose(); envTex = env;
        scene.environmentIntensity = envDay = GIMODE ? ENV_K : 0.55;
      }
      envCapK = eveK;
      [dust.visible, beamGroup.visible, ring.visible] = shown;
      scene.remove(cc); crt.dispose();
    } catch (e) { console.warn('Room light capture skipped', e); }
  }
  captureRoom();
  dust.visible = !soft; beamGroup.visible = !soft;
  // Development: bake the probe volume for day and evening, three bounces each, and save it.
  let baking = false;
  async function bakeGI(o = {}) {
    baking = true;
    try { return await bakeAll(o); } finally { baking = false; repaint = true; }
  }
  async function bakeAll(o) {
    const grid = { nx: o.nx || 12, ny: o.ny || 8, nz: o.nz || 20, min: new THREE.Vector3(-RW, 0, WZ), max: new THREE.Vector3(RW, RH, FZ) };
    const N = grid.nx * grid.ny * grid.nz, bounces = o.bounces ?? 3, U = GI.uniforms;
    const shown = [dust.visible, beamGroup.visible, ring.visible];
    dust.visible = false; beamGroup.visible = false; ring.visible = false;
    const keepEnv = scene.environmentIntensity, keepGain = U.giGain.value, keepEve = eveK;
    scene.environmentIntensity = 0; U.giGain.value = 1;
    // States not asked for are kept from the saved file: __dbg.bakeGI({ states: [1] }) bakes the night only.
    const states = o.states || [0, 1], results = [];
    if (states.length < 2) {
      const vol = parseVolume(await (await fetch('baked/gi.bin', { cache: 'no-store' })).arrayBuffer());
      if (vol.nx !== grid.nx || vol.ny !== grid.ny || vol.nz !== grid.nz) throw new Error('the saved volume has another grid: bake both states');
      volumeFloats(vol).forEach((set, k) => { results[k] = set; });
    }
    let valid = null; const t0 = performance.now();
    for (const k of states) {
      eveK = k; applyEvening(k); U.giMix.value = k; scene.environmentIntensity = 0;
      // Daylight through the glass is far brighter than the glass is shown (a photographer's "window pull"
      // keeps its colours legible): the room is lit by the true brightness.
      for (const m of [glassM, glassM2, torahGlass]) m.color.multiplyScalar((o.glass ?? 3.0) / GLASS_GAIN);
      renderer.shadowMap.needsUpdate = true;
      let data = [0, 1, 2].map(() => new Float32Array(N * 4));
      useFloatVolume(grid, data, k ? 1 : 0);
      for (let b = 0; b < bounces; b++) {
        const r = await bakeVolume(renderer, scene, grid, { valid, faceRes: o.faceRes || 16, onProgress: (what, f) => { window.__bake = { state: k, bounce: b, what, f: +f.toFixed(3), s: Math.round((performance.now() - t0) / 1000) }; } });
        valid = r.valid; data = r.data;
        useFloatVolume(grid, data, k ? 1 : 0);
      }
      results[k] = data;
    }
    eveK = keepEve; applyEvening(eveK); U.giMix.value = eveK;
    U.giGain.value = keepGain; scene.environmentIntensity = keepEnv;
    [dust.visible, beamGroup.visible, ring.visible] = shown;
    // a dry run (o.save === false) leaves the file alone and hands back the light for a look
    if (o.save === false) { captureRoom(); repaint = true; return window.__bake = { done: true, results }; }
    const file = encodeVolume(grid, [0, 1].map(k => results[k]));
    let saved = 'not saved';
    try { saved = await (await fetch('/save/gi.bin', { method: 'POST', body: file })).text(); } catch (e) { saved = String(e); }
    captureRoom(); scene.environmentIntensity = envDay; repaint = true;
    const bad = valid.reduce((a, v) => a + (v ? 0 : 1), 0);
    return window.__bake = { done: true, seconds: Math.round((performance.now() - t0) / 1000), probes: N, inside: bad, saved };
  }
  if (DEBUG) { window.__dbg.bakeGI = bakeGI; window.__dbg.GI = GI; window.__dbg.captureRoom = captureRoom; window.__dbg.applyEvening = applyEvening; }
  applyEvening(eveK);
  camera.position.copy(camPos); camera.lookAt(camTarget);
  renderer.shadowMap.needsUpdate = true;
  if (pipe) pipe.render('move', 0); else if (composer) composer.render(); else renderer.render(scene, camera);
  cachePickMeshes();await step(1, 'Ready');

  return {
    start(intro = true) {
      // Wait just inside the door; the first home() walks in.
      apply(true);
      if(intro&&!reduced){camPos.z+=.32;camTarget.y-=.035}
      requestAnimationFrame(tick);
    },
    portraitStart(){
      const photo=portraitFrame.photo,target=photo.getWorldPosition(new THREE.Vector3());
      const height=Math.min(innerHeight*.51,innerWidth*.58*1080/920);
      const h=.47*photo.scale.y;
      const dist=h*innerHeight/(2*height*Math.tan(baseFov*Math.PI/360));
      const pos=target.clone();pos.x+=dist;
      mode={kind:'pose',pose:{pos,target},side:'none',frac:0,portrait:true};
      place=null;manual=false;par.set(0,0);parT.set(0,0);
      apply(true);repaint=true;
      return {w:height*.4*photo.scale.x/h,h:height};
    },
    atPortrait(){return !!mode.portrait&&!manual},
    openDrawer(id){if(drawers[id])toggleDrawer(id,true)},
    focus(id, side='none', frac=0, intent='visit', chapter=-1) {
      if(id!=='videos')stopFilm();
      if(mode.inspection&&mode.id===id&&mode.side===side&&!manual&&mode.intent===intent)return;
      const back=mode.back||{...snapshot(),drawer:mode.drawer};
      const here=snapshot();
      manual=false;lookQ.set(0,0);
      const container=stored[id]||drawerOf[id];
      for(const key in drawers)if(key!==container)drawers[key].open=false;
      if(container){const d=drawers[container];if(!d.open){d.open=true;sfx('drawer')}}
      mode={kind:'obj',id,side,frac,back,inspection:true,intent};
      focusedId=views[id]?id:null;
      if(focusedId&&intent!=='tour'&&!animators.some(a=>a.id===id))pulse(views[id].root,id);
      if(!views[id]||intent==='read'){
        mode.pose=here;mode.zoom=here.zoom;
      }else if(stored[id]){
        mode.pose=objView(id,side,frac);
        mode.zoom=side==='bottom'?1.02:['luach','press','honours'].includes(id)?.53:.79;
      }else if(intent==='local' && id!=='videos' && !id.startsWith('bk-') && !['antarctica','felicidade','glasses'].includes(id)
        && here.pos.distanceTo(views[id].root.localToWorld(views[id].local.clone())) < Math.max(.78,(views[id].size||.2)*3.1)){
        // A tap changes the viewing direction and lens only. No walk or orbit.
        const v=views[id], target=v.fixed?.clone()||v.root.localToWorld(v.local.clone());
        const distance=here.pos.distanceTo(target);
        const span=Math.max(.28,v.size||.5), ratio=distance/span;
        mode.pose={pos:here.pos,target};
        mode.zoom=Math.max(.42,Math.min(here.zoom,here.zoom*(1-.43*smooth(1.1,4,ratio))));
        if(v.frame&&side==='bottom')mode.zoom=Math.min(1.12,Math.max(mode.zoom,v.frame[1]/(distance*.49)));
      }else if(intent==='tour'){
        // The same standing point serves adjacent chapters in each part of the study.
        const v=objView(id,side,frac);
        const station={
          barmitzvah:[.916,side==='bottom'?1.043:.94,-1.795],
          map:[1.27,1.675,3.10],esther:[1.1,1.665,2.75],
          emblem:[-.87,1.61,.087],letters:[.782,1.18,-1.99],chana:[-.887,1.164,-1.987],about:[.205,1.43,-2.03],
          building:[1.32,1.34,-1.43],tanyas:[1.32,1.34,-1.43],
          antarctica:[1.407,1.24,-2.29],felicidade:[.526,1.55,4.307]
        }[id];
        if(station){
          const pos=new THREE.Vector3(...station);
          const ratio=v.pos.distanceTo(v.target)/pos.distanceTo(v.target);
          mode.pose={pos,target:v.target};
          mode.zoom=id==='barmitzvah'?(side==='bottom'?.87:.74):id==='map'?(side==='bottom'?1.10:.795):id==='emblem'?(side==='bottom'?.94:.84):THREE.MathUtils.clamp(ratio*1.18,.54,1.12);
        }
      }
      apply(false,.52);notify();
    },
    home(side='none',frac=0,dur=1.5) {
      stopFilm();
      const b=side==='none'&&mode.back;
      if(b?.drawer){
        focusedId=null;toggleDrawer(b.drawer,true);return;
      }
      closeDrawers();
      mode=b&&!b.home?{kind:'pose',id:null,side,frac,pose:b,zoom:b.zoom}:{kind:'home',id:null,side,frac,zoom:b?.zoom};
      place=b?b.place:'overview';focusedId=null;manual=false;
      apply(false,dur);notify();
    },
    reframe(side, frac) { mode.side = side; mode.frac = frac; apply(false, 0.6); },
    setScreen(info) { if (film) return; screenInfo = info; drawScreen(0); },
    setMapStops(ids) { repaint=true;mapCtl.draw(ids); },
    arrived(fn){ if(tw)tw.done=fn;else fn() },
    onHover(fn) { hoverCb = fn; },
    onPick(fn) { pickCb = fn; },
    onToggle(fn) { toggleCb = fn; },
    onNav(fn) { navCb = fn; navKey = ''; notify(); },
    mapCanvas:()=>mapCtl.tex.image,

    wear(on){repaint=true;glasses.visible=!on;cachePickMeshes();ptrDirty=true;renderer.shadowMap.needsUpdate=true;},
    operate(id){if(toggles[id])toggles[id]()},
    controls:()=>Object.entries(drawers).map(([k,v])=>[k,v.name]),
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
