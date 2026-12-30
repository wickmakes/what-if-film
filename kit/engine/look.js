// What-if look: two flat tones with a hard edge, a thin rim of light on the lit side, three line weights, a colour drain driven by danger, soft background behind a sharp hero.
import { THREE, add as add0, RES, canvas, mix } from './base.js';
export { THREE, RES, canvas, mix };
export const INK = 0x1a1630, W = { hero: 3.4, cast: 2.3, prop: 1.7, set: .95 };     // line weight says who matters
const V = v => ({ value: v }), C = h => new THREE.Color(h);
export const G = { lit: V(C(0xffffff)), shade: V(C(0xb7a6e0)), hero: V(C(0xb7a6e0)), heroLit: V(C(0xffffff)), rim: V(C(0xfff0b0)), haze: V(0), hazeA: V(C(0x5668c4)), hazeB: V(C(0xffb47a)), sunV: V(new THREE.Vector3(0, 0, -1)), drain: V(0), drainTo: V(C(0xb9b6c4)), sky: [0x2f8fe8, 0x7cc4f2, 0xdff3ee], blur: 0, bw: V(0) };
// time of day: light, shadow colour, rim, sky top to bottom
export const MOODS = {
  day: { lit: 0xffffff, shade: 0xb0a0e2, hero: 0xb8a8e4, heroLit: 0xffffff, rim: 0xfff2b4, sky: [0x2586e6, 0x6fc0f4, 0xe2f5ee] },
  dusk: { lit: 0xffcfae, shade: 0x9a72c4, hero: 0xdcb0d2, heroLit: 0xffe2c4, rim: 0xffd27a, sky: [0x5a4fb8, 0xf08aa8, 0xffc887] },
  night: { lit: 0xb9c6ff, shade: 0x6a70c8, hero: 0xc3cbff, heroLit: 0xf6f8ff, rim: 0xf4f8ff, sky: [0x101a5c, 0x2f49b4, 0x7f9cf0] },
  storm: { lit: 0xc9d4ff, shade: 0x5560b4, hero: 0xaeb2e8, heroLit: 0xfff1dc, rim: 0xffe2a0, sky: [0x10163f, 0x2c3f9e, 0xffa866] },
  alarm: { lit: 0xffb09a, shade: 0x8a4a80, hero: 0xc07a9c, heroLit: 0xffd9c4, rim: 0xffe0b0, sky: [0x2a0d2e, 0x8a1f3f, 0xf0683f] } };
export const mood = (a, b = a, k = 0) => { const A = MOODS[a], B = MOODS[b]; for (const n of ['lit', 'shade', 'rim', 'hero', 'heroLit']) G[n].value.set(A[n]).lerp(C(B[n]), k); G.sky = A.sky.map((c, i) => C(c).lerp(C(B.sky[i]), k)); };
const grad = new THREE.DataTexture(new Uint8Array([0, 0, 0, 255, 255, 255, 255, 255]), 2, 1, THREE.RGBAFormat); grad.minFilter = grad.magFilter = THREE.NearestFilter; grad.needsUpdate = true;
// keep = 1: this thing never loses its colour (the hero). rim = 1: gets the edge light (people and props, not walls)
export function cel(color, { keep = 0, rim = 0, shade = 0xffffff, tri = 0, ...o } = {}) {
  const m = new THREE.MeshToonMaterial({ color, gradientMap: grad, ...o }), u = m.userData.u = { uKeep: V(keep), uRim: V(rim), uSh: V(C(shade)), uTri: V(tri) };
  m.onBeforeCompile = s => { Object.assign(s.uniforms, u, { gLit: keep ? G.heroLit : G.lit, gShade: keep ? G.hero : G.shade, gRim: G.rim, gDrain: G.drain, gTo: G.drainTo, gHz: G.haze, gHa: G.hazeA, gHb: G.hazeB, gSv: G.sunV, gBW: G.bw });
    s.fragmentShader = 'uniform float uKeep, uRim, uTri, gDrain, gHz, gBW; uniform vec3 gHa, gHb, gSv; uniform vec3 uSh, gLit, gShade, gRim, gTo;\n' + s.fragmentShader.replace('#include <opaque_fragment>', `
      vec3 b_ = max(diffuseColor.rgb, vec3(1e-3)), n_ = normalize(normal); float k_ = smoothstep(.35, .5, dot(reflectedLight.directDiffuse / b_, vec3(.3333)));
      outgoingLight = mix(diffuseColor.rgb * uSh * gShade, diffuseColor.rgb * gLit, k_);
      #if NUM_DIR_LIGHTS > 0
        if (uTri > .5) { float l_ = dot(n_, directionalLights[0].direction); outgoingLight = mix(outgoingLight, min(diffuseColor.rgb * gLit * 1.45 + .10, vec3(1.)), step(.80, l_) * k_); outgoingLight *= mix(vec3(1.), vec3(.60, .56, .74), step(l_, -.30)); float h_ = abs(fract((gl_FragCoord.x * .8 + gl_FragCoord.y) * .115) - .5) * 2.; outgoingLight = mix(outgoingLight, outgoingLight * .34, step(.62, h_) * smoothstep(-.36, -.30, l_) * smoothstep(-.16, -.22, l_)); }
        float e_ = 1. - abs(dot(n_, normalize(vViewPosition))), r_ = smoothstep(.70, .73, e_) * (1. - smoothstep(.93, .95, e_)) * step(.30, dot(n_, directionalLights[0].direction)) * k_; float back_ = clamp(-directionalLights[0].direction.z, 0., 1.); r_ = max(r_, smoothstep(.52, .56, e_) * step(.12, dot(n_, directionalLights[0].direction)) * step(.15, back_)); outgoingLight = mix(outgoingLight, gRim, r_ * .9 * uRim);
      #endif
      { float D_ = length(vViewPosition); outgoingLight = mix(outgoingLight, mix(gHa, gHb, smoothstep(.80, .995, dot(-vViewPosition / D_, gSv))), (1. - exp(-gHz * D_)) * (1. - uKeep)); }
      float y_ = dot(outgoingLight, vec3(.3, .55, .15)); outgoingLight = mix(outgoingLight, gTo * (y_ * 1.05 + .02), gDrain * .82 * (1. - uKeep)); if (gBW > .5) outgoingLight = vec3((gBW > 1.5 ? 1. - k_ : k_) > .5 ? .96 : .01);
      #include <opaque_fragment>`); };
  m.customProgramCacheKey = () => 'whatif'; return m;
}
export const add = (g, geo, mat, p, w = W.set, r) => { const m = add0(g, geo, mat, p, w, r); m.children.forEach(c => c.material.color?.set(INK)); return m; };
export const box = (g, w, h, d, m, p, ink, r) => add(g, new THREE.BoxGeometry(w, h, d), m, p, ink, r), cyl = (g, a, b, h, m, p, ink, r, n = 28) => add(g, new THREE.CylinderGeometry(a, b, h, n), m, p, ink, r);
// ---- movement, measured on the reference: nothing is linear
export const pop = (t, d = .24) => { if (t <= 0) return { s: 0, r: 0 }; const k = Math.min(1, t / .066); return { s: k * (1 + .28 * Math.exp(-t / (d * .4)) * Math.cos(t * 22)), r: .42 * Math.exp(-t / (d * .6)) * Math.cos(t * 19) }; };      // there in 2 frames, swings to rest
export const hang = (t, a = .13) => t <= 0 ? 0 : .82 * (1 - Math.exp(-3.4 * t / a)) + .05 * t;                        // burst in 4 frames, then almost frozen drift
export const alive = (t, i = 0) => ({ breathe: .5 + .5 * Math.sin(t * 1.9 + i), bob: Math.sin(t * .95 + i * 2), blink: Math.max(0, 1 - Math.abs(((t + i * 1.3) % 3.3) - 3.1) / .075) });
export const push = (t, rate = .05) => 1 - rate * t;                                                                     // slow push-in, 5% a second
// ---- picture: background pass, blurred, then the hero layer on top, sharp
export function stage(R, S, cam) { const w = R.domElement.width, h = R.domElement.height; R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFShadowMap; R.shadowMap.autoUpdate = false; R.autoClear = false;
  const mk = s => new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, samples: s }), A = mk(4), B = mk(0), T = new THREE.WebGLRenderTarget(8, 8), qs = new THREE.Scene(), qc = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const qm = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { t: V(null), d: V(new THREE.Vector2()), out_: V(0) }, vertexShader: 'varying vec2 u; void main(){ u = uv; gl_Position = vec4(position.xy, 0., 1.); }', fragmentShader: `varying vec2 u; uniform sampler2D t; uniform vec2 d; uniform float out_; void main(){ vec3 c = vec3(0.); float s = 0.; for (int i = -12; i <= 12; i++) { float x = float(i) / 12., g = exp(-x * x * 3.); c += texture2D(t, clamp(u + d * x, vec2(.001), vec2(.999))).rgb * g; s += g; } gl_FragColor = vec4(c / s, 1.); if (out_ > .5) { \n#include <colorspace_fragment>\n } }` }); qs.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), qm));
  const quad = (tex, dx, dy, to, o) => { qm.uniforms.t.value = tex; qm.uniforms.d.value.set(dx, dy); qm.uniforms.out_.value = o; R.setRenderTarget(to); R.clear(); R.render(qs, qc); };
  return () => { cam.layers.enable(0); cam.layers.enable(1); R.shadowMap.needsUpdate = true; if (!G.blur) { R.setRenderTarget(null); R.clear(); R.render(S, cam); return; }
    R.setRenderTarget(T); R.clear(); R.render(S, cam); R.shadowMap.needsUpdate = false; cam.layers.set(0); R.setRenderTarget(A); R.clear(); R.render(S, cam); const b = G.blur / 1080; quad(A.texture, b * h / w, 0, B, 0); quad(B.texture, 0, b, null, 1); R.clearDepth(); cam.layers.set(1); R.render(S, cam); cam.layers.enable(0); }; }
export const front = o => o.traverse(q => q.layers.set(1));     // put a character on the sharp layer
export function sun(S, p = [-4, 7, 5], r = 9, at = [0, 1, 0]) { const l = new THREE.DirectionalLight(0xffffff, Math.PI); l.position.set(p[0] + at[0], p[1] + at[1], p[2] + at[2]); l.target.position.set(...at); l.castShadow = true; l.shadow.mapSize.set(4096, 4096); Object.assign(l.shadow.camera, { left: -r, right: r, top: r, bottom: -r, near: .5, far: 40 }); l.shadow.bias = -.0008; l.shadow.normalBias = .035; l.shadow.radius = 1; l.layers.enableAll(); S.add(l, l.target); return l; }
