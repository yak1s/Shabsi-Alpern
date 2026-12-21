// Light transport for the study on capable graphics hardware.
//
// 1. An irradiance volume: a grid of light probes through the room, baked from the room itself
//    (sun, sky through the glass, ceiling lights, and their bounces). Every surface takes its
//    indirect light from the probes around it, so corners, the knee space of the desk and the
//    shelves darken naturally and sunlit stone throws warm light back into the room.
// 2. Reflections projected onto the room's own walls (a box-projected reflection probe), so the
//    windows appear in the granite and the lacquer where they really are.
// 3. Reflections fade where little light reaches (specular occlusion from the probes).
//
// Software renderers keep the simpler lighting in light.js; nothing here runs for them.
import * as THREE from 'three';

export const GI = {
  enabled: false,
  uniforms: {
    giR: { value: null }, giG: { value: null }, giB: { value: null },
    giR2: { value: null }, giG2: { value: null }, giB2: { value: null },
    giMin: { value: new THREE.Vector3() }, giSize: { value: new THREE.Vector3(1, 1, 1) },
    giMix: { value: 0 }, giGain: { value: 1 }, giOn: { value: 0 }, giBias: { value: 0.16 },
    giRef: { value: new THREE.Vector3() },
    boxMin: { value: new THREE.Vector3() }, boxMax: { value: new THREE.Vector3() }, boxOn: { value: 0 },
    specFloor: { value: 0.18 },
  },
};

const LUMA = 'vec3(.2126,.7152,.0722)';

// Shared GLSL. The volume stores, per colour channel, irradiance as a + b·n (an L1 spherical
// harmonic already convolved with the cosine lobe).
const giFragmentHead = `
varying vec3 vGiP;
uniform highp sampler3D giR, giG, giB, giR2, giG2, giB2;
uniform vec3 giMin, giSize, giRef, boxMin, boxMax;
uniform float giMix, giGain, giOn, giBias, boxOn, specFloor;
vec3 giAt(vec3 p, vec3 n) {
  vec3 uvw = clamp((p - giMin) / giSize, 0.0, 1.0);
  vec4 r = texture(giR, uvw), g = texture(giG, uvw), b = texture(giB, uvw);
  vec3 e = vec3(r.x + dot(r.yzw, n), g.x + dot(g.yzw, n), b.x + dot(b.yzw, n));
  if (giMix > 0.001) {
    vec4 r2 = texture(giR2, uvw), g2 = texture(giG2, uvw), b2 = texture(giB2, uvw);
    e = mix(e, vec3(r2.x + dot(r2.yzw, n), g2.x + dot(g2.yzw, n), b2.x + dot(b2.yzw, n)), giMix);
  }
  return max(e, vec3(0.0)) * giGain;
}
// Reflections seen from the probe at giRef are re-aimed at the point of the room they come from.
vec3 giBoxDir(vec3 dir, float roughness) {
  if (boxOn < 0.5) return dir;
  vec3 p = clamp(vGiP, boxMin + 0.01, boxMax - 0.01);
  vec3 t = max((boxMax - p) / dir, (boxMin - p) / dir);
  float d = min(min(t.x, t.y), t.z);
  vec3 aimed = normalize(p + dir * d - giRef);
  return normalize(mix(aimed, dir, roughness * roughness));
}
`;

function patchShader(shader) {
  const fs = shader.fragmentShader;
  if (!fs.includes('#include <lights_fragment_maps>') || !fs.includes('#include <envmap_physical_pars_fragment>')) return;
  Object.assign(shader.uniforms, GI.uniforms);
  shader.vertexShader = 'varying vec3 vGiP;\n' + shader.vertexShader.replace('#include <project_vertex>', `#include <project_vertex>
  {
    vec4 giW = vec4( transformed, 1.0 );
    #ifdef USE_INSTANCING
      giW = instanceMatrix * giW;
    #endif
    vGiP = ( modelMatrix * giW ).xyz;
  }`);
  const envChunk = THREE.ShaderChunk.envmap_physical_pars_fragment.replace(
    'reflectVec = inverseTransformDirection( reflectVec, viewMatrix );',
    'reflectVec = inverseTransformDirection( reflectVec, viewMatrix );\n\t\t\treflectVec = giBoxDir( reflectVec, roughness );');
  shader.fragmentShader = giFragmentHead + fs
    .replace('#include <envmap_physical_pars_fragment>', envChunk)
    .replace('#include <lights_fragment_maps>', `
#if defined( RE_IndirectDiffuse )
  #ifdef USE_LIGHTMAP
    vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
    irradiance += lightMapTexel.rgb * lightMapIntensity;
  #endif
#endif
float giSpec = 1.0;
if ( giOn > 0.5 ) {
  vec3 giN = inverseTransformDirection( geometryNormal, viewMatrix );
  vec3 giE = giAt( vGiP + giN * giBias, giN );
  #if defined( RE_IndirectDiffuse )
    iblIrradiance += giE;
  #endif
  vec3 giRefE = giAt( giRef, giN );
  giSpec = clamp( dot( giE, ${LUMA} ) / max( dot( giRefE, ${LUMA} ), 1e-4 ), specFloor, 1.0 );
} else {
  #if defined( RE_IndirectDiffuse ) && defined( USE_ENVMAP ) && defined( STANDARD ) && defined( ENVMAP_TYPE_CUBE_UV )
    iblIrradiance += getIBLIrradiance( geometryNormal );
  #endif
}
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
  #ifdef USE_ANISOTROPY
    radiance += giSpec * getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
  #else
    radiance += giSpec * getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
  #endif
  #ifdef USE_CLEARCOAT
    clearcoatRadiance += giSpec * getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
  #endif
#endif
`);
}

// Every standard and physical material in the scene takes the patch, including ones that
// chain their own onBeforeCompile after it.
export function installRealism() {
  GI.enabled = true;
  const proto = THREE.Material.prototype;
  if (proto.__realism) return;
  proto.__realism = true;
  proto.onBeforeCompile = function realismCompile(shader) { if (GI.enabled) patchShader(shader); };
}

// ---------- the irradiance volume: loading ----------

function volumeTexture(data, nx, ny, nz) {
  const t = new THREE.Data3DTexture(data, nx, ny, nz);
  t.format = THREE.RGBAFormat; t.type = THREE.HalfFloatType;
  t.minFilter = t.magFilter = THREE.LinearFilter;
  t.wrapS = t.wrapT = t.wrapR = THREE.ClampToEdgeWrapping;
  t.unpackAlignment = 1; t.needsUpdate = true;
  return t;
}

// File: 'GIV1', nx, ny, nz, variants (uint32), min.xyz, max.xyz (float32), then for each
// variant three RGBA half-float volumes (red, green, blue): [a, bx, by, bz] per probe.
export function parseVolume(buffer) {
  const head = new DataView(buffer);
  if (head.getUint32(0, true) !== 0x31564947) throw new Error('not a GI volume');
  const nx = head.getUint32(4, true), ny = head.getUint32(8, true), nz = head.getUint32(12, true), variants = head.getUint32(16, true);
  const min = new THREE.Vector3(head.getFloat32(20, true), head.getFloat32(24, true), head.getFloat32(28, true));
  const max = new THREE.Vector3(head.getFloat32(32, true), head.getFloat32(36, true), head.getFloat32(40, true));
  const n = nx * ny * nz * 4, sets = [];
  let off = 44;
  for (let v = 0; v < variants; v++) {
    const set = [];
    for (let c = 0; c < 3; c++) { set.push(new Uint16Array(buffer.slice(off, off + n * 2))); off += n * 2; }
    sets.push(set);
  }
  return { nx, ny, nz, min, max, sets };
}

// The saved volume as floats per state, for baking one state again and keeping the others.
export function volumeFloats(vol) {
  return vol.sets.map(set => set.map(h => Float32Array.from(h, v => THREE.DataUtils.fromHalfFloat(v))));
}

export function useVolume(vol) {
  const U = GI.uniforms, { nx, ny, nz } = vol;
  const tex = vol.sets.map(set => set.map(d => volumeTexture(d, nx, ny, nz)));
  [U.giR.value, U.giG.value, U.giB.value] = tex[0];
  [U.giR2.value, U.giG2.value, U.giB2.value] = tex[1] || tex[0];
  U.giMin.value.copy(vol.min); U.giSize.value.copy(vol.max).sub(vol.min);
  U.giOn.value = 1;
  return tex;
}

export function encodeVolume({ nx, ny, nz, min, max }, variantsFloat) {
  const n = nx * ny * nz * 4;
  const buf = new ArrayBuffer(44 + variantsFloat.length * 3 * n * 2), view = new DataView(buf);
  view.setUint32(0, 0x31564947, true);
  [nx, ny, nz, variantsFloat.length].forEach((v, i) => view.setUint32(4 + i * 4, v, true));
  [min.x, min.y, min.z, max.x, max.y, max.z].forEach((v, i) => view.setFloat32(20 + i * 4, v, true));
  let off = 44;
  for (const set of variantsFloat) for (const ch of set) {
    const out = new Uint16Array(buf, off, n);
    for (let i = 0; i < n; i++) out[i] = THREE.DataUtils.toHalfFloat(ch[i]);
    off += n * 2;
  }
  return buf;
}

// ---------- the irradiance volume: baking (a development tool, run in the browser) ----------
// Renders a small cube of the room around every probe, with all the room's lights and the
// current indirect light, and projects it onto L1 spherical harmonics. Repeating the bake with
// the previous result in place adds one more bounce each time.
// A pause that lets the page breathe between batches. Timers in a hidden tab are slowed to one a
// minute; a message between two ports is not, so the bake keeps its pace in the background.
const breathe = () => new Promise(r => { const c = new MessageChannel(); c.port1.onmessage = () => { c.port1.close(); r(); }; c.port2.postMessage(0); });
export async function bakeVolume(renderer, scene, grid, o = {}) {
  const { nx, ny, nz, min, max } = grid, R = o.faceRes || 16, B = o.batch || 32;
  const N = nx * ny * nz, cell = new THREE.Vector3().subVectors(max, min).divide(new THREE.Vector3(nx, ny, nz));
  const rt = new THREE.WebGLRenderTarget(R * 6, R * B, { type: THREE.FloatType, depthBuffer: true, samples: 0 });
  rt.texture.minFilter = rt.texture.magFilter = THREE.NearestFilter;
  const cam = new THREE.PerspectiveCamera(90, 1, o.near || 0.03, 30);
  const faces = [[1, 0, 0, 0, 1, 0], [-1, 0, 0, 0, 1, 0], [0, 1, 0, 0, 0, -1], [0, -1, 0, 0, 0, 1], [0, 0, 1, 0, 1, 0], [0, 0, -1, 0, 1, 0]];
  // per face: camera basis, then per texel the world direction and its solid angle
  const dirs = [], weights = new Float32Array(R * R);
  for (let j = 0; j < R; j++) for (let i = 0; i < R; i++) {
    const x = (i + 0.5) / R * 2 - 1, y = (j + 0.5) / R * 2 - 1;
    weights[j * R + i] = (4 / (R * R)) / Math.pow(x * x + y * y + 1, 1.5);
  }
  const basis = faces.map(([fx, fy, fz, ux, uy, uz]) => {
    cam.position.set(0, 0, 0); cam.up.set(ux, uy, uz); cam.lookAt(fx, fy, fz); cam.updateMatrixWorld(true);
    const e = cam.matrixWorld.elements;
    return { up: [ux, uy, uz], fwd: [fx, fy, fz], X: [e[0], e[1], e[2]], Y: [e[4], e[5], e[6]], F: [-e[8], -e[9], -e[10]] };
  });
  for (const b of basis) {
    const d = new Float32Array(R * R * 3);
    for (let j = 0; j < R; j++) for (let i = 0; i < R; i++) {
      const x = (i + 0.5) / R * 2 - 1, y = (j + 0.5) / R * 2 - 1;
      let vx = b.X[0] * x + b.Y[0] * y + b.F[0], vy = b.X[1] * x + b.Y[1] * y + b.F[1], vz = b.X[2] * x + b.Y[2] * y + b.F[2];
      const l = Math.hypot(vx, vy, vz); d[(j * R + i) * 3] = vx / l; d[(j * R + i) * 3 + 1] = vy / l; d[(j * R + i) * 3 + 2] = vz / l;
    }
    dirs.push(d);
  }
  const out = [new Float32Array(N * 4), new Float32Array(N * 4), new Float32Array(N * 4)];
  const valid = o.valid || new Uint8Array(N).fill(1);
  const pix = new Float32Array(R * 6 * R * B * 4);
  const faceMat = new THREE.ShaderMaterial({
    side: THREE.DoubleSide,
    vertexShader: '#include <common>\n#include <batching_pars_vertex>\nvoid main(){\n#include <begin_vertex>\n#include <project_vertex>\n}',
    fragmentShader: 'void main(){ gl_FragColor = vec4(gl_FrontFacing ? 1.0 : 0.0, 1.0, 0.0, 1.0); }',
  });
  const probePos = k => {
    const i = k % nx, j = Math.floor(k / nx) % ny, l = Math.floor(k / (nx * ny));
    return new THREE.Vector3(min.x + (i + 0.5) * cell.x, min.y + (j + 0.5) * cell.y, min.z + (l + 0.5) * cell.z);
  };
  const prevTarget = renderer.getRenderTarget(), prevAuto = renderer.autoClear, prevClear = renderer.getClearColor(new THREE.Color()), prevAlpha = renderer.getClearAlpha();
  const prevTone = renderer.toneMapping; renderer.toneMapping = THREE.NoToneMapping;
  renderer.autoClear = true; renderer.setClearColor(0x000000, 0);
  const renderBatch = (k0, count) => {
    for (let b = 0; b < count; b++) {
      const p = probePos(k0 + b);
      for (let f = 0; f < 6; f++) {
        const fb = basis[f];
        cam.position.copy(p); cam.up.set(...fb.up); cam.lookAt(p.x + fb.fwd[0], p.y + fb.fwd[1], p.z + fb.fwd[2]); cam.updateMatrixWorld(true);
        rt.viewport.set(f * R, b * R, R, R); rt.scissor.set(f * R, b * R, R, R); rt.scissorTest = true;
        renderer.setRenderTarget(rt); renderer.render(scene, cam);
      }
    }
    renderer.readRenderTargetPixels(rt, 0, 0, R * 6, R * B, pix);
  };
  // which probes sit inside furniture: they see the backs of faces
  if (!o.valid) {
    scene.overrideMaterial = faceMat;
    for (let k0 = 0; k0 < N; k0 += B) {
      const count = Math.min(B, N - k0); renderBatch(k0, count);
      for (let b = 0; b < count; b++) {
        let back = 0, seen = 0;
        for (let f = 0; f < 6; f++) for (let j = 0; j < R; j++) for (let i = 0; i < R; i++) {
          const q = (((b * R + j) * R * 6) + f * R + i) * 4;
          if (pix[q + 1] > 0.5) { seen++; if (pix[q] < 0.5) back++; }
        }
        valid[k0 + b] = back <= seen * (o.backLimit ?? 0.04) ? 1 : 0;
      }
      if (o.onProgress) await o.onProgress('inside test', k0 / N);
      await breathe();
    }
    scene.overrideMaterial = null;
  }
  for (let k0 = 0; k0 < N; k0 += B) {
    const count = Math.min(B, N - k0); renderBatch(k0, count);
    for (let b = 0; b < count; b++) {
      const sh = new Float64Array(12); // per channel: L00, L1x, L1y, L1z
      for (let f = 0; f < 6; f++) {
        const d = dirs[f];
        for (let j = 0; j < R; j++) for (let i = 0; i < R; i++) {
          const q = (((b * R + j) * R * 6) + f * R + i) * 4, t = j * R + i, w = weights[t];
          const dx = d[t * 3], dy = d[t * 3 + 1], dz = d[t * 3 + 2];
          for (let c = 0; c < 3; c++) {
            const v = pix[q + c] * w;
            sh[c * 4] += v * 0.282095; sh[c * 4 + 1] += v * 0.488603 * dx; sh[c * 4 + 2] += v * 0.488603 * dy; sh[c * 4 + 3] += v * 0.488603 * dz;
          }
        }
      }
      // irradiance E(n) = pi·Y00·L00 + (2pi/3)·0.488603·(L1·n)
      for (let c = 0; c < 3; c++) {
        const o4 = (k0 + b) * 4;
        out[c][o4] = Math.PI * 0.282095 * sh[c * 4];
        for (let a = 1; a < 4; a++) out[c][o4 + a] = (2 * Math.PI / 3) * 0.488603 * sh[c * 4 + a];
      }
    }
    if (o.onProgress) await o.onProgress('light', k0 / N);
    await breathe();
  }
  // probes inside furniture take the average of their valid neighbours, growing outwards
  let pending = true, guard = 0;
  const ok = valid.slice();
  while (pending && guard++ < 64) {
    pending = false;
    const fill = [];
    for (let k = 0; k < N; k++) {
      if (ok[k]) continue;
      const i = k % nx, j = Math.floor(k / nx) % ny, l = Math.floor(k / (nx * ny));
      const acc = new Float64Array(12); let n = 0;
      for (let dz = -1; dz <= 1; dz++) for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
        const a = i + dx, bq = j + dy, cq = l + dz;
        if ((!dx && !dy && !dz) || a < 0 || bq < 0 || cq < 0 || a >= nx || bq >= ny || cq >= nz) continue;
        const kk = a + nx * (bq + ny * cq);
        if (!ok[kk]) continue;
        const wgt = 1 / (Math.abs(dx) + Math.abs(dy) + Math.abs(dz));
        for (let c = 0; c < 3; c++) for (let s = 0; s < 4; s++) acc[c * 4 + s] += out[c][kk * 4 + s] * wgt;
        n += wgt;
      }
      if (n > 0) fill.push([k, acc, n]); else pending = true;
    }
    for (const [k, acc, n] of fill) { for (let c = 0; c < 3; c++) for (let s = 0; s < 4; s++) out[c][k * 4 + s] = acc[c * 4 + s] / n; ok[k] = 1; }
    if (fill.length) pending = ok.includes(0);
  }
  renderer.setRenderTarget(prevTarget); renderer.autoClear = prevAuto; renderer.setClearColor(prevClear, prevAlpha); renderer.toneMapping = prevTone;
  rt.dispose(); faceMat.dispose();
  return { data: out, valid };
}

// Float volumes straight into the uniforms, for baking with the bounce so far in place.
export function useFloatVolume(grid, data, slot = 0) {
  const U = GI.uniforms, { nx, ny, nz } = grid, n = nx * ny * nz * 4;
  const tex = data.map(ch => {
    const h = new Uint16Array(n);
    for (let i = 0; i < n; i++) h[i] = THREE.DataUtils.toHalfFloat(ch[i]);
    return volumeTexture(h, nx, ny, nz);
  });
  if (slot === 0) { [U.giR.value, U.giG.value, U.giB.value] = tex; if (!U.giR2.value) [U.giR2.value, U.giG2.value, U.giB2.value] = tex; }
  else[U.giR2.value, U.giG2.value, U.giB2.value] = tex;
  U.giMin.value.copy(grid.min); U.giSize.value.copy(grid.max).sub(grid.min);
  U.giOn.value = 1;
  return tex;
}

// ---------- thin glass ----------
// Picture glass, lenses and the clock crystal: only the reflection is added over what lies
// behind, as with real thin glass. A grey veil would make it read as plastic.
export function thinGlass(o = {}) {
  return new THREE.MeshPhysicalMaterial({
    color: 0x000000, roughness: o.roughness ?? 0.035, metalness: 0, ior: 1.52,
    specularIntensity: o.strength ?? 1, envMapIntensity: o.env ?? 1,
    transparent: true, depthWrite: false, side: o.side ?? THREE.FrontSide,
    // added light only: the reflection adds to what lies behind and leaves its alpha (the occlusion mask) alone
    blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneFactor,
    blendEquationAlpha: THREE.AddEquation, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor,
  });
}
