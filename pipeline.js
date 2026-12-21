// The picture, as a camera would take it, on capable graphics hardware.
//
// While anything moves, each frame is drawn once. When the view holds still, frames keep coming
// with the lens shifted by a fraction of a pixel and the ambient-occlusion noise turned, and are
// averaged: edges, soft shadows and occlusion settle into a clean photograph within a second, and
// then the graphics card rests. Things that keep moving on their own (dust in the sunlight, the
// slides on the iMac, the clock's hands) live on layer 1 and are drawn over the settled picture.
import * as THREE from 'three';
import { FullScreenQuad } from 'three/addons/postprocessing/Pass.js';
import { GTAOPass } from 'three/addons/postprocessing/GTAOPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';

export const OVERLAY = 1;

// Light that passes through glass, or comes from a lamp, is not dimmed by the corners around it:
// such opaque surfaces write 0 into alpha, which the occlusion composite reads as "leave alone".
export function keepFromAO(material) {
  if (material.transparent) return;
  Object.assign(material, { blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.OneFactor, blendDst: THREE.ZeroFactor, blendEquationAlpha: THREE.AddEquation, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.ZeroFactor });
}

const quadVS = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }';

function halton(i, b) { let f = 1, r = 0; while (i > 0) { f /= b; r += f * (i % b); i = Math.floor(i / b); } return r; }

export class StudyPipeline {
  constructor(renderer, scene, camera, o = {}) {
    this.renderer = renderer; this.scene = scene; this.camera = camera;
    this.samples = o.samples ?? 4; this.maxStill = o.maxStill ?? 18;
    this.count = 0; this.frame = 0; this.aoOn = true; this.shafts = null;
    const hf = { type: THREE.HalfFloatType, depthBuffer: false };
    this.sceneRT = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: this.samples, depthTexture: new THREE.DepthTexture(1, 1) });
    this.acc = [new THREE.WebGLRenderTarget(1, 1, hf), new THREE.WebGLRenderTarget(1, 1, hf)];
    this.display = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, depthBuffer: true, samples: this.samples });
    this.display.resolveDepthBuffer = false;
    // Ambient occlusion from the depth of the frame itself: no second pass over the furniture.
    const gtao = this.gtao = new GTAOPass(scene, camera, 1, 1);
    gtao.setGBuffer(this.sceneRT.depthTexture);
    gtao.updateGtaoMaterial({ radius: o.aoRadius ?? 0.2, distanceExponent: 1.3, thickness: 1.0, scale: 1.15, samples: o.aoSamples ?? 12 });
    gtao.updatePdMaterial({ lumaPhi: 10, depthPhi: 2, normalPhi: 3, radius: 6, rings: 2, samples: o.pdSamples ?? 12 });
    this.noiseShift = { value: new THREE.Vector2() };
    for (const m of [gtao.gtaoMaterial, gtao.pdMaterial]) {
      m.uniforms.noiseShift = this.noiseShift;
      m.fragmentShader = 'uniform vec2 noiseShift;\n' + m.fragmentShader.replaceAll('vec2 noiseUv = vUv * resolution / noiseResolution;', 'vec2 noiseUv = vUv * resolution / noiseResolution + noiseShift;');
      m.needsUpdate = true;
    }
    // light the occlusion more gently where direct sun falls: occlusion belongs to the shade
    this.mix = new THREE.ShaderMaterial({
      uniforms: { tScene: { value: null }, tAO: { value: null }, tAcc: { value: null }, tShafts: { value: null }, w: { value: 1 }, aoAmount: { value: o.aoAmount ?? 0.85 }, aoOn: { value: 1 }, shaftsOn: { value: 0 } },
      vertexShader: quadVS,
      fragmentShader: `
        uniform sampler2D tScene, tAO, tAcc, tShafts; uniform float w, aoAmount, aoOn, shaftsOn; varying vec2 vUv;
        void main(){
          vec4 c = texture2D(tScene, vUv);
          if (aoOn > .5) {
            float ao = texture2D(tAO, vUv).r;
            float lum = dot(c.rgb, vec3(.2126, .7152, .0722));
            // occlusion dims the light that comes from all around; in direct sun the shadow map already speaks
            float k = aoAmount * clamp(c.a, 0., 1.) * (1. - .6 * smoothstep(.4, 2.6, lum));
            c.rgb *= mix(1., ao, k);
          }
          c.a = 1.;
          if (shaftsOn > .5) c.rgb += texture2D(tShafts, vUv).rgb;
          gl_FragColor = w > .999 ? c : mix(texture2D(tAcc, vUv), c, w);
        }`,
      depthTest: false, depthWrite: false, toneMapped: false,
    });
    // the settled picture with the depth of the room restored under it, for what is drawn on top
    this.restore = new THREE.ShaderMaterial({
      uniforms: { tColor: { value: null }, tDepth: { value: null } },
      vertexShader: quadVS,
      fragmentShader: 'uniform sampler2D tColor, tDepth; varying vec2 vUv; void main(){ gl_FragColor = texture2D(tColor, vUv); gl_FragDepth = texture2D(tDepth, vUv).r; }',
      depthTest: true, depthWrite: true, depthFunc: THREE.AlwaysDepth, toneMapped: false,
    });
    // the eye's adaptation, gently: the scene is metered (centre-weighted, in log luminance) into a
    // small target whose last mip is the average; the film is exposed a little towards it
    this.lumRT = new THREE.WebGLRenderTarget(128, 64, { type: THREE.HalfFloatType, depthBuffer: false, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter });
    this.meter = new THREE.ShaderMaterial({
      // four taps inside each metering cell (a quarter of a cell apart)
      uniforms: { tColor: { value: null }, texel: { value: new THREE.Vector2(1 / 512, 1 / 256) } },
      vertexShader: quadVS,
      fragmentShader: `
        uniform sampler2D tColor; uniform vec2 texel; varying vec2 vUv;
        float L(vec2 o){ return dot(texture2D(tColor, vUv + o).rgb, vec3(.2126, .7152, .0722)); }
        void main(){
          float l = .25 * (L(vec2(-texel.x, -texel.y)) + L(vec2(texel.x, -texel.y)) + L(vec2(-texel.x, texel.y)) + L(texel));
          vec2 d = (vUv - .5) * 2.; float w = 1. - .6 * clamp(dot(d, d), 0., 1.);
          gl_FragColor = vec4(w * log(l + 2e-3), w, 0., 1.);
        }`,
      depthTest: false, depthWrite: false, toneMapped: false,
    });
    this.bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), o.bloom ?? 0.17, o.bloomRadius ?? 0.62, o.bloomThreshold ?? 1.0);
    // the film: tone curve, a touch of sharpening for the supersampled picture, the lens's falloff,
    // a faint warm grade and grain (the same grade the study always had)
    this.finish = new THREE.ShaderMaterial({
      defines: { [o.toneMapping || 'AGX_TONE_MAPPING']: '' },
      uniforms: { tDiffuse: { value: null }, toneMappingExposure: { value: o.exposure ?? 1 }, texel: { value: new THREE.Vector2() }, sharp: { value: o.sharp ?? 0.3 }, vig: { value: 1 }, time: { value: 0 }, grain: { value: o.grain ?? 0.008 }, grade: { value: new THREE.Vector3(1.008, 1.034, 1.057) }, gradeMul: { value: new THREE.Vector3(1.026, 1, 0.987) }, saturation: { value: o.saturation ?? 1.08 }, tLum: { value: this.lumRT.texture }, key: { value: o.key ?? 0.12 }, adaptAmt: { value: o.adapt ?? 0.38 }, adaptLo: { value: 0.78 }, adaptHi: { value: 1.55 } },
      vertexShader: quadVS,
      fragmentShader: `
        #include <tonemapping_pars_fragment>
        uniform sampler2D tDiffuse; uniform vec2 texel; uniform float sharp, vig, time, grain; uniform vec3 grade, gradeMul; uniform float saturation, key, adaptAmt, adaptLo, adaptHi; uniform sampler2D tLum; varying vec2 vUv;
        vec3 tone(vec3 c){
          #if defined( AGX_TONE_MAPPING )
            c = AgXToneMapping(c);
          #elif defined( NEUTRAL_TONE_MAPPING )
            c = NeutralToneMapping(c);
          #else
            c = ACESFilmicToneMapping(c);
          #endif
          return sRGBTransferOETF(vec4(clamp(c, 0., 1.), 1.)).rgb;
        }
        float hash(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
        void main(){
          vec4 m = textureLod(tLum, vec2(.5), 12.);
          float a = clamp(pow(key / exp(m.r / max(m.g, 1e-4)), adaptAmt), adaptLo, adaptHi);
          vec3 c = tone(a * texture2D(tDiffuse, vUv).rgb);
          vec3 nb = tone(a * texture2D(tDiffuse, vUv + vec2(texel.x, 0.)).rgb) + tone(a * texture2D(tDiffuse, vUv - vec2(texel.x, 0.)).rgb)
                  + tone(a * texture2D(tDiffuse, vUv + vec2(0., texel.y)).rgb) + tone(a * texture2D(tDiffuse, vUv - vec2(0., texel.y)).rgb);
          c = max(c + (c - nb * .25) * sharp, 0.);
          // AgX is gentle with colour; a little of it back, as a print would have
          c = max(mix(vec3(dot(c, vec3(.2126, .7152, .0722))), c, saturation), 0.);
          vec2 d = vUv - .5; d.x *= 1.15;
          c *= mix(.808, 1., mix(1., 1. - smoothstep(.2, .92, length(d)), vig));
          c = pow(c, grade) * gradeMul;
          c += (hash(gl_FragCoord.xy + fract(time) * 97.) - .5) * grain;
          gl_FragColor = vec4(c, 1.);
        }`,
      depthTest: false, depthWrite: false, toneMapped: false,
    });
    this.quad = new FullScreenQuad(this.mix);
    this.w = 1; this.h = 1;
  }

  setSize(cssW, cssH, dpr) {
    const w = Math.max(1, Math.round(cssW * dpr)), h = Math.max(1, Math.round(cssH * dpr));
    this.w = w; this.h = h; this.cssW = cssW; this.cssH = cssH; this.dpr = dpr;
    this.sceneRT.setSize(w, h); this.sceneRT.depthTexture.image.width = w; this.sceneRT.depthTexture.image.height = h;
    for (const r of this.acc) r.setSize(w, h);
    this.display.setSize(w, h);
    const g = this.gtao;
    g.gtaoRenderTarget.setSize(w, h); g.pdRenderTarget.setSize(w, h); g.normalRenderTarget?.setSize(1, 1);
    g.gtaoMaterial.uniforms.resolution.value.set(w, h); g.pdMaterial.uniforms.resolution.value.set(w, h);
    this.bloom.setSize(w, h);
    if (this.shafts) this.shafts.setSize(w, h);
    this.finish.uniforms.texel.value.set(1 / w, 1 / h);
    this.reset();
  }

  reset() { this.count = 0; }
  get settled() { return this.count >= this.maxStill; }

  // kind: 'move' (one clean frame), 'still' (one more sample of the settling picture), 'overlay'
  // (only what lives on layer 1, over the picture already settled)
  render(kind, time = 0) {
    const R = this.renderer, cam = this.camera, scene = this.scene;
    const keepAuto = R.autoClear;
    if (kind !== 'overlay') {
      if (kind === 'move') this.count = 0;
      const n = this.count;
      // the lens shift for this sample, in device pixels
      const v = cam.view && cam.view.enabled ? { ...cam.view } : null;
      if (n > 0) {
        const jx = halton(n + 1, 2) - 0.5, jy = halton(n + 1, 3) - 0.5, k = 1 / this.dpr;
        const b = v || { fullWidth: this.cssW, fullHeight: this.cssH, offsetX: 0, offsetY: 0, width: this.cssW, height: this.cssH };
        cam.setViewOffset(b.fullWidth, b.fullHeight, b.offsetX + jx * k, b.offsetY + jy * k, b.width, b.height);
        this.noiseShift.value.set(halton(n + 1, 5), halton(n + 1, 7));
      } else this.noiseShift.value.set(0, 0);
      cam.layers.set(0);
      R.setRenderTarget(this.sceneRT); R.autoClear = true; R.render(scene, cam);
      if (this.aoOn) this.runAO();
      if (this.shafts && this.shafts.enabled) this.shafts.render(R, this.sceneRT.depthTexture, n);
      const src = this.acc[n % 2], dst = this.acc[(n + 1) % 2];
      const u = this.mix.uniforms;
      u.tScene.value = this.sceneRT.texture; u.tAO.value = this.gtao.pdRenderTarget.texture; u.tAcc.value = src.texture;
      u.w.value = 1 / (n + 1); u.aoOn.value = this.aoOn ? 1 : 0;
      u.shaftsOn.value = this.shafts && this.shafts.enabled ? 1 : 0; u.tShafts.value = this.shafts ? this.shafts.texture : null;
      this.quad.material = this.mix; R.setRenderTarget(dst); this.quad.render(R);
      this.latest = dst;
      this.count = n + 1;
      if (n > 0) { if (v) cam.setViewOffset(v.fullWidth, v.fullHeight, v.offsetX, v.offsetY, v.width, v.height); else cam.clearViewOffset(); }
    }
    // the picture, the room's depth, then what moves on its own
    const restore = this.restore.uniforms;
    restore.tColor.value = this.latest.texture; restore.tDepth.value = this.sceneRT.depthTexture;
    this.quad.material = this.restore; R.setRenderTarget(this.display); R.autoClear = false; R.clear(false, true, false); this.quad.render(R);
    const bg = scene.background, keepShadow = R.shadowMap.needsUpdate; scene.background = null; R.shadowMap.needsUpdate = false;
    cam.layers.set(OVERLAY); R.render(scene, cam); cam.layers.set(0);
    scene.background = bg; R.shadowMap.needsUpdate = keepShadow;
    this.meter.uniforms.tColor.value = this.display.texture; this.quad.material = this.meter; R.setRenderTarget(this.lumRT); this.quad.render(R);
    this.bloom.render(R, null, this.display, 0, false);
    this.finish.uniforms.tDiffuse.value = this.display.texture; this.finish.uniforms.time.value = time;
    this.quad.material = this.finish; R.setRenderTarget(null); this.quad.render(R);
    R.autoClear = keepAuto;
    this.frame++;
  }

  runAO() {
    const g = this.gtao, cam = this.camera, u = g.gtaoMaterial.uniforms;
    u.cameraNear.value = cam.near; u.cameraFar.value = cam.far;
    u.cameraProjectionMatrix.value.copy(cam.projectionMatrix);
    u.cameraProjectionMatrixInverse.value.copy(cam.projectionMatrixInverse);
    u.cameraWorldMatrix.value.copy(cam.matrixWorld);
    g.renderPass(this.renderer, g.gtaoMaterial, g.gtaoRenderTarget, 0xffffff, 1.0);
    g.pdMaterial.uniforms.cameraProjectionMatrixInverse.value.copy(cam.projectionMatrixInverse);
    g.renderPass(this.renderer, g.pdMaterial, g.pdRenderTarget, 0xffffff, 1.0);
  }
}
