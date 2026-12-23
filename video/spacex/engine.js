// Cinematic render engine: three.js (WebGL2 on SwiftShader, CPU only).
// Layers per frame: volumetric fog (half res) -> 3D world (bokeh particles with depth of field, orb agents,
// light filaments, 3D cards) -> 2D overlay canvas (typography, UI) -> bloom -> lens pass
// (barrel distortion, chromatic aberration, light rays from the overlay, glitch blocks, grain, vignette, letterbox).
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';

export const W = 1920, H = 1080;
export const renderer = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(1); renderer.setSize(W, H);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.NoToneMapping;
document.body.appendChild(renderer.domElement);

// ---------- 2D overlay canvas ----------
export const ov = document.createElement('canvas'); ov.width = W; ov.height = H;
export const ctx = ov.getContext('2d');
// base canvas: drawn under the 3D layer (maps, illustrated backgrounds)
export const bv = document.createElement('canvas'); bv.width = W; bv.height = H;
export const bctx = bv.getContext('2d');
const bvTex = new THREE.CanvasTexture(bv); bvTex.colorSpace = THREE.SRGBColorSpace; bvTex.minFilter = THREE.LinearFilter; bvTex.generateMipmaps = false;
const ovTex = new THREE.CanvasTexture(ov); ovTex.colorSpace = THREE.SRGBColorSpace; ovTex.minFilter = THREE.LinearFilter; ovTex.generateMipmaps = false;

// ---------- fog (rendered at half resolution) ----------
const FOG_W = 960, FOG_H = 540;
const fogRT = new THREE.WebGLRenderTarget(FOG_W, FOG_H, { type: THREE.HalfFloatType });
export const fogU = {
  uT: { value: 0 }, uA: { value: new THREE.Color('#05090a') }, uB: { value: new THREE.Color('#0c1c1d') }, uC: { value: new THREE.Color('#2a2618') },
  uFog: { value: new THREE.Color('#1d3a3a') }, uDensity: { value: 0.8 }, uLight: { value: new THREE.Vector2(0.5, 0.42) },
  uLightC: { value: new THREE.Color('#ffb060') }, uLightI: { value: 0.6 }, uLight2: { value: new THREE.Vector2(0.15, 0.9) },
  uLight2C: { value: new THREE.Color('#2aa89a') }, uLight2I: { value: 0.25 }, uDrift: { value: new THREE.Vector2(0.02, 0.005) }, uBright: { value: 1 },
};
const fogMat = new THREE.ShaderMaterial({
  uniforms: fogU, depthWrite: false, depthTest: false,
  vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }`,
  fragmentShader: `
  varying vec2 vUv; uniform float uT, uDensity, uLightI, uLight2I, uBright; uniform vec3 uA, uB, uC, uFog, uLightC, uLight2C; uniform vec2 uLight, uLight2, uDrift;
  float h(vec2 p){ p = fract(p*vec2(123.34, 456.21)); p += dot(p, p+45.32); return fract(p.x*p.y); }
  float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f);
    return mix(mix(h(i), h(i+vec2(1,0)), f.x), mix(h(i+vec2(0,1)), h(i+vec2(1,1)), f.x), f.y); }
  float fbm(vec2 p){ float a = .5, s = 0.; for (int i = 0; i < 5; i++){ s += a*n(p); p = p*2.03 + 17.1; a *= .5; } return s; }
  void main(){
    vec2 uv = vUv; vec2 p = (uv - .5)*vec2(1.7778, 1.)*2.2;
    vec3 col = mix(uC, mix(uB, uA, smoothstep(.45, 1., uv.y)), smoothstep(0., .6, uv.y));
    vec2 q = vec2(fbm(p + uT*uDrift*6.), fbm(p + vec2(5.2, 1.3) - uT*uDrift*4.));
    float f = fbm(p + 1.6*q + uT*uDrift*10.);
    float fog = smoothstep(.25, .95, f) * uDensity;
    vec2 d1 = (uv - uLight)*vec2(1.7778, 1.); float l1 = exp(-dot(d1, d1)*5.) + .35*exp(-dot(d1, d1)*.8);
    vec2 d2 = (uv - uLight2)*vec2(1.7778, 1.); float l2 = exp(-dot(d2, d2)*3.);
    // light scattered by the fog: brighter where the fog is dense
    vec3 lit = uLightC*l1*uLightI*(.15 + .9*fog*fog) + uLight2C*l2*uLight2I*(.15 + .8*fog);
    col = mix(col, uFog, fog*.55) + lit;
    gl_FragColor = vec4(col*uBright, 1.);
  }`,
});
const fogScene = new THREE.Scene(); fogScene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), fogMat));
const flatCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

// ---------- main scene ----------
export const scene = new THREE.Scene();
export const camera = new THREE.PerspectiveCamera(35, W / H, 0.1, 400);
function screenQuad(map, order, extra = {}) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({
    uniforms: { map: { value: map }, uA: { value: 1 } }, depthWrite: false, depthTest: false, transparent: true,
    vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }`,
    fragmentShader: `varying vec2 vUv; uniform sampler2D map; uniform float uA; void main(){ vec4 c = texture2D(map, vUv); gl_FragColor = vec4(c.rgb, c.a*uA); }`,
    ...extra }));
  m.frustumCulled = false; m.renderOrder = order; return m;
}
const bgQuad = screenQuad(fogRT.texture, -100, { transparent: false }); scene.add(bgQuad);
export const ovQuad = screenQuad(ovTex, 1000); scene.add(ovQuad);
export const bvQuad = screenQuad(bvTex, -50); scene.add(bvQuad);

// ---------- bokeh particles (depth of field per point) ----------
export const dof = { focus: { value: 10 }, aperture: { value: 0.9 }, px: { value: H / (2 * Math.tan(THREE.MathUtils.degToRad(17.5))) } };
const sprite = (() => { const s = 128, c = document.createElement('canvas'); c.width = c.height = s; return c; })();
export function makeBokeh(n) {
  const g = new THREE.BufferGeometry();
  const pos = new Float32Array(n * 3), col = new Float32Array(n * 3), size = new Float32Array(n), alpha = new Float32Array(n);
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  g.setAttribute('size', new THREE.BufferAttribute(size, 1)); g.setAttribute('alpha', new THREE.BufferAttribute(alpha, 1));
  const m = new THREE.ShaderMaterial({
    uniforms: { ...dof, uGlobal: { value: 1 } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, vertexColors: true,
    vertexShader: `attribute float size; attribute float alpha; uniform float focus, aperture, px; varying vec3 vC; varying float vA, vBlur;
      void main(){ vec4 mv = modelViewMatrix*vec4(position, 1.); float d = max(.1, -mv.z);
        float core = size*px/d; float coc = abs(d - focus)*aperture*px*.035/d;
        float ps = max(1.5, core + coc); gl_PointSize = min(ps, 260.);
        vBlur = clamp(coc/(core + coc + .001), 0., 1.);
        vA = alpha*clamp((core*core + 3.)/(ps*ps)*1.6, .015, 1.); vC = color; gl_Position = projectionMatrix*mv; }`,
    fragmentShader: `varying vec3 vC; varying float vA, vBlur; uniform float uGlobal;
      void main(){ vec2 p = gl_PointCoord*2. - 1.; float r = length(p); if (r > 1.) discard;
        float sharp = exp(-r*r*5.5);
        float disc = smoothstep(1., .82, r)*(.75 + .45*smoothstep(.55, .95, r));     // bokeh disc with a brighter rim
        float a = mix(sharp, disc, vBlur);
        gl_FragColor = vec4(vC*a*vA*uGlobal, 1.); }`,
  });
  const pts = new THREE.Points(g, m); pts.frustumCulled = false; pts.renderOrder = 10;
  return { pts, pos, col, size, alpha, n, upd() { for (const k of ['position', 'color', 'size', 'alpha']) g.attributes[k].needsUpdate = true; } };
}
// glowing light filaments (additive line segments with a travelling pulse)
export function makeLines(n) {
  const g = new THREE.BufferGeometry();
  const pos = new Float32Array(n * 6), u = new Float32Array(n * 2), a = new Float32Array(n * 2), col = new Float32Array(n * 6);
  for (let i = 0; i < n; i++) { u[i*2] = 0; u[i*2+1] = 1; }
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('u', new THREE.BufferAttribute(u, 1));
  g.setAttribute('a', new THREE.BufferAttribute(a, 1)); g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  const m = new THREE.ShaderMaterial({
    uniforms: { uT: { value: 0 } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, vertexColors: true,
    vertexShader: `attribute float u; attribute float a; varying float vU, vA; varying vec3 vC; void main(){ vU = u; vA = a; vC = color; gl_Position = projectionMatrix*modelViewMatrix*vec4(position, 1.); }`,
    fragmentShader: `uniform float uT; varying float vU, vA; varying vec3 vC; void main(){ float p = fract(vU - uT*.6); float pulse = exp(-pow((p - .5)*14., 2.));
      gl_FragColor = vec4(vC*vA*(.18 + 1.6*pulse), 1.); }`,
  });
  const l = new THREE.LineSegments(g, m); l.frustumCulled = false; l.renderOrder = 9;
  return { l, pos, a, col, n, mat: m, upd() { g.attributes.position.needsUpdate = true; g.attributes.a.needsUpdate = true; g.attributes.color.needsUpdate = true; } };
}
// a 3D card textured with its own 2D canvas
export function makeCard(w, h, pxW, pxH) {
  const c = document.createElement('canvas'); c.width = pxW; c.height = pxH;
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
  const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat); mesh.renderOrder = 20;
  return { mesh, c, x: c.getContext('2d'), tex, mat };
}

// ---------- post ----------
const composer = new EffectComposer(renderer, new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType }));
composer.addPass(new RenderPass(scene, camera));
export const bloom = new UnrealBloomPass(new THREE.Vector2(W / 2, H / 2), 0.7, 0.5, 0.86);
composer.addPass(bloom);
export const lensU = {
  tDiffuse: { value: null }, tOv: { value: ovTex }, uT: { value: 0 }, uCA: { value: 1.0 }, uBarrel: { value: 0.035 }, uGrain: { value: 0.05 },
  uVig: { value: 0.55 }, uGlitch: { value: 0 }, uSeed: { value: 0 }, uFade: { value: 0 }, uFadeC: { value: new THREE.Color(0, 0, 0) },
  uDesat: { value: 0 }, uTint: { value: new THREE.Color(1, 1, 1) }, uScan: { value: 0 }, uRays: { value: 0 }, uRayC: { value: new THREE.Vector2(0.5, 0.5) },
  uRayCol: { value: new THREE.Color('#ffb46a') }, uBar: { value: 92 / 1080 }, uShake: { value: new THREE.Vector2(0, 0) }, uLift: { value: 0 },
  uMB: { value: new THREE.Vector2(0, 0) }, uLeak: { value: 0 }, uLeakPos: { value: new THREE.Vector2(0.9, 0.2) }, uLeakCol: { value: new THREE.Color('#ff8a3c') },
};
const lens = new ShaderPass(new THREE.ShaderMaterial({
  uniforms: lensU,
  vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position, 1.); }`,
  fragmentShader: `
  varying vec2 vUv; uniform sampler2D tDiffuse, tOv; uniform float uT, uCA, uBarrel, uGrain, uVig, uGlitch, uSeed, uFade, uDesat, uScan, uRays, uBar, uLift, uLeak;
  uniform vec2 uMB, uLeakPos; uniform vec3 uLeakCol;
  uniform vec3 uFadeC, uTint, uRayCol; uniform vec2 uRayC, uShake;
  float h(vec2 p){ p = fract(p*vec2(123.34, 456.21)); p += dot(p, p+45.32); return fract(p.x*p.y); }
  void main(){
    vec2 uv = vUv + uShake;
    // glitch: horizontal block displacement
    if (uGlitch > 0.){ float row = floor(uv.y*mix(18., 60., h(vec2(uSeed, 1.))));
      float r = h(vec2(row, uSeed)); if (r < .35*uGlitch) uv.x += (h(vec2(row, uSeed+3.)) - .5)*.25*uGlitch; }
    vec2 c = uv - .5; float r2 = dot(c*vec2(1.7778, 1.), c*vec2(1.7778, 1.));
    vec2 duv = .5 + c*(1. + uBarrel*r2);
    float ca = (.0025 + .006*r2)*uCA + .02*uGlitch;
    vec3 col = vec3(texture2D(tDiffuse, duv + c*ca).r, texture2D(tDiffuse, duv).g, texture2D(tDiffuse, duv - c*ca).b);
    // motion blur for whip pans
    if (length(uMB) > 0.0005){ vec3 acc = col; for (int i = 1; i < 12; i++){ float k = float(i)/11. - .5; acc += texture2D(tDiffuse, duv + uMB*k).rgb; } col = acc/12.; }
    // light rays streaming from the overlay (titles), radial blur toward uRayC
    if (uRays > 0.){ vec3 acc = vec3(0.); vec2 dir = (duv - uRayC); float w = 1.;
      for (int i = 0; i < 28; i++){ vec2 s = duv - dir*(float(i)/28.)*.45; float a = texture2D(tOv, s).a; acc += a*w; w *= .93; }
      col += uRayCol*acc*uRays*.06; }
    // light leak: soft warm glow sweeping in from an edge
    if (uLeak > 0.){ vec2 lp = (vUv - uLeakPos)*vec2(1.7778, 1.); col += uLeakCol*uLeak*(exp(-dot(lp, lp)*1.8)*.9 + .12); }
    col = 1. - exp(-col*1.6);          // filmic roll-off, no clipped highlights
    float l = dot(col, vec3(.299, .587, .114));
    col = mix(col, vec3(l), uDesat)*uTint;
    col = col*(1. + .12*uLift) + uLift*vec3(.015, .02, .022);
    col *= 1. - uScan*.35*step(.5, fract(vUv.y*270.));
    float v = smoothstep(1.25, .35, length(c*vec2(1.25, 1.)));
    col *= mix(1., v, uVig);
    col += (h(vUv*vec2(1920., 1080.) + fract(uT*13.7)*91.) - .5)*uGrain;
    col = mix(col, uFadeC, clamp(uFade, 0., 1.));
    if (vUv.y < uBar || vUv.y > 1. - uBar) col = vec3(0.);
    gl_FragColor = vec4(col, 1.);
  }`,
}));
composer.addPass(lens);

// ---------- frame ----------
export function draw(t) {
  ovTex.needsUpdate = true; bvTex.needsUpdate = true;
  fogU.uT.value = t; lensU.uT.value = t;
  renderer.setRenderTarget(fogRT); renderer.render(fogScene, flatCam); renderer.setRenderTarget(null);
  composer.render();
}
export { THREE };
