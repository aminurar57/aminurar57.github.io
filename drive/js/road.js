/* © 2026 Aminur (github.com/aminurar57). All rights reserved. See LICENSE. */
/* road.js: a road with no end, from one number. The same seed always gives the same road.
   The road is a list of points four metres apart. Its heading comes from smooth noise and never turns back on itself,
   so it can run for ever without crossing its own path.
   s = metres along the road, d = metres to the right of the centre line. Forward is +z, so right is -x. */
window.ROAD = (() => {
'use strict';
const DS = 4, P = new Uint8Array(512), G1 = new Float32Array(256); let X = [], Y = [], Z = [], H = [], K = [], B = [], cfg = {seed: 1, curves: 1, hills: 1, side: -1, lanes: 2, world: null}, stalls = [];
const clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t, smooth = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
function rng(seed) { let a = seed >>> 0; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const f5 = t => t * t * t * (t * (t * 6 - 15) + 10);
function n1(x, c = 0) { const i = Math.floor(x), f = x - i, a = G1[P[(i & 255) + c & 255]], b = G1[P[(i + 1 & 255) + c & 255]]; return lerp(a * f, b * (f - 1), f5(f)) * 2; }
const GX = [1, -1, 1, -1, 1.4, -1.4, 0, 0], GY = [1, 1, -1, -1, 0, 0, 1.4, -1.4];
function n2(x, y) { const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, a = i & 255, b = j & 255, g = (p, q, dx, dy) => { const h = P[P[a + p & 255] + (b + q) & 255] & 7; return GX[h] * dx + GY[h] * dy; }; const s = f5(u), t = f5(v); return lerp(lerp(g(0, 0, u, v), g(1, 0, u - 1, v), s), lerp(g(0, 1, u, v - 1), g(1, 1, u - 1, v - 1), s), t); }
function fbm(x, y, o = 4) { let a = .5, s = 0; for (let i = 0; i < o; i++) { s += a * n2(x, y); x = x * 2.03 + 17.1; y = y * 2.03 - 9.7; a *= .5; } return s; }
function ridge(x, y, o = 4) { let a = .5, s = 0; for (let i = 0; i < o; i++) { s += a * (1 - Math.abs(n2(x, y)) * 1.8); x = x * 2.1 + 5.3; y = y * 2.1 + 11.9; a *= .48; } return s; }
function setup(o) {
  Object.assign(cfg, o); const r = rng(cfg.seed * 7919 + 13 + (cfg.world ? cfg.world.id.length * 101 + cfg.world.id.charCodeAt(1) * 17 : 0)), a = Array.from({length: 256}, (_, i) => i); for (let i = 255; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } for (let i = 0; i < 512; i++) P[i] = a[i & 255]; for (let i = 0; i < 256; i++) G1[i] = r() * 2 - 1;
  X = [0]; Y = []; Z = [0]; H = []; K = []; B = []; stalls = []; ensure(700);
}
const headAt = s => cfg.curves * (n1(s / 560, 3) * 1.05 + n1(s / 215, 40) * .42 + n1(s / 95, 90) * .07);
const yAt = s => Math.max(13, 32 + cfg.hills * (n1(s / 760, 120) * 25 + n1(s / 270, 160) * 6));
function ensure(n) { for (let i = H.length; i <= n; i++) { const s = i * DS; H[i] = clamp(headAt(s), -1.15, 1.15); Y[i] = yAt(s); const m = clamp(headAt(s + DS / 2), -1.15, 1.15); X[i + 1] = X[i] + Math.sin(m) * DS; Z[i + 1] = Z[i] + Math.cos(m) * DS; const k = (clamp(headAt(s + DS), -1.15, 1.15) - clamp(headAt(s - DS), -1.15, 1.15)) / (2 * DS); K[i] = k; B[i] = clamp(k * 7, -.06, .06); } }
/* where am I on the road? walks to the nearest point from a guess */
const pr = {s: 0, d: 0, y: 0, b: 0};
function near(x, z, guess, steps = 4) { let f = Math.max(0, guess / DS); for (let q = 0; q < steps; q++) { const i = Math.max(0, Math.round(f)); if (i + 2 > H.length) ensure(i + 64); const t = (x - X[i]) * Math.sin(H[i]) + (z - Z[i]) * Math.cos(H[i]); f = Math.max(0, i + clamp(t / DS, -12, 12)); if (Math.abs(t) < DS * .5) break; } const i = Math.floor(f), t = f - i; if (i + 2 > H.length) ensure(i + 64); const rx = lerp(X[i], X[i + 1], t), rz = lerp(Z[i], Z[i + 1], t), h = lerp(H[i], H[i + 1], t); pr.s = f * DS; pr.d = -(x - rx) * Math.cos(h) + (z - rz) * Math.sin(h); pr.y = lerp(Y[i], Y[i + 1], t); pr.b = lerp(B[i], B[i + 1], t); return pr; }
function at(s, d = 0, o = {}) { const f = Math.max(0, s / DS), i = Math.floor(f), t = f - i; if (i + 2 > H.length) ensure(i + 64); const h = lerp(H[i], H[i + 1], t), b = lerp(B[i], B[i + 1], t); o.h = h; o.k = lerp(K[i], K[i + 1], t); o.b = b; o.x = lerp(X[i], X[i + 1], t) - Math.cos(h) * d; o.z = lerp(Z[i], Z[i + 1], t) + Math.sin(h) * d; o.y = lerp(Y[i], Y[i + 1], t) + b * d; o.g = (Y[i + 1] - Y[i]) / DS; return o; }
/* tea stalls, one every two or three kilometres, on our side */
function stall(k) { while (stalls.length <= k) { const i = stalls.length, r = rng(cfg.seed * 31 + i * 977); stalls.push(1500 + i * 2700 + r() * 800); } return stalls[k]; }
function nextStall(s) { let k = Math.max(0, Math.floor((s - 2300) / 2700)); while (stall(k) < s) k++; return {k, s: stall(k)}; }
function stallNear(s, r) { const k = Math.max(0, Math.round((s - 1900) / 2700)); for (const i of [k - 1, k, k + 1]) if (i >= 0 && Math.abs(stall(i) - s) < r) return stall(i); return 0; }
const LW = 3.6, half = () => cfg.lanes * LW + 1, laneD = i => cfg.side * LW * (cfg.lanes - i - .5);   // lane 0 is the slow one
/* the height of the ground anywhere */
function ground(x, z, guess, off) {
  const p = near(x, z, guess), hw = half(), ad = Math.abs(p.d), s = p.s, ry = p.y + p.b * clamp(p.d, -hw, hw); let pad = 0; if (p.d * cfg.side > 0 && ad < hw + 40) { const t = stallNear(s, 46); if (t) pad = 1 - smooth(20, 44, Math.abs(s - t)); }
  const edge = hw + 1.2 + pad * 13, t = smooth(edge, edge + 16 + 10 * pad, ad); if (t <= 0) return ad < hw + .3 ? ry - .28 : ry - .28 + pad * .22;
  const ax = off === undefined ? ad : Math.abs(off), far = cfg.world.far(x, z, lerp(p.y, 32, smooth(70, 300, ax)), ax, p.d * cfg.side > 0 ? 1 : -1, s); return lerp(ry - .28, far, t);
}
return {DS, setup, ensure, near, at, ground, half, laneD, LW, nextStall, stall, stallNear, n1, n2, fbm, ridge, rng, clamp, lerp, smooth, cfg, get X() { return X; }, get Y() { return Y; }, get Z() { return Z; }, get H() { return H; }, get B() { return B; }, get K() { return K; }};
})();
