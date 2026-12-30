// Sculpting: distance functions -> smooth mesh (naive surface nets), skin weights from nearest bones
import * as THREE from 'three';
export const smin = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k / 4; };
export const smax = (a, b, k) => -smin(-a, -b, k);
// tapered capsule a->b with radii ra->rb
export function cone(x, y, z, a, b, ra, rb) {
  const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], px = x - a[0], py = y - a[1], pz = z - a[2];
  const t = Math.min(1, Math.max(0, (px * dx + py * dy + pz * dz) / (dx * dx + dy * dy + dz * dz)));
  return Math.hypot(px - dx * t, py - dy * t, pz - dz * t) - (ra + (rb - ra) * t);
}
export function rbox(x, y, z, c, h, r) {
  const qx = Math.abs(x - c[0]) - h[0] + r, qy = Math.abs(y - c[1]) - h[1] + r, qz = Math.abs(z - c[2]) - h[2] + r;
  return Math.hypot(Math.max(qx, 0), Math.max(qy, 0), Math.max(qz, 0)) + Math.min(Math.max(qx, qy, qz), 0) - r;
}
// Finished shapes are kept between runs (cache/), because sculpting is the slow part. The key is thousands of measured points of the shape itself; a change in engine/ empties the cache.
export const shelf = { have: new Map(), used: new Map(), fresh: 0 };
const mark = (f, min, max, s, count) => { let a = 0x811c9dc5, b = 0x1b873593; const F = new Float64Array(1), I = new Uint32Array(F.buffer), eat = v => { F[0] = v; a = Math.imul(a ^ I[0], 0x01000193); a = Math.imul(a ^ I[1], 0x01000193); b = Math.imul(b ^ I[1], 0x85ebca6b) ^ (b >>> 13); b = Math.imul(b ^ I[0], 0xc2b2ae35); }; [...min, ...max, s].forEach(eat); for (let i = 1; i <= count; i++) eat(f(min[0] + (max[0] - min[0]) * (i * .8191725134 % 1), min[1] + (max[1] - min[1]) * (i * .6710436067 % 1), min[2] + (max[2] - min[2]) * (i * .5497004779 % 1))); return (a >>> 0).toString(36) + (b >>> 0).toString(36); };
const geometry = ({ p, n, i }) => { const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.BufferAttribute(p.slice(), 3)); G.setAttribute('normal', new THREE.BufferAttribute(n.slice(), 3)); G.setIndex(new THREE.BufferAttribute(i.slice(), 1)); return G; };
export function mesh(f, min, max, s) {
  const n = [0, 1, 2].map(i => Math.ceil((max[i] - min[i]) / s) + 1), [nx, ny, nz] = n, key = mark(f, min, max, s, Math.min(20000, Math.max(3000, nx * ny * nz / 20 | 0))), had = shelf.have.get(key) ?? shelf.used.get(key); if (had) { shelf.used.set(key, had); return geometry(had); }
  const V = new Float32Array(nx * ny * nz);
  const id = (i, j, k) => i + nx * (j + ny * k);
  for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) V[id(i, j, k)] = f(min[0] + i * s, min[1] + j * s, min[2] + k * s);
  const pos = [], nor = [], idx = [], cell = new Int32Array(nx * ny * nz).fill(-1), e = s * 0.5;
  for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    let c = 0, X = 0, Y = 0, Z = 0;
    const g = (a, b, d) => V[id(i + a, j + b, k + d)];
    for (let ax = 0; ax < 3; ax++) for (let q = 0; q < 4; q++) {
      const o = [0, 0, 0]; o[(ax + 1) % 3] = q & 1; o[(ax + 2) % 3] = q >> 1; const p = [...o]; p[ax] = 1;
      const a = g(...o), b = g(...p); if ((a < 0) === (b < 0)) continue;
      const t = a / (a - b); o[ax] = t; X += o[0]; Y += o[1]; Z += o[2]; c++;
    }
    if (!c) continue;
    cell[id(i, j, k)] = pos.length / 3;
    const x = min[0] + (i + X / c) * s, y = min[1] + (j + Y / c) * s, z = min[2] + (k + Z / c) * s;
    const gx = f(x + e, y, z) - f(x - e, y, z), gy = f(x, y + e, z) - f(x, y - e, z), gz = f(x, y, z + e) - f(x, y, z - e), l = Math.hypot(gx, gy, gz) || 1;
    pos.push(x, y, z); nor.push(gx / l, gy / l, gz / l);
  }
  const step = [1, nx, nx * ny];
  for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
    const p = id(i, j, k), a = V[p] < 0;
    for (let ax = 0; ax < 3; ax++) {
      if (a === (V[p + step[ax]] < 0)) continue;
      const u = step[(ax + 1) % 3], v = step[(ax + 2) % 3], q = [cell[p - u - v], cell[p - v], cell[p], cell[p - u]];
      if (a) idx.push(q[0], q[1], q[2], q[0], q[2], q[3]); else idx.push(q[0], q[2], q[1], q[0], q[3], q[2]);
    }
  }
  const made = { p: new Float32Array(pos), n: new Float32Array(nor), i: new Uint32Array(idx) }; shelf.used.set(key, made); shelf.fresh++; return geometry(made);
}
// one file: [length of the list, the list as JSON, all the numbers]
export function pack() { const L = [], parts = []; let at = 0; for (const [k, g] of shelf.used) { L.push([k, at, g.p.length, g.i.length]); parts.push(g.p, g.n, g.i); at += g.p.length * 2 + g.i.length; } let head = JSON.stringify(L); head += ' '.repeat((4 - (head.length % 4)) % 4); return new Blob([new Uint32Array([head.length]), head, ...parts]); }
export function unpack(b) { const h = new Uint32Array(b, 0, 1)[0], o = 4 + h; for (const [k, at, p, i] of JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, h)))) shelf.have.set(k, { p: new Float32Array(b, o + at * 4, p), n: new Float32Array(b, o + (at + p) * 4, p), i: new Uint32Array(b, o + (at + p * 2) * 4, i) }); }
// segs: [{ i: bone index, a, b }] ; weight = 1 / distance^pow, best 4
export function skin(G, segs, pow = 6) {
  const P = G.attributes.position, si = [], sw = [];
  for (let v = 0; v < P.count; v++) {
    const w = segs.map(s => [s.i, 1 / Math.pow(Math.max(0.004, cone(P.getX(v), P.getY(v), P.getZ(v), s.a, s.b, 0, 0)), pow)]).sort((a, b) => b[1] - a[1]).slice(0, 4);
    while (w.length < 4) w.push([0, 0]);
    const t = w.reduce((a, b) => a + b[1], 0); w.forEach(q => { si.push(q[0]); sw.push(q[1] / t); });
  }
  G.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(si, 4)); G.setAttribute('skinWeight', new THREE.Float32BufferAttribute(sw, 4)); return G;
}
