// Look: two flat colours per material (lit / shade, hard edge) + screen-space ink line (inverted hull, constant px)
// Extras: flame light (everything fades to GRADE.amb away from the flame), peel (colour -> clay -> paper -> gone, top down), soft (plain grey 3D)
import * as THREE from 'three';
const grad = new THREE.DataTexture(new Uint8Array([0, 0, 0, 255, 255, 255, 255, 255]), 2, 1, THREE.RGBAFormat);
grad.minFilter = grad.magFilter = THREE.NearestFilter; grad.needsUpdate = true;
export const RES = new THREE.Vector2(1920, 1080);
const V = v => ({ value: v });
// shared by every toon material; the key light must have intensity Math.PI. flame = view-space position + reach
export const GRADE = { lit: V(new THREE.Color(1, 1, 1)), shade: V(new THREE.Color(1, 1, 1)), rim: V(new THREE.Color(0, 0, 0)), amb: V(new THREE.Color(0.1, 0.08, 0.2)), flame: V(new THREE.Vector4(0, 0, 0, 5)), dark: V(0), sweep: V(new THREE.Vector2(9, 9)), peel: V(new THREE.Vector3(-1, -1, -1)) };
const PEELY = 'float y_ = 1.0 - gl_FragCoord.y / gRes.y + 0.018 * sin(gl_FragCoord.x / gRes.x * 40.0) + 0.012 * sin(gl_FragCoord.x / gRes.x * 97.0);';
export function toon({ shade = 0x888888, metal = 0, paint = null, cols = [], ...opts }) {
  const m = new THREE.MeshToonMaterial({ gradientMap: grad, ...opts }), sh = V(new THREE.Color(shade)); m.userData.u = { uPeel: V(0), uSoft: V(0) };
  m.userData.cols = cols.map(c => V(new THREE.Color(c))); if (paint || metal) m.customProgramCacheKey = () => 'p5' + metal + (paint || '');
  m.onBeforeCompile = s => {
    if (paint) { m.userData.cols.forEach((c, i) => s.uniforms['C' + i] = c); const q = cols.map((_, i) => `uniform vec3 C${i};`).join(''); s.vertexShader = 'varying vec3 vB;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vB = position;'); s.fragmentShader = 'varying vec3 vB;' + q + '\n' + s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>\n { vec3 p = vB; float X = abs(p.x); vec3 c = C0; ${paint} diffuseColor.rgb = c; }`); }
    Object.assign(s.uniforms, { uSh: sh, gLit: GRADE.lit, gShade: GRADE.shade, gRim: GRADE.rim, gAmb: GRADE.amb, gFlame: GRADE.flame, gDark: GRADE.dark, gPeel: GRADE.peel, gSweep: GRADE.sweep, gRes: V(RES) }, m.userData.u);
    s.fragmentShader = 'uniform vec3 uSh, gLit, gShade, gRim, gAmb, gPeel; uniform vec4 gFlame; uniform float gDark, uPeel, uSoft; uniform vec2 gRes, gSweep;\n' + s.fragmentShader.replace('#include <opaque_fragment>', `
      vec3 b_ = max(diffuseColor.rgb, vec3(1e-3)), n_ = normalize(normal);
      float k_ = smoothstep(0.35, 0.5, dot(reflectedLight.directDiffuse / b_, vec3(0.3333)));
      float r_ = smoothstep(0.80, 0.86, 1.0 - abs(dot(n_, normalize(vViewPosition))));
      outgoingLight = mix(diffuseColor.rgb * uSh * gShade, diffuseColor.rgb * gLit, k_) + gRim * r_ * k_;
${metal ? 'vec3 v_ = normalize(vViewPosition); float h_ = 0.0;\n#if NUM_DIR_LIGHTS > 0\n h_ = dot(n_, normalize(directionalLights[0].direction + v_));\n#endif\n vec3 rf_ = reflect(-v_, n_); outgoingLight *= 1.0 - 0.32 * smoothstep(0.02, 0.06, 0.16 - abs(rf_.y + 0.12)); outgoingLight += diffuseColor.rgb * (0.55 * smoothstep(0.90, 0.92, h_) + 0.9 * smoothstep(0.975, 0.982, h_)); outgoingLight = min(outgoingLight, vec3(1.0));' : ''}
      float l_ = 0.5; 
      #if NUM_DIR_LIGHTS > 0
        l_ = max(dot(n_, directionalLights[0].direction), 0.0);
      #endif
      vec3 clay_ = vec3(0.50, 0.49, 0.52) * (0.22 + 0.9 * l_) + 0.25 * pow(l_, 18.0);
      #ifdef USE_MAP
        clay_ *= 0.18 + 0.95 * dot(diffuseColor.rgb, vec3(0.3, 0.5, 0.2)); // eyes and mouth still read on grey clay
      #endif
      outgoingLight = mix(outgoingLight, clay_, max(uSoft, step(gSweep.x, gl_FragCoord.x / gRes.x)));
      if (uPeel > 0.5) { ${PEELY} if (y_ < gPeel.z) discard; else if (y_ < gPeel.y) outgoingLight = vec3(0.93, 0.90, 0.84); else if (y_ < gPeel.x) outgoingLight = clay_; }
      float f_ = 1.0 - smoothstep(0.12, 1.0, distance(-vViewPosition, gFlame.xyz) / gFlame.w); f_ = mix(f_, floor(f_ * 4.0 + 0.5) / 4.0, 0.65);
      outgoingLight *= mix(vec3(1.0), mix(gAmb, vec3(1.0), f_), gDark);
      #include <opaque_fragment>`);
  };
  return m;
}
export function inkMat(px = 3) {
  const m = new THREE.MeshBasicMaterial({ color: 0x1c0f1e, side: THREE.BackSide }); m.userData.u = { uPeel: V(0), uPx: V(px) };
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, { uRes: V(RES), gRes: V(RES), gPeel: GRADE.peel, gSweep: GRADE.sweep }, m.userData.u);
    s.vertexShader = 'uniform vec2 uRes; uniform float uPx;\n' + s.vertexShader.replace('#include <project_vertex>', `#include <project_vertex>
      #ifdef USE_SKINNING
        vec3 vn_ = -normalize(transformedNormal); // three flips it for BackSide
      #else
        vec3 vn_ = normalize(normalMatrix * normal);
      #endif
      vec2 d_ = normalize((projectionMatrix * vec4(vn_, 0.0)).xy * uRes + 1e-6);
      gl_Position.xy += d_ * uPx * 1.25 * (uRes.x / 1080.0) * 2.0 / uRes * gl_Position.w;
      vec4 zb_ = projectionMatrix * (mvPosition + vec4(0.0, 0.0, -0.012, 0.0)); gl_Position.z = zb_.z / zb_.w * gl_Position.w; // sit just behind the surface: no ticks along edges`);
    s.fragmentShader = 'uniform vec3 gPeel; uniform float uPeel; uniform vec2 gRes, gSweep;\n' + s.fragmentShader.replace('#include <opaque_fragment>', `if (gl_FragCoord.x / gRes.x > gSweep.y) discard; if (uPeel > 0.5) { ${PEELY} if (y_ < gPeel.z) discard; }\n#include <opaque_fragment>`);
  };
  return m;
}
export function outline(mesh, px = 3, geo) {
  let o;
  if (mesh.isSkinnedMesh) { o = new THREE.SkinnedMesh(mesh.geometry, inkMat(px)); o.bind(mesh.skeleton, mesh.bindMatrix); mesh.parent.add(o); }
  else { o = new THREE.Mesh(geo || mesh.geometry, inkMat(px)); mesh.add(o); }
  o.frustumCulled = false; o.userData.ink = px; return o;
}
// per-object switches
export function setU(root, name, v) { root.traverse(o => { const u = o.material?.userData?.u?.[name]; if (u) u.value = name === 'uPx' ? v * (o.userData.ink ?? 1) : v; }); }
// flat materials (sky, lamps) that also turn grey to the right of the sweep
export function sweepBasic(m) { m.onBeforeCompile = s => { s.uniforms.gSweep = GRADE.sweep; s.uniforms.gRes = V(RES); s.fragmentShader = 'uniform vec2 gSweep, gRes;\n' + s.fragmentShader.replace('#include <opaque_fragment>', 'if (gl_FragCoord.x / gRes.x > gSweep.x) outgoingLight = vec3(dot(outgoingLight, vec3(0.3, 0.55, 0.15)) * 0.62 + 0.05);\n#include <opaque_fragment>'); }; return m; }
