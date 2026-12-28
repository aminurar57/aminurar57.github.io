/* © 2026 Aminur (github.com/aminurar57). All rights reserved. See LICENSE. */
/* road.js: a road with no end, from one number. The same seed always gives the same road.
   The road is a list of points four metres apart. Its heading comes from smooth noise and never turns back on itself,
   so it can run for ever without crossing its own path.
   s = metres along the road, d = metres to the right of the centre line. Forward is +z, so right is -x. */
window.ROAD = (() => {
'use strict';
const DS = 4, P = new Uint8Array(512), G1 = new Float32Array(256); let X = [], Y = [], Z = [], H = [], K = [], B = [], cfg = {seed: 1, curves: 1, hills: 1, side: -1, lanes: 2, world: null}, stalls = [], spans = [], fords = [];
const clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t, smooth = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
function rng(seed) { let a = seed >>> 0; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const f5 = t => t * t * t * (t * (t * 6 - 15) + 10);
function n1(x, c = 0) { const i = Math.floor(x), f = x - i, a = G1[P[(i & 255) + c & 255]], b = G1[P[(i + 1 & 255) + c & 255]]; return lerp(a * f, b * (f - 1), f5(f)) * 2; }
const GX = [1, -1, 1, -1, 1.4, -1.4, 0, 0], GY = [1, 1, -1, -1, 0, 0, 1.4, -1.4];
function n2(x, y) { const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, a = i & 255, b = j & 255, g = (p, q, dx, dy) => { const h = P[P[a + p & 255] + (b + q) & 255] & 7; return GX[h] * dx + GY[h] * dy; }; const s = f5(u), t = f5(v); return lerp(lerp(g(0, 0, u, v), g(1, 0, u - 1, v), s), lerp(g(0, 1, u, v - 1), g(1, 1, u - 1, v - 1), s), t); }
function fbm(x, y, o = 4) { let a = .5, s = 0; for (let i = 0; i < o; i++) { s += a * n2(x, y); x = x * 2.03 + 17.1; y = y * 2.03 - 9.7; a *= .5; } return s; }
function ridge(x, y, o = 4, k = 9) { let a = .5, s = 0; for (let i = 0; i < o; i++) { const w = k - i; s += a * (w >= 1 ? 1 - Math.abs(n2(x, y)) * 1.8 : w > 0 ? lerp(.55, 1 - Math.abs(n2(x, y)) * 1.8, w) : .55); x = x * 2.1 + 5.3; y = y * 2.1 + 11.9; a *= .48; } return s; }
function setup(o) {
  Object.assign(cfg, o); const r = rng(cfg.seed * 7919 + 13 + (cfg.world ? cfg.world.id.length * 101 + cfg.world.id.charCodeAt(1) * 17 : 0)), a = Array.from({length: 256}, (_, i) => i); for (let i = 255; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } for (let i = 0; i < 512; i++) P[i] = a[i & 255]; for (let i = 0; i < 256; i++) G1[i] = r() * 2 - 1;
  X = [0]; Y = []; Z = [0]; H = []; K = []; B = []; stalls = []; spans = []; fords = []; ensure(700);
}
/* every place bends its road in its own way: c is how much it turns, mid and tight add the quicker bends, h the hills, climb the long hauls up and down */
const shape = () => cfg.world && cfg.world.road || {}, headAt = s => { const w = shape(), a = cfg.curves * (w.c === undefined ? 1 : w.c); return a * (n1(s / 560, 3) * 1.05 + n1(s / 215, 40) * .42 * (w.mid || 1) + n1(s / 95, 90) * .07 * (w.tight || 1)); };
const yAt = s => { const w = shape(); return Math.max(w.low || 13, (w.y || 32) + cfg.hills * ((w.h === undefined ? 1 : w.h) * (n1(s / 760, 120) * 25 + n1(s / 270, 160) * 6) + (w.climb || 0) * n1(s / 2300, 60))); };
function ensure(n) { for (let i = H.length; i <= n; i++) { const s = i * DS; H[i] = clamp(headAt(s), -1.15, 1.15); Y[i] = yAt(s); const m = clamp(headAt(s + DS / 2), -1.15, 1.15); X[i + 1] = X[i] + Math.sin(m) * DS; Z[i + 1] = Z[i] + Math.cos(m) * DS; const k = (clamp(headAt(s + DS), -1.15, 1.15) - clamp(headAt(s - DS), -1.15, 1.15)) / (2 * DS); K[i] = k; B[i] = clamp(k * 7, -.06, .06); } }
/* where am I on the road? walks to the nearest point from a guess */
const pr = {s: 0, d: 0, y: 0, b: 0};
function near(x, z, guess, steps = 4) { let f = Math.max(0, guess / DS); for (let q = 0; q < steps; q++) { const i = Math.max(0, Math.round(f)); if (i + 2 > H.length) ensure(i + 64); const t = (x - X[i]) * Math.sin(H[i]) + (z - Z[i]) * Math.cos(H[i]); f = Math.max(0, i + clamp(t / DS, -12, 12)); if (Math.abs(t) < DS * .5) break; } const i = Math.floor(f), t = f - i; if (i + 2 > H.length) ensure(i + 64); const rx = lerp(X[i], X[i + 1], t), rz = lerp(Z[i], Z[i + 1], t), h = lerp(H[i], H[i + 1], t); pr.s = f * DS; pr.d = -(x - rx) * Math.cos(h) + (z - rz) * Math.sin(h); pr.y = lerp(Y[i], Y[i + 1], t); pr.b = lerp(B[i], B[i + 1], t); return pr; }
function at(s, d = 0, o = {}) { const f = Math.max(0, s / DS), i = Math.floor(f), t = f - i; if (i + 2 > H.length) ensure(i + 64); const h = lerp(H[i], H[i + 1], t), b = lerp(B[i], B[i + 1], t); o.h = h; o.k = lerp(K[i], K[i + 1], t); o.b = b; o.x = lerp(X[i], X[i + 1], t) - Math.cos(h) * d; o.z = lerp(Z[i], Z[i + 1], t) + Math.sin(h) * d; o.y = lerp(Y[i], Y[i + 1], t) + b * d; o.g = (Y[i + 1] - Y[i]) / DS; return o; }
/* tea stalls, one every two or three kilometres, on our side */
function stall(k) { while (stalls.length <= k) { const i = stalls.length, r = rng(cfg.seed * 31 + i * 977); stalls.push(1500 + i * 2700 + r() * 800); } return stalls[k]; }
function nextStall(s) { let k = Math.max(0, Math.floor((s - 2300) / 2700)); while (stall(k) < s) k++; return {k, s: stall(k)}; }
function stallNear(s, r) { const k = Math.max(0, Math.round((s - 1900) / 2700)); for (const i of [k - 1, k, k + 1]) if (i >= 0 && Math.abs(stall(i) - s) < r) return stall(i); return 0; }
/* ---------- bridges, tunnels and roofs over the road ----------
   Between the tea stalls there is room for two of them. Each finds the straightest bit of its own stretch, and what it is depends on the place. */
const slot = j => j ? [((j - 1) % 2 ? 3290 : 2490) + 2700 * (j - 1 >> 1), (j - 1) % 2 ? 610 : 500] : [900, 400];
function spanOf(j) { while (spans.length <= j) { const i = spans.length, w = cfg.world && cfg.world.spans, [a0, room] = slot(i), r = rng(cfg.seed * 53 + i * 1999 + 7); let q = null; if (w && w.length && r() < (cfg.world.spanP || .8)) { let t = r() * w.reduce((s, e) => s + e[1], 0), e = w[0]; for (const x of w) { e = x; if ((t -= x[1]) < 0) break; } const len = Math.round(Math.min(room - 40, lerp(e[2], e[3], r())) / 8) * 8; let best = 9; ensure((a0 + room) / DS + 30 | 0); for (let a = Math.ceil((a0 + 10) / 8) * 8; a + len < a0 + room; a += 16) { let m = 0; for (let s = a - 24; s <= a + len + 24; s += 16) m = Math.max(m, Math.abs(H[s / DS | 0]) + Math.abs(K[s / DS | 0]) * 60); if (m < best) { best = m; q = {k: e[0], a, b: a + len, j: i}; } } if (best > .95) q = null; } spans.push(q); } return spans[j]; }
function span(s, pad = 0) { if (s < 890) return null; const i = Math.floor((s - 2470) / 2700); for (const j of s < 1400 ? [0] : [i * 2 + 1, i * 2 + 2]) if (j >= 0) { const q = spanOf(j); if (q && s > q.a - pad && s < q.b + pad) return q; } return null; }
const DECK = {beam: 1, truss: 1, cable: 1, covered: 1}, ROOF = {tunnel: 6.6, gallery: 5.5, overhang: 6, covered: 5.6};
/* is the road standing on legs here? In some places it always is */
function deck(s) { const q = span(s); return q && DECK[q.k] ? q : cfg.world && cfg.world.deck && !stallNear(s, 74) ? cfg.world.deck : null; }
function roof(s) { const q = span(s); return q && ROOF[q.k] || 0; }
/* water running down the hill and over the road, or beside it */
function ford(s, r = 9) { const w = cfg.world; if (!w || !w.fords) return 0; const i = Math.floor((s - 700) / 1350); for (const j of [i - 1, i, i + 1]) { if (j < 0) continue; const f = Math.round((j ? j % 2 ? 2385 + 2700 * (j >> 1) : 3140 + 2700 * ((j >> 1) - 1) : 790) / 4) * 4; if (Math.abs(f - s) < r && !span(f, 30)) return f; } return 0; }
/* what the tyres stand on. g: grip, r: how rough, w: water over the road, gr: loose gravel */
const SF = {g: 1, r: 0, w: 0, gr: 0, snow: 0};
function gravel(s) { const w = cfg.world; return w && w.rough ? smooth(.3 - w.rough * .4, .46 - w.rough * .4, n1(s / 150, 210)) * (roof(s) ? 0 : 1) : 0; }
function sfc(s) { const w = cfg.world || {}, f = w.sfc || {}, gr = gravel(s), fd = w.fords === 'road' ? ford(s, 8) : 0; SF.w = fd ? 1 - smooth(3.5, 8, Math.abs(s - fd)) : 0; SF.gr = gr; SF.snow = f.snow || 0; const c = roof(s) && !(DECK[(span(s) || {}).k]) ? 1 : 0; SF.g = lerp(f.g || 1, 1, c) * (1 - .26 * gr) * (1 - .3 * SF.w); SF.r = (f.r || 0) + gr; return SF; }
/* how the road bows up or down here. Over a crest the car goes light, in a dip it is pressed down */
function bow(s) { const i = Math.max(3, Math.round(s / DS)); if (i + 5 > H.length) ensure(i + 64); return (Y[i + 3] - 2 * Y[i] + Y[i - 3]) / (9 * DS * DS); }
const LW = 3.6, half = () => cfg.lanes * LW + 1, laneD = i => cfg.side * LW * (cfg.lanes - i - .5);   // lane 0 is the slow one
/* the height of the ground anywhere */
/* bare leaves the road out: it is the land as it was before anyone built on it, which is what you see under a bridge or on top of a tunnel */
function ground(x, z, guess, off, bare) {
  const p = near(x, z, guess), w = cfg.world, hw = half(), ad = Math.abs(p.d), s = p.s, ry = p.y + p.b * clamp(p.d, -hw, hw), py = p.y, sd = p.d * cfg.side > 0 ? 1 : -1, q = span(s), ax = off === undefined ? ad : Math.abs(off); let pad = 0; if (sd > 0 && ad < hw + 40) { const t = stallNear(s, 46); if (t) pad = 1 - smooth(20, 44, Math.abs(s - t)); }
  const mean = w.mean === undefined ? 32 : w.mean, far = () => w.far(x, z, lerp(py, mean, smooth(70, 300, ax)), ax, sd, s);
  if (q && !DECK[q.k] && q.k === 'tunnel') { if (!bare && ad < hw + 1.1) return ry - .28; const e = Math.min(s - q.a, q.b - s), hill = ry + 10 + smooth(0, 60, e) * 26 + n2(x / 23, z / 23) * 3 - Math.max(0, ad - hw - 5) * lerp(.7, .32, smooth(0, 50, e)); return Math.max(hill, lerp(ry - .28, far(), smooth(hw + 1.2, hw + 17, ad))); }
  const dk = deck(s), wide = w.edge || 16; if (dk && !bare && ad < hw + .5) return ry - .28;
  const edge = hw + 1.2 + pad * 13, t = smooth(edge, edge + wide + (26 - wide) * pad, ad); let g; if (t <= 0) g = ad < hw + .3 ? ry - .28 : ry - .28 + pad * .22; else g = lerp(ry - .28, far(), t);
  if (dk) { if (dk.a === undefined) { const st = stallNear(s, 110), k = st ? smooth(74, 100, Math.abs(s - st)) : 1; return lerp(g, Math.min(g, far()), k); } const e = Math.min(s - dk.a, dk.b - s), k = smooth(0, 30 + ax * .22, e), bed = (w.water > -50 ? w.water - 3 : py - 17) + n2(x / 40, z / 40) * 2 + Math.max(0, ax - 160) * .16; return lerp(g, Math.min(g, bed), k); }
  if (w.wall && ad > hw + 1.4 && !pad) { const h = w.wall(s, p.d > 0 ? 1 : -1); if (h > .3) g = Math.max(g, ry + h * smooth(hw + 1.5, hw + 2.55, ad) - Math.max(0, ad - hw - 9) * .25); }
  return g;
}
/* is there something solid along this edge, other than a guard rail? */
function walled(s, sd) { const w = cfg.world; if (sd === cfg.side && stallNear(s, 48)) return false; const q = span(s); if (q) return true; return !!(deck(s) || w.wall && w.wall(s, sd) > .7); }
return {span, deck, roof, ford, sfc, gravel, bow, walled, DS, setup, ensure, near, at, ground, half, laneD, LW, nextStall, stall, stallNear, n1, n2, fbm, ridge, rng, clamp, lerp, smooth, cfg, get X() { return X; }, get Y() { return Y; }, get Z() { return Z; }, get H() { return H; }, get B() { return B; }, get K() { return K; }};
})();
