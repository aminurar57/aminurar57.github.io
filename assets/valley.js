/* © 2026 Aminur (github.com/aminurar57). All rights reserved. See LICENSE. */
/* valley.js: the mountains, lake and sky behind the camp. No picture files: the land is grown from noise and worn
   down by simulated rain in a background worker, drawn once in 3D, then lit again whenever the sun moves. */
(() => {
'use strict';
const D = 1.15, EYE = .075;             // the camera: this far back from the far shore, this high above the water

/* ---------- the land (runs in the worker) ---------- */
function grow(light) {
  const NX = light ? 600 : 860, NZ = light ? 300 : 430, Z1 = 3.3, dz = Z1 / (NZ - 1), wide = z => 1.5 + 1.1 * z, X = (i, z) => (i / (NX - 1) * 2 - 1) * wide(z);
  const hash = (x, y) => { let h = Math.imul(x, 374761393) + Math.imul(y, 668265263) | 0; h = Math.imul(h ^ h >>> 13, 1274126177); return (h ^ h >>> 16) >>> 0; };
  const GX = [], GY = []; for (let i = 0; i < 64; i++) { const a = i / 64 * 6.2831853; GX.push(Math.cos(a)); GY.push(Math.sin(a)); }
  const noise = (x, y) => { const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi, u = fx * fx * fx * (fx * (fx * 6 - 15) + 10), v = fy * fy * fy * (fy * (fy * 6 - 15) + 10);
    const g = (a, b) => { const k = hash(xi + a, yi + b) & 63; return GX[k] * (fx - a) + GY[k] * (fy - b); }, a = g(0, 0), b = g(1, 0), c = g(0, 1), d = g(1, 1); return (a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v) * 1.5; };
  const fbm = (x, y, o) => { let s = 0, a = .5; for (let i = 0; i < o; i++) { s += a * noise(x, y); const t = x * 1.6 + y * 1.2; y = y * 1.6 - x * 1.2 + 7.3; x = t + 3.1; a *= .5; } return s; };
  const ridge = (x, y, o) => { let s = 0, a = .55, w = 1; for (let i = 0; i < o; i++) { let n = 1 - Math.abs(noise(x, y)) * 1.35; n = n > 0 ? n * n : 0; s += a * n * w; w = Math.min(1, n * 1.7); const t = x * 1.62 + y * 1.18; y = y * 1.62 - x * 1.18 + 5.7; x = t + 1.9; a *= .5; } return s; };
  const ss = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
  // each peak: where, how wide, how high, how sharp
  const PK = [[.62, 1.55, 1.12, 1.10, 1.12], [1.5, 1.8, .85, .66, 1.15], [.02, 2.3, .72, .36, 1.15], [-.85, 2.7, 1, .35, 1.2], [-1.75, 2.5, 1.05, .43, 1.2], [2.25, 2.3, .9, .80, 1.15], [-2.6, 2.6, .8, .55, 1.2], [.16, 1.2, .40, .20, 1.1], [1.08, 1.05, .5, .27, 1.1]];
  const H = new Float32Array(NX * NZ);
  for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) {
    const z = j * dz, x = X(i, z), wx = x + fbm(x * 2.1, z * 2.1, 3) * .17, wz = z + fbm(x * 2.1 + 9, z * 2.1 + 4, 3) * .17;
    let h = 0; for (const [px, pz, r, a, p] of PK) { const d = Math.hypot(wx - px, (wz - pz) * 1.05) / r; if (d < 1) { const v = a * Math.pow(1 - d, p); h = Math.max(h, v) + Math.min(h, v) * .12; } }
    const r = ridge(x * 1.7 + 4, z * 1.7 + 2, 6); h = h * (.70 + r * .46) + r * .09 * ss(.35, 1.4, z);
    // foothills by the water, lower in the middle so the peak stands clear
    const hill = (.075 + .13 * Math.abs(noise(x * 1.25 + 2.2, z * .9)) + .10 * ss(.5, 1.9, Math.abs(x + .25))) * (.7 + .6 * ridge(x * 2.4, z * 2.4 + 8, 4)); h = Math.max(h, 0) + hill * ss(.02, .5, z) * (1 - .55 * ss(.7, 1.5, z));
    H[j * NX + i] = h * ss(0, .16, z + fbm(x * 3, 2, 2) * .1) + .012 * ss(0, .035, z) - .010;
  }
  /* rain: drops run downhill, carry soil and carve gullies */
  let sd = 9173; const rnd = () => (sd = Math.imul(sd, 48271) % 2147483647, sd < 0 ? sd += 2147483647 : 0, sd / 2147483647), flow = new Float32Array(NX * NZ), K = NX / 2.2;
  for (let n = 0, N = light ? 34000 : 80000; n < N; n++) {
    let x = rnd() * (NX - 3) + 1, y = (.06 + .94 * rnd()) * (NZ - 3) + 1, vx = 0, vy = 0, sp = 1, water = 1, soil = 0;
    for (let s = 0; s < 46; s++) { const xi = x | 0, yi = y | 0, u = x - xi, v = y - yi, q = yi * NX + xi, a = H[q], b = H[q + 1], c = H[q + NX], d = H[q + NX + 1], h0 = a * (1 - u) * (1 - v) + b * u * (1 - v) + c * (1 - u) * v + d * u * v;
      const gx = ((b - a) * (1 - v) + (d - c) * v) * K, gy = ((c - a) * (1 - u) + (d - b) * u) * K; vx = vx * .12 - gx * .88; vy = vy * .12 - gy * .88; const l = Math.hypot(vx, vy); if (l < 1e-5) break; vx /= l; vy /= l;
      x += vx; y += vy; if (x < 1 || y < 1 || x > NX - 3 || y > NZ - 3) break; const Xi = x | 0, Y = y | 0, U = x - Xi, V = y - Y, Q = Y * NX + Xi, h1 = H[Q] * (1 - U) * (1 - V) + H[Q + 1] * U * (1 - V) + H[Q + NX] * (1 - U) * V + H[Q + NX + 1] * U * V, dh = h1 - h0;
      const cap = Math.max(-dh * K, .012) * sp * water * .017; flow[q] += water;
      if (soil > cap || dh > 0) { const e = dh > 0 ? Math.min(dh, soil) : (soil - cap) * .28; soil -= e; H[q] += e * (1 - u) * (1 - v); H[q + 1] += e * u * (1 - v); H[q + NX] += e * (1 - u) * v; H[q + NX + 1] += e * u * v; }
      else { const e = Math.min((cap - soil) * .32, -dh) * .5; soil += e; H[q] -= e * .34; H[q + 1] -= e * .17; H[q - 1] -= e * .13; H[q + NX] -= e * .17; H[q - NX] -= e * .13; H[q + NX + 1] -= e * .06; }
      sp = Math.min(3, Math.sqrt(Math.max(.05, sp * sp - dh * K * .5))); water *= .982; } }
  const at = (x, z) => { const i = Math.max(0, Math.min(NX - 2, (x / wide(z) + 1) / 2 * (NX - 1))), j = Math.max(0, Math.min(NZ - 2, z / dz)), a = i | 0, b = j | 0, u = i - a, v = j - b, q = b * NX + a; return (H[q] * (1 - u) + H[q + 1] * u) * (1 - v) + (H[q + NX] * (1 - u) + H[q + NX + 1] * u) * v; };

  /* trees and houses are flat shapes standing on the land, facing the camera */
  const TREES = light ? 6000 : 12000, tv = [], ti = [];
  const vert = (x, y, z, nx, ny, nz, snow, veg, lamp, ao) => { tv.push([x, y, z, nx, ny, nz, snow, veg, lamp, ao]); return tv.length - 1; };
  const quad = (a, b, c, d) => ti.push(a, b, c, a, c, d);
  // the village on the left shore
  const homes = []; for (let k = 0; k < 17; k++) { const x = -1.02 + rnd() * .62 + (k % 3) * .02, z = .055 + rnd() * .24; if (homes.some(h => Math.abs(h[0] - x) < .036 && Math.abs(h[1] - z) < .06)) continue; homes.push([x, z]); }
  for (const [x, z] of homes) { const w = .013 + rnd() * .006, h = .012 + rnd() * .007, y = at(x, z) - .002, s = rnd() < .5 ? 1 : -1, zz = z - .012, B = (px, py, m) => vert(x + px, y + py, zz, -.2 * s, .1, -.97, 0, .0, m, m ? 1 : .9);
    quad(B(-w, -.012), B(w, -.012), B(w, h), B(-w, h)); const r = [[-w * 1.28, h * .95], [w * 1.28, h * .95], [w * .55, h + .0095], [-w * .55, h + .0095]].map(([a, b]) => vert(x + a, y + b, zz - .001, -.5 * s, .75, -.4, .55, 0, 0, 1)); quad(...r);
    for (let c = 0; c < 2; c++) if (rnd() < .85) { const a = -w * .55 + c * w * .85, q = [[a, h * .3], [a + w * .42, h * .3], [a + w * .42, h * .74], [a, h * .74]].map(([p, o]) => vert(x + p, y + o, zz - .002, 0, .2, -.97, 0, 0, 1, 1)); quad(...q); } }
  let made = 0; for (let k = 0; k < TREES * 5 && made < TREES; k++) { const z = Math.pow(rnd(), 1.55) * 1.18 + .012, x = (rnd() * 2 - 1) * wide(z), h = at(x, z), sl = Math.hypot(at(x + .012, z) - at(x - .012, z), at(x, z + .012) - at(x, z - .012)) / .024;
    const wood = fbm(x * 2.6 + 5, z * 2.6, 3) + .52 - ss(.12, .30, h) * .75 - ss(.7, 1.6, sl) * .5 + (z < .07 ? .25 : 0); if (wood < rnd() * .5 || h < .0045) continue; if (homes.some(q => Math.abs(q[0] - x) < .028 && z < q[1] + .004 && z > q[1] - .07)) continue;
    made++; const s = (.026 + rnd() * .022) * (1 - ss(.10, .30, h) * .45), w = s * (.21 + rnd() * .07), y = h - .002, lean = (rnd() - .5) * .06 * s, c = [vert(x + lean, y + s, z, 0, .6, -.8, .3, 1, 0, 1)], T = 3; let pl = c[0], pr = c[0], pc = c[0]; const a0 = .72 + rnd() * .28;
    for (let t = 1; t <= T; t++) { const u = t / T, yy = y + s * (1 - u * .94), ww = w * (.32 + u * .68), l = vert(x - ww, yy - s * .035, z, -.82, .45, -.35, .25, 1, 0, a0), r = vert(x + ww, yy - s * .035, z, .82, .45, -.35, .25, 1, 0, a0), m = vert(x + lean * (1 - u), yy + s * .02, z - .001, 0, .5, -.86, .1, 1, 0, a0 * .8); ti.push(pc, l, m, pc, m, r); if (t < T) { pc = vert(x + lean * (1 - u), yy + s * .13, z - .0005 * t, 0, .5, -.86, .15, 1, 0, a0 * .72); } } }

  const NV = NX * NZ + tv.length, buf = new ArrayBuffer(NV * 20), F = new Float32Array(buf), I8 = new Int8Array(buf), U8 = new Uint8Array(buf);
  const put = (k, x, y, z, nx, ny, nz, a, b, c, d) => { const l = Math.hypot(nx, ny, nz) || 1; F[k * 5] = x; F[k * 5 + 1] = y; F[k * 5 + 2] = z; I8[k * 20 + 12] = nx / l * 127; I8[k * 20 + 13] = ny / l * 127; I8[k * 20 + 14] = nz / l * 127; U8[k * 20 + 16] = a * 255; U8[k * 20 + 17] = b * 255; U8[k * 20 + 18] = c * 255; U8[k * 20 + 19] = Math.max(0, Math.min(1, d)) * 255; };
  for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) { const q = j * NX + i, l = H[j * NX + Math.max(0, i - 1)], r = H[j * NX + Math.min(NX - 1, i + 1)], u = H[Math.max(0, j - 1) * NX + i], d = H[Math.min(NZ - 1, j + 1) * NX + i];
    const R = 6, l5 = H[j * NX + Math.max(0, i - R)], r5 = H[j * NX + Math.min(NX - 1, i + R)], u5 = H[Math.max(0, j - R) * NX + i], d5 = H[Math.min(NZ - 1, j + R) * NX + i], ao = 1 - Math.max(0, ((l5 + r5 + u5 + d5) / 4 - H[q]) * 26);
    const z = j * dz, cx = 2 * wide(z) / (NX - 1), gx = (r - l) / (2 * cx) * .5 + (r5 - l5) / (2 * R * cx) * .7, gz = (d - u) / (2 * dz) * .5 + (d5 - u5) / (2 * R * dz) * .7 - gx * (i / (NX - 1) * 2 - 1) * 1.1; put(q, X(i, z), H[q], z, -gx, 1, -gz, 1, 0, 0, Math.max(.35, ao) * .8); }
  tv.forEach((v, k) => put(NX * NZ + k, ...v));
  const cut = Math.round(.62 / dz), tri = (j0, j1) => { const o = new Uint32Array((j1 - j0) * (NX - 1) * 6); let p = 0; for (let j = j1 - 1; j >= j0; j--) for (let i = 0; i < NX - 1; i++) { const q = j * NX + i; o[p++] = q; o[p++] = q + NX; o[p++] = q + 1; o[p++] = q + 1; o[p++] = q + NX; o[p++] = q + NX + 1; } return o; };
  const nearT = [], farT = []; for (let k = 0; k < ti.length; k += 3) (tv[ti[k]][2] < .62 ? nearT : farT).push(ti[k] + NX * NZ, ti[k + 1] + NX * NZ, ti[k + 2] + NX * NZ);
  const join = (a, b) => { const o = new Uint32Array(a.length + b.length); o.set(a); o.set(b, a.length); return o; };
  const far = join(tri(cut - 1, NZ - 1), farT), near = join(tri(0, cut), nearT);

  /* a soft tile of noise for clouds, mist and ripples: four different patterns in one */
  const T = 256, tile = new Uint8Array(T * T * 4), per = (x, y, p) => { const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi, u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy), g = (a, b) => (hash(((xi + a) % p + p) % p + p * 17, ((yi + b) % p + p) % p + p * 31) & 1023) / 1023; return (g(0, 0) * (1 - u) + g(1, 0) * u) * (1 - v) + (g(0, 1) * (1 - u) + g(1, 1) * u) * v; };
  for (let y = 0; y < T; y++) for (let x = 0; x < T; x++) { const u = x / T, v = y / T, o = (y * T + x) * 4; const f = (p, n) => { let s = 0, a = .5, t = 0; for (let i = 0; i < n; i++) { s += a * per(u * p, v * p, p); t += a; a *= .5; p *= 2; } return s / t; };
    tile[o] = 255 * f(4, 6); tile[o + 1] = 255 * f(8, 5); tile[o + 2] = 255 * f(32, 3); tile[o + 3] = hash(x + 911, y + 77) & 255; }
  const SK = 560, line = new Float32Array(SK).fill(-1), tip = [0, -1]; for (let j = 0; j < NZ; j++) { const z = j * dz, d = z + D; for (let i = 0; i < NX; i++) { const k = Math.round((X(i, z) / d + 1.4) / 2.8 * SK), v = (H[j * NX + i] - EYE) / d; if (k >= 0 && k < SK && v > line[k]) line[k] = v; if (v > tip[1]) { tip[0] = X(i, z) / d; tip[1] = v; } } } for (let k = 1; k < SK; k++) if (line[k] === -1) line[k] = line[k - 1];
  return {buf, far, near, tile, line, tip};
}
if (typeof document === 'undefined') { self.onmessage = e => { const r = grow(e.data); self.postMessage(r, [r.buf, r.far.buffer, r.near.buffer, r.tile.buffer, r.line.buffer]); }; return; }

/* ---------- the light: one row per time of day, blended in between ---------- */
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);
// hour, sky from top to horizon, sun or moon, light on the land, shadow on the land, haze, lit cloud, cloud shade, stars, lamps, then colours for the camp: ground, grass tips, edge light, trees, tree light
const DAY = [
  [0,    '#07081f #0c0e30 #181b4d #2f2a69 #54407f', '#fff2d8', '#9fb4ff', '#141a49', '#30346c', '#4a4688', '#1b1c4b', 1, 1,     '#0f0b24 #3a2f78 #8fd8ff #0b0d28 #1f2a56'],
  [4.4,  '#0a0c2a #14173f #262a62 #4a3f7e #8a5f8e', '#fff2d8', '#a9b4f5', '#1d2355', '#5b4a84', '#6f5b95', '#282858', .75, .9, '#120e2b #43367f #a6c8ff #0f102e #2a315f'],
  [6,    '#24306a #434d90 #7c6ca6 #e094a2 #ffd9a8', '#fff0c8', '#ffc3a0', '#4b5490', '#d9a9b4', '#ffd2bd', '#8478ac', .08, .35,'#1d2348 #6d7fb0 #ffd3b0 #20284f #4f5c93'],
  [8.6,  '#124a88 #1c5c9a #3f83ba #97c6de #eaf2e6', '#fffbe8', '#fff1d6', '#4a72a0', '#b5d3e2', '#ffffff', '#a9c6da', 0, 0,   '#173c45 #4f9a7c #fff0c4 #15414a #2f7468'],
  [14.5, '#114583 #1b5a9a #3c7fb8 #90c2dd #eef0dc', '#fffbe8', '#fff0cf', '#46699c', '#b9d2de', '#fffdf5', '#a7c2d8', 0, 0,   '#183c46 #569c78 #ffeec0 #16404a #30736a'],
  [16.6, '#2b3f8a #5a559f #b06f9d #f59d84 #ffd68c', '#fff0b8', '#ffc987', '#5b4f92', '#efa88f', '#ffdca6', '#a06a9c', 0, .25, '#262350 #7d5f98 #ffd68a #29265a #5b4a86'],
  [17.7, '#2a1a5c #5b2a83 #b23f86 #f56a70 #ffc078', '#ffeeb4', '#ff9f6b', '#4d2f7f', '#e8747c', '#ffb07a', '#8a3a86', .12, .7,'#251a45 #7a3f86 #ffd08a #271a4c #5a3078'],
  [18.9, '#1a1250 #40227a #7f2f86 #cf4d7c #ff9468', '#ffd9a0', '#f0709a', '#35246c', '#a8487f', '#f0708a', '#5a2c78', .45, .95,'#1f1640 #6a3a88 #ffb08a #20164a #4e2c76'],
  [20.4, '#0e0c33 #201a58 #42287a #7d3a84 #c05a80', '#fff2d8', '#a9a4f0', '#201d55', '#5f3a7c', '#7d4a90', '#2c2560', .85, 1, '#140e2e #4b3384 #a6c4ff #130f32 #30295f'],
  [24,   '#07081f #0c0e30 #181b4d #2f2a69 #54407f', '#fff2d8', '#9fb4ff', '#141a49', '#30346c', '#4a4688', '#1b1c4b', 1, 1,     '#0f0b24 #3a2f78 #8fd8ff #0b0d28 #1f2a56'],
].map(r => ({h: r[0], c: [r[1].split(' '), r.slice(2, 8), r[10].split(' ')].flat().map(hex), n: [r[8], r[9]]}));
function light(h) { h = ((h % 24) + 24) % 24; let i = 1; while (DAY[i].h < h) i++; const a = DAY[i - 1], b = DAY[i]; let k = (h - a.h) / (b.h - a.h); k = k * k * (3 - 2 * k); const m = (p, q) => p + (q - p) * k; return {h, c: a.c.map((v, j) => v.map((x, n) => m(x, b.c[j][n]))), star: m(a.n[0], b.n[0]), lamp: m(a.n[1], b.n[1])}; }

/* ---------- drawing ---------- */
const VS = `#version 300 es
layout(location=0) in vec3 p; layout(location=1) in vec3 n; layout(location=2) in vec4 m; uniform vec4 V; out vec3 N; out vec4 M; out vec3 W;
void main(){ float d = p.z + ${D}; vec2 s = vec2(p.x, p.y - ${EYE}) / d; gl_Position = vec4((s * V.xy + V.zw) * d, (p.z / 3.4 * 2. - 1.) * d, d); N = n; M = m; W = p; }`;
/* what each spot of the land is: which way it faces, how far, snow, trees, lamps */
const FS = `#version 300 es
precision highp float; in vec3 N; in vec4 M; in vec3 W; uniform sampler2D T; layout(location=0) out vec4 a; layout(location=1) out vec4 b;
void main(){ vec3 n = normalize(N); float land = step(.99, M.x); vec4 t = texture(T, W.xz * 1.9), u = texture(T, vec2(W.x + W.z * .3, W.y * 1.7 + W.z) * 4.7);
  if (land > .5) { n = normalize(n + vec3(t.g - .5, 0., u.g - .5) * .7 + vec3(u.b - .5, 0., t.b - .5) * .45); }
  float line = .30 + (t.r - .5) * .22, snow = land > .5 ? smoothstep(-.05, .05, (W.y - line) * 1.7 + (n.y - .60) * .85 + (u.r - .5) * .35) * smoothstep(.13, .24, W.y + (t.g - .5) * .16) : M.x;
  float grass = land > .5 ? (1. - smoothstep(.16, .36, W.y + (t.g - .5) * .16)) * smoothstep(.40, .68, n.y) * .85 : M.y;
  a = vec4(n.xy * .5 + .5, M.w, 1.); b = vec4(W.z / 3.3, snow, grass, M.z); }`;
const QV = `#version 300 es
in vec2 p; void main(){ gl_Position = vec4(p, 0., 1.); }`;
const QF = `#version 300 es
precision highp float; uniform vec2 R; uniform vec4 O, S, G; uniform float t, mist, stars, lamps, px; uniform vec3 C[13]; uniform sampler2D T, A0, B0, A1, B1; out vec4 o;
// R size, O orb x y radius moon, S shore y, par x, wind, play; G text shade
float h1(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
vec3 sky(float y){ y = clamp(y, 0., 1.); return y < .30 ? mix(C[0], C[1], y / .30) : y < .56 ? mix(C[1], C[2], (y - .30) / .26) : y < .80 ? mix(C[2], C[3], (y - .56) / .24) : mix(C[3], C[4], (y - .80) / .20); }
float star(vec2 p, float s, float k){ vec2 c = floor(p / s), f = fract(p / s) - .5; float r = h1(c); if (r < k) return 0.; vec2 q = (vec2(h1(c + 3.1), h1(c + 7.7)) - .5) * .7; float z = h1(c + 1.7), d = length(f - q) * s; return smoothstep(1.1 + z * .9, 0., d) * (.35 + .65 * z) * (.72 + .28 * sin(t * (1. + z * 2.5) + z * 40.)); }
void main(){
  vec2 p = vec2(gl_FragCoord.x, R.y - gl_FragCoord.y) / px, sz = R / px; float shore = S.x, wy = p.y - shore, water = step(0., wy); vec2 q = p; float rip = 0.;
  if (water > .5) { float near = wy / max(1., sz.y - shore), lg = log(wy + 9.), w = texture(T, vec2(p.x / (300. + wy * 5.), lg * 1.15 - t * .010)).g - .5, v = texture(T, vec2(p.x / (130. + wy * 2.4) + t * .004, lg * 2.1 + t * .016)).g - .5; rip = w * .7 + v * .5; q.y = shore - wy * S.z - 2. - rip * 34. * smoothstep(0., 24., wy); q.x += rip * (5. + wy * .22); }
  vec2 uv = vec2(q.x / sz.x, 1. - q.y / sz.y); float sy = q.y / shore; vec3 col = sky(sy);
  // the sun or the moon, its glow, and what it does to the air
  vec2 d = q - O.xy; float r = length(d), day = 1. - O.w; float low = smoothstep(.35, 1., O.y / shore);
  col = mix(col, C[5], (exp(-r / (O.z * 3.4)) * .62 + exp(-r / (O.z * 10.)) * .22 * low) * mix(.55, 1., day));
  // stars and the Milky Way
  if (stars > .01 && water < .5) { float s = star(q, 21., .72) + star(q + 90., 47., .55) * 1.35 + star(q + 31., 9., .93) * .5; vec2 mw = vec2(q.x - sz.x * .60, q.y - shore * .30) / sz.y; float band = dot(mw, normalize(vec2(.62, .78))), al = dot(mw, normalize(vec2(-.78, .62))); float cl = texture(T, vec2(al, band) * .7).r, c2 = texture(T, vec2(al, band) * 2.1 + .3).g, m = exp(-band * band * 34.) * smoothstep(.25, .75, cl * .65 + c2 * .5);
    float dust = smoothstep(.42, .62, texture(T, vec2(al * .9, band * 1.7) + .6).g) * exp(-band * band * 160.); m *= 1. - dust * .75; col += (vec3(.34, .33, .62) + vec3(.35, .16, .22) * c2) * m * .55 * stars; s += star(q + 11., 6., .86) * m * 1.5; col += vec3(1., .96, .9) * s * stars * smoothstep(1., .55, sy) * smoothstep(O.z * 1.2, O.z * 5., r); }
  float tx = smoothstep(G.y, G.y * .45, p.x) * smoothstep(G.z, G.z * .55, p.y) * G.x; col = mix(col, C[0] * .9, tx * .50);
  float disc = smoothstep(O.z + .9, O.z - .9, r); vec3 face = mix(C[5], vec3(1.), .25 * day);
  if (O.w > .5) { vec2 m = d / O.z; float c = texture(T, m * .11 + vec2(.62, .18)).r; float c2 = texture(T, m * .21 + vec2(.12, .55)).r; face = mix(vec3(1., .97, .88), vec3(.80, .75, .74), smoothstep(.46, .56, c * .6 + c2 * .4) * .85); vec2 k1 = m - vec2(.30, .46), k2 = m - vec2(-.52, .16), k3 = m - vec2(.10, -.62); face = mix(face, vec3(1., .98, .92), smoothstep(.10, .05, length(k1)) * .8 + smoothstep(.075, .035, length(k2)) * .7 + smoothstep(.06, .03, length(k3)) * .7); face *= mix(1., .74, smoothstep(.55, 1.35, length(m - vec2(-.35, -.30)))); }
  col = mix(col, face, disc);
  // clouds: long streaks, lit from underneath when the sun is low
  float cy = sy; vec2 cu = vec2(q.x / sz.y * .34 + t * .0011, pow(cy, 1.6) * 1.55); float n = texture(T, cu).r * .62 + texture(T, cu * vec2(2.3, 3.1) + .2).g * .38, n2 = texture(T, cu + vec2((O.x - q.x) / sz.y * .012, .018)).r * .62 + texture(T, (cu + vec2(0., .010)) * vec2(2.3, 3.1) + .2).g * .38;
  float cover = smoothstep(.525, .70, n + (cy - .55) * .10) * smoothstep(.10, .34, cy) * (1. - smoothstep(.93, 1., cy)); cover *= (1. - tx * .72) * (1. - water * smoothstep(.62, .40, cy)); float litc = smoothstep(-.045, .075, n - n2 + .012); vec3 cc = mix(C[10], C[9], litc); cc = mix(cc, C[5], exp(-r / (O.z * 4.5)) * .55); col = mix(col, cc, cover * mix(.78, .52, O.w));
  // the land, far and near, moving a little with the pointer
  vec3 L = normalize(vec3(clamp((O.x - S.w) / sz.y * 4.6, -1.35, 1.35), .26 + (1. - O.y / shore) * .85, -.30)); vec3 key = C[6], amb = C[7], haze = C[8];
  // every lookup happens before the loop: some graphics drivers can't do it inside one
  vec2 z0 = uv + vec2(S.y * .35 / sz.x, 0.), z1 = uv + vec2(S.y / sz.x, 0.), mu = vec2(q.x / sz.y * .32 + t * .0035, q.y / sz.y * .9); vec4 a0 = texture(A0, z0), b0 = texture(B0, z0), a1 = texture(A1, z1), b1 = texture(B1, z1); float m0 = texture(T, mu).r, m1 = texture(T, mu + vec2(.37, 0.)).r;
  for (int k = 0; k < 2; k++) { vec4 a = k == 0 ? a0 : a1, b = k == 0 ? b0 : b1; float ms = k == 0 ? m0 : m1, w = 1. / max(a.a, .004); a.xyz *= w; b *= w;
    vec3 N = vec3(a.xy * 2. - 1., 0.); N.z = -sqrt(max(0., 1. - dot(N.xy, N.xy))); float l = dot(N, L), f = smoothstep(.10, .24, l) * .42 + smoothstep(.40, .54, l) * .34 + smoothstep(.70, .80, l) * .24; f *= smoothstep(.25, .75, a.z) * .6 + .4;
    float tree = step(.9, b.z); vec3 rock = mix(key, amb * 1.5, .55) * .78, wood = mix(C[12] * 1.45, key * C[12] * 1.7, .5) * mix(1.06, .92, tree); vec3 alb = mix(rock, wood, clamp(b.z * 1.35, 0., 1.)); alb = mix(alb, mix(key, vec3(1.), .22), b.y);
    vec3 sh = mix(mix(amb * vec3(.66, .62, .74), mix(C[11] * 1.35, amb * .62, .4) * mix(1., .80, tree), clamp(b.z * 1.35, 0., 1.)), mix(amb, C[2], .22) * 1.26, b.y) * mix(.70, 1.08, a.z); vec3 c = mix(sh, alb, f);
    float dist = b.x, high = clamp((shore - q.y) / (shore * .8), 0., 1.); float fog = 1. - exp(-dist * 1.75); fog *= mix(1., .40, high); float valley = k == 0 ? smoothstep(.40, .02, high + (ms - .5) * .34) * .62 : smoothstep(.13, -.03, high + (ms - .5) * .13) * .42;
    vec3 hz = mix(haze, C[4], .25 + .25 * smoothstep(.5, 0., abs(q.x - O.x) / sz.x)); c = mix(c, hz, clamp(max(fog * .80, valley), 0., 1.));
    c = mix(c, C[5], exp(-r / (O.z * 5.5)) * .34 * low * day); c = mix(c, vec3(1., .80, .45), b.w * lamps); c += vec3(1., .55, .2) * b.w * lamps * .35;
    float clear = smoothstep(mist * 1.35 - .3, mist * 1.35, 1. - high * .55 + (ms - .5) * .5 - .15); col = mix(col, c, a.a * mix(1., clear, step(.001, mist))); }
  if (water < .5) col = mix(col, C[0] * .9, tx * .46 * (1. - smoothstep(G.z * .80, G.z, p.y)));
  if (water > .5) { float fres = smoothstep(150., 0., wy); vec3 deep = mix(C[7], C[1], .5) * .62; col = mix(deep, col * .93, mix(.60, .94, fres)); float lg = log(wy + 9.), gl = exp(-pow((p.x - O.x + rip * 30.) / (O.z * (.55 + wy * .013)), 2.)); float sp = smoothstep(.47, .60, texture(T, vec2(p.x / (190. + wy * 2.6) - t * .006, lg * 1.75 + t * .022)).g); col = mix(col, C[5], gl * sp * .92 * smoothstep(0., 4., wy) * mix(.75, 1., day) * smoothstep(shore + O.z, shore - O.z, O.y)); float ln = smoothstep(.60, .72, texture(T, vec2(p.x / (520. + wy * 6.) + t * .002, lg * 1.3 - t * .010)).g); col = mix(col, mix(C[4], C[3], .4), ln * .20 * smoothstep(2., 14., wy)); col = mix(col, C[4], exp(-wy * .25) * .16); }
  col += (h1(gl_FragCoord.xy + fract(t) * 61.) - .5) / 160.; o = vec4(col, 1.); }`;

function make(cv, small) {
  const gl = cv.getContext('webgl2', {alpha: false, antialias: false, powerPreference: 'low-power', depth: false, stencil: false, preserveDrawingBuffer: false}); if (!gl) return null;
  const prog = (v, f) => { const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); gl.attachShader(p, h); } gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p) || gl.getAttachedShaders(p).map(s => gl.getShaderInfoLog(s)).join('\n')); const u = {}; for (let i = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS) - 1; i >= 0; i--) { const n = gl.getActiveUniform(p, i).name.replace('[0]', ''); u[n] = gl.getUniformLocation(p, n); } return {p, u}; };
  let land = null, G = [], tile = null, bw = 0, bh = 0, view = null, dead = false; const P1 = prog(VS, FS), P2 = prog(QV, QF);
  const qb = gl.createBuffer(), qa = gl.createVertexArray(); gl.bindVertexArray(qa); gl.bindBuffer(gl.ARRAY_BUFFER, qb); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); const lp = gl.getAttribLocation(P2.p, 'p'); gl.enableVertexAttribArray(lp); gl.vertexAttribPointer(lp, 2, gl.FLOAT, false, 0, 0);
  const tex = (w, h, data, rep) => { const x = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, x); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, data); const c = rep ? gl.REPEAT : gl.CLAMP_TO_EDGE; gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, c); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, c); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, rep ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR); if (rep) gl.generateMipmap(gl.TEXTURE_2D); return x; };
  cv.addEventListener('webglcontextlost', e => { e.preventDefault(); dead = true; api.onlost && api.onlost(); });
  function load(r) { gl.bindVertexArray(null); const vb = gl.createBuffer(), mk = idx => { const a = gl.createVertexArray(); gl.bindVertexArray(a); gl.bindBuffer(gl.ARRAY_BUFFER, vb); for (const [i, n, t, nm, off] of [[0, 3, gl.FLOAT, false, 0], [1, 3, gl.BYTE, true, 12], [2, 4, gl.UNSIGNED_BYTE, true, 16]]) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, t, nm, 20, off); } const ib = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, idx, gl.STATIC_DRAW); gl.bindVertexArray(null); return {a, n: idx.length}; };
    gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, r.buf, gl.STATIC_DRAW); land = [mk(r.far), mk(r.near)]; tile = tex(256, 256, r.tile, true); bake(); }
  /* draw the land once at this size, smooth its edges, and keep it as four pictures */
  function bake() { if (!land || !view || dead) return; const w = cv.width, h = cv.height, smp = Math.min(4, gl.getParameter(gl.MAX_SAMPLES)); for (const g of G) { gl.deleteTexture(g.a); gl.deleteTexture(g.b); } G = [];
    const fb = gl.createFramebuffer(), rb = [0, 1, 2].map(() => gl.createRenderbuffer()); gl.bindFramebuffer(gl.FRAMEBUFFER, fb); rb.forEach((r, i) => { gl.bindRenderbuffer(gl.RENDERBUFFER, r); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, smp, i < 2 ? gl.RGBA8 : gl.DEPTH_COMPONENT24, w, h); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, i < 2 ? gl.COLOR_ATTACHMENT0 + i : gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, r); });
    const k = cv.width / view.w, sx = 2 * view.f / view.w, sy = 2 * view.f / view.h, ox = 2 * view.cx / view.w - 1, eye = view.shore - view.f * EYE / D, oy = 1 - 2 * eye / view.h;
    for (const l of land) { gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.drawBuffers([gl.COLOR_ATTACHMENT0, gl.COLOR_ATTACHMENT1]); gl.viewport(0, 0, w, h); gl.clearColor(0, 0, 0, 0); gl.enable(gl.DEPTH_TEST); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.useProgram(P1.p); gl.uniform4f(P1.u.V, sx, sy, ox, oy); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tile); gl.uniform1i(P1.u.T, 0); gl.bindVertexArray(l.a); gl.drawElements(gl.TRIANGLES, l.n, gl.UNSIGNED_INT, 0); gl.bindVertexArray(null); gl.disable(gl.DEPTH_TEST);
      const out = [tex(w, h, null), tex(w, h, null)]; out.forEach((x, i) => { const f2 = gl.createFramebuffer(); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, f2); gl.framebufferTexture2D(gl.DRAW_FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, x, 0); gl.bindFramebuffer(gl.READ_FRAMEBUFFER, fb); gl.readBuffer(gl.COLOR_ATTACHMENT0 + i); gl.blitFramebuffer(0, 0, w, h, 0, 0, w, h, gl.COLOR_BUFFER_BIT, gl.NEAREST); gl.deleteFramebuffer(f2); }); G.push({a: out[0], b: out[1]}); }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.deleteFramebuffer(fb); rb.forEach(r => gl.deleteRenderbuffer(r)); }
  const dbg = gl.getExtension('WEBGL_debug_renderer_info'), chip = dbg ? String(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL)) : '';
  const api = {
    soft: /swiftshader|llvmpipe|softpipe|basic render|software/i.test(chip),   // no graphics card: paint once, don't animate
    ready: false, line: null, tip: null, onlost: null, onready: null,
    /* view: size in page pixels, shore line, f = scale of the land, cx = where the middle of the land sits */
    size(v, ratio) { const w = Math.max(2, Math.round(v.w * ratio)), h = Math.max(2, Math.round(v.h * ratio)), same = view && w === cv.width && h === cv.height && ['w', 'h', 'shore', 'f', 'cx', 'px'].every(k => Math.abs(view[k] - v[k]) < .5); view = v; if (same) return; cv.width = w; cv.height = h; bake(); },
    // a point on the land's picture, to page pixels; and the skyline above a page x
    top: x => { const l = api.line; if (!l) return 0; const k = Math.max(0, Math.min(l.length - 1, Math.round(((x - view.cx) / view.f + 1.4) / 2.8 * l.length))); return view.shore - view.f * EYE / D - l[k] * view.f; },
    spot: (x, y) => [view.cx + x * view.f, view.shore - view.f * EYE / D - y * view.f],
    draw(s) { if (!G.length || dead) return false; gl.viewport(0, 0, cv.width, cv.height); gl.useProgram(P2.p); const u = P2.u; [tile, G[0].a, G[0].b, G[1].a, G[1].b].forEach((x, i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, x); }); ['T', 'A0', 'B0', 'A1', 'B1'].forEach((n, i) => gl.uniform1i(u[n], i));
      gl.uniform2f(u.R, cv.width, cv.height); gl.uniform1f(u.px, cv.width / view.w); gl.uniform4f(u.O, s.ox, s.oy, s.or, s.moon); gl.uniform4f(u.S, view.shore, s.par, view.squash, view.px); gl.uniform4f(u.G, s.shade, view.tx, view.ty, 0); gl.uniform1f(u.t, s.t); gl.uniform1f(u.mist, s.mist); gl.uniform1f(u.stars, s.l.star); gl.uniform1f(u.lamps, s.l.lamp); gl.uniform3fv(u.C, [...s.l.c.slice(0, 11), s.l.c[14], s.l.c[15]].flat()); gl.bindVertexArray(qa); gl.drawArrays(gl.TRIANGLES, 0, 3); return true; }
  };
  const got = r => { load(r); api.line = r.line; api.tip = r.tip; api.ready = true; if (api.onready) api.onready(); };
  try { const wk = new Worker(make.src); wk.onmessage = e => { got(e.data); wk.terminate(); }; wk.onerror = () => { wk.terminate(); setTimeout(() => got(grow(true)), 60); }; wk.postMessage(small); } catch (e) { setTimeout(() => got(grow(true)), 60); }
  return api;
}
make.src = document.currentScript.src;
window.VALLEY = {make, light};
})();
