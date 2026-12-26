/* © 2026 Aminur (github.com/aminurar57). All rights reserved. See LICENSE. */
/* bloom.js: the plant in the Bougainvillea scene, built and moved in three dimensions. garden.js paints the sky and the water around it.
   Everything is in metres and stands in one place: the lens is about a foot above the water, the branch hangs a metre away, another leans over the water at five metres, the boat is at fifty.
   1. Growing: each flower is three papery bracts round three slim tubes. Canes, twigs and leaves are grown from a number, so the same number always gives the same plant. Stones, lotus, grass and the boat are made here too.
   2. Moving: canes bend at every joint, twigs swing from the canes and flowers from the twigs. Wind comes in gusts, and the one that swings the branch then runs out across the water. A petal that lets go is a thin plate in the air: it flutters, tips over, lands and floats.
   3. Drawing: shadows, the reflection, the plant itself with four samples a pixel, and then the lens, which blurs things by their real distance from where it's focused. */
window.BLOOM = (() => {
'use strict';
const PI = Math.PI, TAU = PI * 2, clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, mix = (a, b, t) => a + (b - a) * t, ease = t => t * t * (3 - 2 * t);
const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], sub = (a, b) => add(a, b, -1), dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], len = a => Math.hypot(a[0], a[1], a[2]), mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k], norm = a => mul(a, 1 / (len(a) || 1));
/* chance that repeats: the same number always grows the same plant */
let seed = 1; const rand = () => { seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }, R = (a, b) => a + rand() * (b - a), any = (a, b) => a + Math.random() * (b - a);
const HP = new Uint8Array(512); { seed = 77; const p = [...Array(256).keys()]; for (let i = 255; i > 0; i--) { const j = rand() * (i + 1) | 0; [p[i], p[j]] = [p[j], p[i]]; } for (let i = 0; i < 512; i++) HP[i] = p[i & 255]; }
function noise(x, y, z) {
  const X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z), a = x - X, b = y - Y, c = z - Z, u = a * a * a * (a * (a * 6 - 15) + 10), v = b * b * b * (b * (b * 6 - 15) + 10), w = c * c * c * (c * (c * 6 - 15) + 10);
  const g = (i, j, k) => { const h = HP[HP[HP[X + i & 255] + (Y + j & 255)] + (Z + k & 255)] & 15, p = a - i, q = b - j, r = c - k, m = h < 8 ? p : q, n = h < 4 ? q : h === 12 || h === 14 ? p : r; return (h & 1 ? -m : m) + (h & 2 ? -n : n); };
  return mix(mix(mix(g(0, 0, 0), g(1, 0, 0), u), mix(g(0, 1, 0), g(1, 1, 0), u), v), mix(mix(g(0, 0, 1), g(1, 0, 1), u), mix(g(0, 1, 1), g(1, 1, 1), u), v), w);
}

/* ---------- 1. growing ---------- */
/* a point on the plant: where, which way it faces, which way it grows (or its colour), its place on the picture of veins, and what it is */
const ST = 14, IN = 20;   // numbers for one point, and for one flower
/* a petal or a leaf is a curved sheet: s runs across it, -1 to 1, and t from its base to its tip */
function sheet({L, W, cup, curl, rip, a, b, leaf, fine = 1}) {
  const pk = a / (a + b), top = pk ** a * (1 - pk) ** b, asy = R(-.1, .1), tw = R(-.4, .4) * (leaf ? .5 : fine), bend = R(-.16, .16) * fine, p1 = R(0, TAU), p2 = R(0, TAU), sd = R(0, 200);
  return (s, t) => {
    const q = clamp(t, .0015, .9985), w = W * q ** a * (1 - q) ** b / top * (1 + (leaf ? .03 : .07 * fine) * noise(t * 4.2, sd, .5)), k = Math.abs(s), x = s * w * (1 + asy * s) + bend * L * t * t * .5, y = L * (t + (leaf ? -.025 : .045) * k ** 1.7 * (1 - t));
    let z = curl * L * Math.sin(PI * .5 * t) ** 2 + cup * w * k ** 1.6 + rip * L * k ** 2.2 * (Math.sin(t * 8.5 + p1 + s * 1.2) + .6 * Math.sin(t * 15 + p2 - s)) * Math.sin(PI * Math.min(1, t * 1.1)) - .06 * w * Math.exp(-((s * 7) ** 2)) + tw * s * w * t;
    z += leaf ? L * .03 * noise(k * 4 - t * 4, t * 6, sd) : L * fine * (.075 * noise(s * 1.5 + t * 1.1, t * 2.2, sd) + .040 * noise(k * 4.6 - t * 3.2, t * 6.5, sd + 3)) * Math.min(1, t * 4);
    return [x, y, z, s * w / W * .5 + .5];
  };
}
const point = (m, p, n, g, u, v, part, petal, t) => { m.v.push(...p, ...n, ...g, u, v, part, petal, t); };
function weave(m, f, B, o, part, petal, nu, nv) {
  const at = m.v.length / ST, P = []; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const q = f(i / nu * 2 - 1, j / nv); P.push([...add(add(add(o, B[0], q[0]), B[1], q[1]), B[2], q[2]), q[3]]); }
  const w = nu + 1, g = (i, j) => P[clamp(j, 0, nv) * w + clamp(i, 0, nu)];
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const p = g(i, j), dv = norm(sub(g(i, j + 1), g(i, j - 1))), jj = clamp(j, 1, nv - 1), n = norm(cross(sub(g(i + 1, jj), g(i - 1, jj)), sub(g(i, jj + 1), g(i, jj - 1)))); point(m, p.slice(0, 3), n, dv, p[3], j / nv, part, petal, j / nv); }
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = at + j * w + i; m.i.push(a, a + 1, a + w + 1, a, a + w + 1, a + w); }
}
function pipe(m, P, rad, k, part, petal) {
  const at = m.v.length / ST; P.forEach((p, i) => { const d = norm(sub(P[Math.min(i + 1, P.length - 1)], P[Math.max(i - 1, 0)])), a = norm(cross(d, [.13, .31, .94])), b = cross(d, a); for (let q = 0; q < k; q++) { const th = q / k * TAU, n = add(mul(a, Math.cos(th)), b, Math.sin(th)); point(m, add(p, n, rad(i / (P.length - 1))), n, d, q / k, i / (P.length - 1), part, petal, i / (P.length - 1)); } });
  for (let i = 0; i < P.length - 1; i++) for (let q = 0; q < k; q++) { const a = at + i * k + q, b = at + i * k + (q + 1) % k; m.i.push(a, b, b + k, a, b + k, a + k); }
}
const V = 6, LV = 3;   // how many different flowers and leaves there are to choose from
function floret(k0) {
  seed = 900 + k0 * 37; const xl = {v: [], i: []}, hi = {v: [], i: []}, lo = {v: [], i: []}, petals = [], up = [0, 1, 0];
  for (let k = 0; k < 3; k++) {
    const th = k * TAU / 3 + R(-.16, .16), rad = [Math.cos(th), 0, Math.sin(th)], o = R(24, 58) / 180 * PI + R(-.15, .15), y = add(mul(up, Math.cos(o)), rad, Math.sin(o)), z = add(mul(rad, -Math.cos(o)), up, Math.sin(o)), B = [cross(y, z), y, z], L = R(.86, 1.14), f = sheet({L, W: L * R(.39, .46), cup: R(.08, .42), curl: -R(-.04, .30), rip: R(.014, .034), a: .46, b: .92}), base = mul(rad, .035);
    weave(xl, f, B, base, 0, k, 16, 24); weave(hi, f, B, base, 0, k, 9, 13); weave(lo, f, B, base, 0, k, 4, 7); const c = f(0, .42); petals.push({c: add(add(add(base, B[0], c[0]), B[1], c[1]), B[2], c[2]), n: z, y});
  }
  for (let k = 0; k < 3; k++) {   // the true flowers: a slim tube with a cream star at its end
    const th = k * TAU / 3 + .3, rad = [Math.cos(th), 0, Math.sin(th)], d = norm(add(up, rad, R(.12, .34))), l = R(.42, .58), q = mul(rad, .05), P = [...Array(6).keys()].map(i => add(add(q, d, l * i / 5), rad, .02 * Math.sin(i / 5 * 3))), r = t => .017 + .012 * t + .006 * Math.sin(t * PI); pipe(xl, P, r, 8, 1, 3); pipe(hi, [P[0], P[2], P[4], P[5]], r, 5, 1, 3); pipe(lo, [P[0], P[5]], r, 3, 1, 3);
    if (R(0, 1) < .72) for (const m of [xl, hi, lo]) { const e = P[5], a = norm(cross(d, [.3, .1, .95])), b = cross(d, a), c = m.v.length / ST, rr = .075; point(m, add(e, d, -.012), d, a, .5, .5, 2, 3, 0); const K = m === xl ? 20 : m === hi ? 10 : 5; for (let i = 0; i < K; i++) { const w = i / K * TAU, x = rr * (m === xl ? [1, .98, .70, .70][i % 4] : m === hi && i % 2 ? .7 : 1); point(m, add(add(add(e, a, Math.cos(w) * x), b, Math.sin(w) * x), d, .012 + .1 * x * x), norm(add(d, add(mul(a, Math.cos(w)), b, Math.sin(w)), -.5)), a, .5, .5, 2, 3, x / rr); } for (let i = 0; i < K; i++) m.i.push(c, c + 1 + i, c + 1 + (i + 1) % K); }
  }
  return {xl, hi, lo, petals};
}
function leafy(k0) { seed = 400 + k0 * 53; const xl = {v: [], i: []}, hi = {v: [], i: []}, lo = {v: [], i: []}, f = sheet({L: 1, W: R(.27, .34), cup: R(.10, .34), curl: -R(.05, .24), rip: R(.004, .014), a: .62, b: .86, leaf: true}), B = [[1, 0, 0], [0, 1, 0], [0, 0, 1]]; weave(xl, f, B, [0, .2, 0], 3, 3, 10, 18); weave(hi, f, B, [0, .2, 0], 3, 3, 6, 10); weave(lo, f, B, [0, .2, 0], 3, 3, 4, 5); for (const m of [xl, hi, lo]) pipe(m, [[0, 0, 0], [0, .1, -.01], [0, .215, 0]], () => .014, m === lo ? 3 : 5, 3, 3); return {xl, hi, lo}; }
/* a lotus: three rings of petals round a golden cone. It opens with the day and closes in the evening, as they do */
function lotus() {
  seed = 611; const m = {xl: {v: [], i: []}, hi: {v: [], i: []}, lo: {v: [], i: []}}, up = [0, 1, 0];
  for (const [k, o0, L0, w0, n] of [[6, 1.20, .98, .30, 0], [7, .88, 1.04, .30, 1], [7, .58, .98, .29, 0], [6, .32, .80, .29, 1]]) for (let i = 0; i < k; i++) {
    const th = (i + n * .5) / k * TAU + R(-.07, .07), rad = [Math.cos(th), 0, Math.sin(th)], o = o0 + R(-.07, .07), y = add(mul(up, Math.cos(o)), rad, Math.sin(o)), z = add(mul(rad, -Math.cos(o)), up, Math.sin(o)), L = L0 * R(.94, 1.06), f = sheet({L, W: L * w0, cup: .52, curl: R(.20, .30), rip: 0, a: .74, b: .80, fine: .05}), B = [cross(y, z), y, z], b = mul(rad, .06);
    weave(m.xl, f, B, b, 7, 0, 10, 16); weave(m.hi, f, B, b, 7, 0, 7, 11); weave(m.lo, f, B, b, 7, 0, 4, 6);
  }
  for (const [l, k, g] of [[m.xl, 14, 34], [m.hi, 10, 24], [m.lo, 7, 0]]) { const gold = (P, r, q, c) => { const a = l.v.length / ST; pipe(l, P, r, q, 9, 3); for (let i = a; i < l.v.length / ST; i++) l.v.splice(i * ST + 6, 3, ...c); }; gold([[0, .02, 0], [0, .10, 0], [0, .20, 0], [0, .215, 0], [0, .216, 0]], t => [.05, .08, .13, .11, .001][Math.round(t * 4)], k, [.62, .56, .13]); for (let i = 0; i < g; i++) { const a = i * 2.39996, q = R(.10, .13), e = R(.17, .25); gold([[Math.cos(a) * .08, .07, Math.sin(a) * .08], [Math.cos(a) * q * 1.3, .15, Math.sin(a) * q * 1.3], [Math.cos(a) * e, R(.21, .27), Math.sin(a) * e]], t => .006 + .008 * t * t, 3, [.95, .66, .14]); } }
  return m;
}
/* its leaf: a round plate, a little wavy, with a rim that turns up */
function plate(k0) { seed = 640 + k0; const p1 = R(0, TAU), p2 = R(0, TAU), k3 = 2 + (rand() * 2 | 0), cut = a => 1 - .80 * Math.exp(-((Math.atan2(Math.sin(a - 1.1), Math.cos(a - 1.1)) / .085) ** 2)), f = (a, q0) => { const q = q0 * cut(a); return [Math.cos(a) * q * (1 + .035 * Math.sin(a * 5 + p2)), .012 + .055 * q * q * Math.sin(a * k3 + p1) * .6 + .34 * Math.max(0, q - .80) ** 1.4 * (1 + .6 * Math.sin(a * 3 + p2)) - .03 * Math.exp(-q * q * 30), Math.sin(a) * q * (1 + .035 * Math.cos(a * 4 + p1))]; }; const make = (nu, nv) => { const m = {v: [], i: []}; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const a = i / nu * TAU, q = Math.sqrt(j / nv), e = .02, n = norm(cross(sub(f(a + e, Math.max(q, .05)), f(a - e, Math.max(q, .05))), sub(f(a, q + e), f(a, Math.max(q - e, 0))))), up = n[1] < 0 ? mul(n, -1) : n; point(m, f(a, q), up, [1, 0, 0], i / nu, q, 8, 3, q); } for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * (nu + 1) + i; m.i.push(a, a + 1, a + nu + 2, a, a + nu + 2, a + nu + 1); } return m; }; return {xl: make(72, 9), hi: make(54, 7), lo: make(30, 4)}; }
/* a tuft of grass that grows out of the water beside a stone */
function tuft(k0) { seed = 690 + k0; const all = [...Array(13)].map(() => ({a: R(0, TAU), o: R(0, .05), l: R(.45, 1), w: R(.006, .010), lean: R(.06, .42), t: R(-.5, .5)})), make = nv => { const m = {v: [], i: []}; for (const b of all) { const at = m.v.length / ST, d = [Math.cos(b.a), 0, Math.sin(b.a)], s = [Math.cos(b.a + 1.57 + b.t), 0, Math.sin(b.a + 1.57 + b.t)]; for (let j = 0; j <= nv; j++) { const t = j / nv, c = add([d[0] * b.o, b.l * (t - .10 * b.lean * t * t * t), d[2] * b.o], d, b.lean * b.l * t ** 2.1), w = b.w * (1 - t ** 2.2) + .0008, n = norm(add(d, [0, .4, 0])); for (const q of [-1, 1]) point(m, add(c, s, w * q), n, [0, 1, 0], q * .5 + .5, b.l, 10, 3, t); } for (let j = 0; j < nv; j++) { const a = at + j * 2; m.i.push(a, a + 1, a + 3, a, a + 3, a + 2); } } return m; }; return {xl: make(12), hi: make(8), lo: make(4)}; }
/* smooth stones: a ball, flattened and worn by noise */
function stone(m, c, r, sd) { const nu = 44, nv = 26, at = m.v.length / ST, f = (i, j) => { const a = i / nu * TAU, b = j / nv * PI, d = [Math.cos(a) * Math.sin(b), Math.cos(b), Math.sin(a) * Math.sin(b)], k = 1 + .30 * noise(d[0] * .9 + sd, d[1] * .9, d[2] * .9) + .10 * noise(d[0] * 2.2, d[1] * 2.2 + sd, d[2] * 2.2) + .018 * noise(d[0] * 9, d[1] * 9 + sd, d[2] * 9); return [c[0] + d[0] * r[0] * k, c[1] + d[1] * r[1] * k, c[2] + d[2] * r[2] * k]; };
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const jj = clamp(j, 1, nv - 1), n = norm(cross(sub(f(i, jj + .5), f(i, jj - .5)), sub(f(i + .5, jj), f(i - .5, jj)))); point(m, f(i, j), n, [.115 + .02 * Math.sin(sd), .108, .112], i / nu * 4, j / nv * 2, 5, 3, 0); } for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = at + j * (nu + 1) + i; m.i.push(a, a + 1, a + nu + 2, a, a + nu + 2, a + nu + 1); } }
/* a small wooden boat, its two ends curving up, with nobody in it */
function boat() {
  const m = {v: [], i: []}, N = 22, K = 8, half = u => .62 * (1 - Math.abs(u) ** 2.3) ** .8 + .012, rim = u => .34 + .62 * Math.abs(u) ** 2.6, keel = u => -.16 + .78 * Math.abs(u) ** 4;
  const skin = (inn) => { const at = m.v.length / ST, f = (i, j) => { const u = i / N * 2 - 1, a = (j / K * 2 - 1), h = half(u) - inn * .035, k = Math.abs(a); return [u * 2.7, mix(keel(u) + inn * .05, rim(u), k ** 1.9), h * Math.sign(a) * k ** .55]; }; for (let i = 0; i <= N; i++) for (let j = 0; j <= K; j++) { const n = norm(cross(sub(f(Math.min(N, i + .5), j), f(Math.max(0, i - .5), j)), sub(f(i, Math.min(K, j + .5)), f(i, Math.max(0, j - .5))))), c = inn ? [.10, .058, .032] : j === 0 || j === K ? [.36, .24, .13] : [.085, .045, .028]; point(m, f(i, j), mul(n, inn ? 1 : -1), c, 0, 0, 6, 3, 0); } for (let i = 0; i < N; i++) for (let j = 0; j < K; j++) { const a = at + i * (K + 1) + j; m.i.push(a, a + 1, a + K + 2, a, a + K + 2, a + K + 1); } };
  skin(0); skin(1); for (const u of [-.42, .05, .5]) { const at = m.v.length / ST, h = half(u) * .93, y = .22; for (const [x, z] of [[-.09, -h], [.09, -h], [.09, h], [-.09, h]]) point(m, [u * 2.7 + x, y, z], [0, 1, 0], [.17, .105, .06], 0, 0, 6, 3, 0); m.i.push(at, at + 1, at + 2, at, at + 2, at + 3); }
  const n0 = m.v.length / ST; pipe(m, [[-.5, .40, .30], [.9, .37, .10], [2.35, .78, -.05]], () => .022, 5, 6, 3); for (let i = n0; i < m.v.length / ST; i++) m.v.splice(i * ST + 6, 3, .20, .13, .075);
  /* a lantern on a bent pole at the front. Someone lights it at dusk */
  const dye = (from, c) => { for (let i = from; i < m.v.length / ST; i++) m.v.splice(i * ST + 6, 3, ...c); }; let q = m.v.length / ST; pipe(m, [[2.02, .50, .10], [2.02, 1.15, .06], [2.08, 1.36, .02], [2.24, 1.40, 0], [2.32, 1.33, 0]], () => .016, 5, 6, 3); dye(q, [.06, .035, .022]); q = m.v.length / ST; pipe(m, [[2.32, 1.30, 0], [2.32, 1.26, 0]], t => .03 + .07 * t, 7, 6, 3); pipe(m, [[2.32, 1.04, 0], [2.32, 1.00, 0]], t => .10 - .04 * t, 7, 6, 3); dye(q, [.07, .04, .025]); q = m.v.length / ST; pipe(m, [[2.32, 1.27, 0], [2.32, 1.15, 0], [2.32, 1.03, 0]], t => .085 + .02 * Math.sin(t * PI), 8, 13, 3); dye(q, [1, .55, .2]);
  /* a folded blanket on the seat in the middle */
  q = m.v.length / ST; for (let i = 0; i < 3; i++) pipe(m, [[.04 + i * .03, .26 + i * .05, -.26], [.05 + i * .03, .27 + i * .05, 0], [.04 + i * .03, .26 + i * .05, .24]], () => .045, 7, 6, 3); dye(q, [.34, .075, .05]); return m;
}
/* a smooth line through a few places, cut into n equal lengths */
function curve(P, n) { const q = []; for (let i = 0; i < P.length - 1; i++) { const a = P[Math.max(i - 1, 0)], b = P[i], c = P[i + 1], d = P[Math.min(i + 2, P.length - 1)]; for (let k = 0; k < 24; k++) { const t = k / 24; q.push([0, 1, 2].map(j => .5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t * t * t))); } } q.push(P[P.length - 1]); const L = [0]; for (let i = 1; i < q.length; i++) L.push(L[i - 1] + len(sub(q[i], q[i - 1]))); const out = []; let j = 0; for (let k = 0; k <= n; k++) { const s = L[L.length - 1] * k / n; while (j < q.length - 2 && L[j + 1] < s) j++; out.push(add(q[j], sub(q[j + 1], q[j]), (s - L[j]) / (L[j + 1] - L[j] || 1))); } return out; }
const facing = (y, z) => { y = norm(y); z = norm(add(z, y, -dot(z, y))); const x = cross(y, z); return [x[0], y[0], z[0], x[1], y[1], z[1], x[2], y[2], z[2]]; };   // three directions as the rows of a turn
const rolled = ax => { const y = norm(ax), h = Math.abs(y[2]) < .9 ? [0, 0, 1] : [1, 0, 0], a = norm(cross(h, y)), b = cross(a, y), t = R(0, TAU); return facing(y, add(mul(a, Math.cos(t)), b, Math.sin(t))); };
/* a plant: canes that carry twigs, twigs that carry flowers, and leaves on both */
function grow(sd, specs) {
  seed = sd; const canes = [], twigs = [], blooms = [], leaves = [];
  specs.forEach((s, ci) => {
    const up = s.on ? {c: canes[s.on[0]], t: s.on[1]} : null, P0 = up ? at(up.c, up.t) : null, X = curve(up ? [P0, ...s.P.map(q => add(P0, q))] : s.P, s.n), n = s.n, c = {n, up, X: new Float32Array(X.flat()), p: new Float32Array(X.flat()), v: new Float32Array(3 * n + 3), a: new Float32Array(3 * n + 3), M: new Float32Array(9 * n + 9), th: new Float32Array(3 * n), om: new Float32Array(3 * n), m: new Float32Array(n + 1), I: new Float32Array(n), w: new Float32Array(n), push: new Float32Array(3 * n + 3), r: s.r, s, X_: X};
    for (let k = 0; k <= n; k++) { c.m[k] = .35 + .65 * k / n; for (const d of [0, 4, 8]) c.M[9 * k + d] = 1; } for (let k = 0; k < n; k++) { let I = 0; for (let j = k + 1; j <= n; j++) I += c.m[j] * len(sub(X[j], X[k])) ** 2; c.I[k] = I * n * .5 + 1e-5; c.w[k] = TAU * mix(s.f[0], s.f[1], k / n); } canes.push(c);
    const dir = t => { const k = clamp(Math.floor(t * n), 0, n - 1); return norm(sub(X[k + 1], X[k])); }, sz = s.size;
    const twig = (t, d, n0, spread, wide) => { const w = {c, t, d, dm: add(mul(d, .5), [0, .10 * len(d), 0]), th: [0, 0, 0], om: [0, 0, 0], w: TAU * R(1.25, 2.1), M: new Float32Array(9), e: [0, 0, 0], b: [0, 0, 0], ph: R(0, 60), along: 0, buds: 0}; twigs.push(w); const hue = R(.1, .9);
      for (let i = 0; i < n0; i++) { const u = (i + .5) / n0, a = i * 2.39996 + R(-.3, .3), el = n0 > 1 ? 1 - 1.75 * u : .2, rr = Math.sqrt(Math.max(0, 1 - el * el)), ax = norm(add(add(mul(norm(d), .42 * spread), [rr * Math.cos(a), rr * Math.sin(a), el], 1.05), [0, -.12, .34])), size = sz * R(.84, 1.12), young = R(0, 1) < (t > .9 ? .30 : .12), bud = young ? R(.02, .55) : 1; blooms.push({w, q: mul(ax, sz * R(.36, .86) * (n0 > 1 ? 1 : .3) * wide), M0: rolled(ax), k: rand() * V | 0, size: size * mix(.58, 1, bud), bud, open: bud, hue: clamp(hue + R(-.28, .28)), light: R(.1, 1), age: young ? bud - 1 : R(0, 1) < .10 ? R(.25, .8) : 0, rank: rand(), on: 1, op: 0, out: 0, gone: 0, mask: 15, th: [0, 0, 0], om: [0, 0, 0], w0: TAU * R(2.2, 3.6), ph: R(0, 60), ao: 1, pos: [0, 0, 0], M: new Float32Array(9), along: 0}); } return w; };
    const leaf = (w, t, ax, size, face, off) => leaves.push({w, c, t, off: off || [0, 0, 0], M0: facing(ax, face), k: rand() * LV | 0, size, hue: rand(), light: rand(), young: clamp((t - .55) * 2.2 + R(-.5, .3)) * (rand() < .7 ? 1 : 0), th: [0, 0, 0], om: [0, 0, 0], w0: TAU * R(1.8, 3), ph: R(0, 60), ao: 1, pos: [0, 0, 0], M: new Float32Array(9)}), see = () => add([R(-.7, .7), R(.1, .9), 0], [0, 0, 1], R(.3, 1));
    for (let k = 0; k < s.nodes; k++) {
      const u = (k + R(-.3, .3)) / s.nodes, t = clamp(s.t0 + (1 - s.t0) * Math.max(0, u) ** .85, s.t0, .985), d = dir(t), a = k * 2.4 + R(-.5, .5), side = add(mul([-d[1], d[0], 0], Math.cos(a)), [0, 0, 1], Math.sin(a) * .85), L = R(...s.lng) * (1.15 - .45 * t), D = add(mul(d, .8 * L), add(mul(side, .95 * L), [0, -.25 * L - .004, 0])), w = twig(t, D, Math.round(R(...s.many)), 1, 1);
      if (R(0, 1) < s.leaf) leaf(null, t, add(mul(d, .5), add(mul(side, -.8), [0, -.1, R(-.2, .4)])), sz * R(.9, 1.45), see()); if (R(0, 1) < s.leaf * .7) leaf(w, t, add(mul(side, .8), [R(-.4, .4), R(-.5, .3), R(-.6, .1)]), sz * R(.7, 1.1), see(), mul(D, .5));
    }
    { const d = dir(1); c.thorns = Array.from({length: Math.round(s.n * (s.on ? .8 : 1.5))}, (_, i) => ({t: R(.04, .9), a: i * 2.4 + R(-.4, .4), l: s.r * R(.9, 1.7)})); twig(.995, mul(d, sz * .3), s.tip, 1.4, .9); for (let k = 0; k < s.bare; k++) { const t = s.t0 * R(.02, 1.1), e = dir(t), g = k % 2 ? 1 : -1; leaf(null, t, add(mul(e, R(.4, .9)), add(mul([-e[1], e[0], 0], g * R(.5, 1)), [0, -.2, R(-.4, .5)])), sz * R(1, 1.7), see()); } }
  });
  /* the order things appear in: a cane grows from its root to its tip, side canes start when it passes them, and twigs, leaves and flowers follow */
  for (const c of canes) { let L = 0; for (let i = 1; i <= c.n; i++) L += len(sub(c.X_[i], c.X_[i - 1])); c.gl = L; c.gs = c.up ? c.up.c.gs + c.up.c.gl * c.up.t : 0; } { const all = Math.max(...canes.map(c => c.gs + c.gl)); for (const c of canes) { c.gl /= all; c.gs /= all; } }
  /* how much of the open sky each flower can see, with its neighbours in the way */
  const place = o => { const w = o.w, b = at(o.c || w.c, w ? w.t : o.t); return add(b, w ? add(o.q ? w.d : [0, 0, 0], o.q || o.off) : o.off); }, all = [...blooms, ...leaves]; all.forEach(o => { o.at = place(o); });
  for (const o of all) { let k = 0; const f = [o.M0[1], o.M0[4], o.M0[7]]; for (const q of all) if (q !== o) { const d = sub(q.at, o.at), l = len(d); if (l < .13) k += (1 - l / .13) ** 2 * (.5 + .5 * dot(mul(d, 1 / (l + 1e-4)), f)) * (q.size / .05); } o.ao = 1 / (1 + k * .30); }
  let lo = 9, hi = -9; for (const o of blooms) { lo = Math.min(lo, o.at[0] - o.at[1] * .6); hi = Math.max(hi, o.at[0] - o.at[1] * .6); } for (const o of blooms) o.along = clamp((o.at[0] - o.at[1] * .6 - lo) / (hi - lo));
  return {canes, twigs, blooms, leaves, off: [0, 0, 0], show: 1, grown: 0, want: 1, pace: .15, tip: blooms.reduce((a, o) => add(a, o.at, 1 / blooms.length), [0, 0, 0])};
  function at(c, t) { const f = t * c.n, k = clamp(Math.floor(f), 0, c.n - 1), u = f - k; return add(mul(c.X_[k], 1 - u), c.X_[k + 1], u); }
}

/* ---------- 2. moving ---------- */
/* turns: a small turn about an axis as nine numbers, and one turn after another */
function turn(o, x, y, z) { const a = Math.hypot(x, y, z); if (a < 1e-7) { o[0] = o[4] = o[8] = 1; o[1] = -z; o[2] = y; o[3] = z; o[5] = -x; o[6] = -y; o[7] = x; return; } const s = Math.sin(a) / a, c = (1 - Math.cos(a)) / (a * a); o[0] = 1 - c * (y * y + z * z); o[1] = c * x * y - s * z; o[2] = c * x * z + s * y; o[3] = c * x * y + s * z; o[4] = 1 - c * (x * x + z * z); o[5] = c * y * z - s * x; o[6] = c * x * z - s * y; o[7] = c * y * z + s * x; o[8] = 1 - c * (x * x + y * y); }
function both(o, i, a, j, b, k) { for (let r = 0; r < 3; r++) { const x = a[j + r * 3], y = a[j + r * 3 + 1], z = a[j + r * 3 + 2]; T9[r * 3] = x * b[k] + y * b[k + 3] + z * b[k + 6]; T9[r * 3 + 1] = x * b[k + 1] + y * b[k + 4] + z * b[k + 7]; T9[r * 3 + 2] = x * b[k + 2] + y * b[k + 5] + z * b[k + 8]; } for (let r = 0; r < 9; r++) o[i + r] = T9[r]; }
const T9 = new Float32Array(9), E9 = new Float32Array(9), G9 = new Float32Array(9), D3 = [0, 0, 0], W3 = [0, 0, 0];
/* the wind: gusts travel along it. The water shader works out the same gusts, so the one that swings the branch is the one you then see crossing the lake. */
const wind = {x: -.86, z: -.51, speed: .3, blow: 0, t: 0};
function gust(x, z) { const s = x * wind.x + z * wind.z, c = z * wind.x - x * wind.z, a = s * .55 - wind.blow, g = .5 + .25 * Math.sin(a + .8 * Math.sin(c * .7 + wind.t * .11)) + .25 * Math.sin(a * .47 + 1.7 + .6 * Math.sin(c * .31)); return g * g * (3 - 2 * g); }
function air(x, y, z, ph) { const g = gust(x, z), k = wind.speed * (.25 + 1.15 * g), t = wind.t, q = wind.speed * (.10 + .30 * g); W3[0] = wind.x * k + q * (Math.sin(t * 1.9 + ph + y * 5) + .6 * Math.sin(t * 3.7 + ph * 2.3)); W3[1] = q * .55 * (Math.sin(t * 1.5 + ph * 1.7 + x * 4) + .5 * Math.sin(t * 4.1 + ph)); W3[2] = wind.z * k + q * .8 * Math.sin(t * 2.3 + ph * 3.1); return g; }
const beat = {push: 0};
function bend(P, h) {   // the canes. Each joint is a spring that carries everything beyond it
  for (const c of P.canes) {
    const n = c.n, p = c.p, X = c.X, M = c.M; let fx = 0, fy = 0, fz = 0, mx = 0, my = 0, mz = 0;
    for (let k = n - 1; k >= 0; k--) {
      const j = (k + 1) * 3; air(p[j] + P.off[0], p[j + 1], p[j + 2] + P.off[2], j * .7); const ux = W3[0] - c.v[j], uy = W3[1] - c.v[j + 1], uz = W3[2] - c.v[j + 2], u = Math.hypot(ux, uy, uz) ** .4 * 1.25 * c.m[k + 1], gx = c.push[j], gy = c.push[j + 1] - beat.push * c.m[k + 1], gz = c.push[j + 2], x = ux * u + gx, y = uy * u + gy, z = uz * u + gz;
      const wx = p[j], wy = p[j + 1], wz = p[j + 2], G = 5.5 * c.m[k + 1], bx = c.up ? p[0] - X[0] : 0, bz = c.up ? p[2] - X[2] : 0; fx += x; fy += y; fz += z; mx += wy * z - wz * y; my += wz * x - wx * z; mz += wx * y - wy * x; mx += (wz - X[j + 2] - bz) * G; mz -= (wx - X[j] - bx) * G;   // the wind, and the weight of whatever has moved
      const i = k * 3, qx = p[i], qy = p[i + 1], qz = p[i + 2], tx = mx - (qy * fz - qz * fy), ty = my - (qz * fx - qx * fz), tz = mz - (qx * fy - qy * fx), I = 1 / c.I[k], w = c.w[k], dm = 2 * .15 * w; const th = c.th, om = c.om;
      om[i] += (tx * I - w * w * th[i] - dm * om[i]) * h; om[i + 1] += (ty * I - w * w * th[i + 1] - dm * om[i + 1]) * h; om[i + 2] += (tz * I - w * w * th[i + 2] - dm * om[i + 2]) * h; for (let a = 0; a < 3; a++) { th[i + a] += om[i + a] * h; if (Math.abs(th[i + a]) > .16) { th[i + a] = Math.sign(th[i + a]) * .16; om[i + a] *= .5; } }
    }
    if (c.up) { reach(c.up.c, c.up.t, D3); both(M, 0, c.up.c.M, Math.min(c.up.c.n - 1, Math.floor(c.up.t * c.up.c.n)) * 9, ONE, 0); } else { D3[0] = X[0]; D3[1] = X[1]; D3[2] = X[2]; M.set(ONE, 0); }
    let x = D3[0], y = D3[1], z = D3[2];
    for (let k = 0; k <= n; k++) {
      const i = k * 3; for (let a = 0; a < 3; a++) { const q = a ? a > 1 ? z : y : x, v = (q - p[i + a]) / h, o = c.v[i + a]; c.v[i + a] = v; c.a[i + a] += ((v - o) / h - c.a[i + a]) * Math.min(1, h * 16); p[i + a] = q; c.push[i + a] *= Math.exp(-h * 7); } if (k === n) break;
      turn(E9, c.th[i], c.th[i + 1], c.th[i + 2]); both(M, k * 9, M, (k ? k - 1 : 0) * 9, E9, 0); const m = k * 9, dx = X[i + 3] - X[i], dy = X[i + 4] - X[i + 1], dz = X[i + 5] - X[i + 2]; x += M[m] * dx + M[m + 1] * dy + M[m + 2] * dz; y += M[m + 3] * dx + M[m + 4] * dy + M[m + 5] * dz; z += M[m + 6] * dx + M[m + 7] * dy + M[m + 8] * dz;
    }
    both(M, n * 9, M, (n - 1) * 9, ONE, 0);
  }
}
const ONE = new Float32Array([1, 0, 0, 0, 1, 0, 0, 0, 1]); function reach(c, t, o) { const f = t * c.n, k = clamp(Math.floor(f), 0, c.n - 1), u = f - k, i = k * 3; for (let a = 0; a < 3; a++) o[a] = mix(c.p[i + a], c.p[i + 3 + a], u); return k; }
/* something hanging from something else: pulled by the wind and thrown by whatever holds it */
function swing(o, dx, dy, dz, w, damp, lift, ax, ay, az, h) { const l2 = dx * dx + dy * dy + dz * dz + 1e-6, l = Math.sqrt(l2), k = 1 / (l + .02), x = (W3[0] * lift - ax * .5) * k, y = (W3[1] * lift - ay * .5) * k, z = (W3[2] * lift - az * .5) * k, ux = dx / l, uy = dy / l, uz = dz / l, t = o.th, m = o.om; m[0] += (uy * z - uz * y - w * w * t[0] - 2 * damp * w * m[0]) * h; m[1] += (uz * x - ux * z - w * w * t[1] - 2 * damp * w * m[1]) * h; m[2] += (ux * y - uy * x - w * w * t[2] - 2 * damp * w * m[2]) * h; for (let a = 0; a < 3; a++) t[a] = clamp(t[a] + m[a] * h, -.55, .55); }
function hang(P, h) {
  for (const w of P.twigs) { const c = w.c, k = reach(c, w.t, w.b), i = (k + 1) * 3; air(w.b[0] + P.off[0], w.b[1], w.b[2] + P.off[2], w.ph); swing(w, w.d[0], w.d[1], w.d[2], w.w, .14, 6, c.a[i], c.a[i + 1], c.a[i + 2], h); turn(E9, w.th[0], w.th[1], w.th[2]); both(w.M, 0, c.M, k * 9, E9, 0); carry(w.e, w.b, w.M, w.d); }
  for (const o of P.blooms) { const w = o.w, c = w.c, i = Math.min(c.n, Math.floor(w.t * c.n) + 1) * 3; air(w.e[0] + P.off[0], w.e[1], w.e[2] + P.off[2], o.ph); swing(o, o.M0[1] * .05, o.M0[4] * .05, o.M0[7] * .05, o.w0, .16, 5, c.a[i], c.a[i + 1], c.a[i + 2], h); turn(E9, o.th[0], o.th[1], o.th[2]); both(G9, 0, w.M, 0, E9, 0); both(o.M, 0, G9, 0, o.M0, 0); carry(o.pos, w.e, w.M, o.q); }
  for (const o of P.leaves) { const c = o.c; let M = o.w && o.w.M; if (M) carry(o.pos, o.w.b, M, o.off); else { const k = reach(c, o.t, o.pos); G9.set(c.M.subarray(k * 9, k * 9 + 9)); M = G9; } const i = Math.min(c.n, Math.floor(o.t * c.n) + 1) * 3; air(o.pos[0] + P.off[0], o.pos[1], o.pos[2] + P.off[2], o.ph); swing(o, o.M0[1] * .06, o.M0[4] * .06, o.M0[7] * .06, o.w0, .13, 6, c.a[i], c.a[i + 1], c.a[i + 2], h); turn(E9, o.th[0], o.th[1], o.th[2]); both(o.M, 0, M, 0, E9, 0); both(o.M, 0, o.M, 0, o.M0, 0); }
}
const carry = (o, b, M, d) => { o[0] = b[0] + M[0] * d[0] + M[1] * d[1] + M[2] * d[2]; o[1] = b[1] + M[3] * d[0] + M[4] * d[1] + M[5] * d[2]; o[2] = b[2] + M[6] * d[0] + M[7] * d[1] + M[8] * d[2]; };

/* what has let go. A single bract is a thin plate: broad side to the air it's slow, edge on it darts. The air pushes on the edge that leads, which turns it, and that's what makes it flutter.
   On the water it lies down flat, drifts with the wind, and after a while goes under. Only single petals fall: a whole flower seen from the side looks too much like a heart. */
const MAX = 34, loose = []; const rings = Array.from({length: 12}, () => [0, 0, 99, 0]); let ri = 0, heard = () => {}; const ring = (x, z, s) => { rings[ri++ % 12] = [x, z, 0, s]; heard(x, z, s); };
let petals = [];
function letGo(P, o, kick) {
  if (loose.length >= MAX || o.on < .9 || o.op < .75 || o.gone < 0) return false; const k = [0, 1, 2].filter(i => o.mask & 1 << i)[Math.random() * 3 | 0]; if (k === undefined) return false;
  const s = o.size * o.on, f = petals[o.k][k], q = {k: o.k, mask: 1 << k, size: s, hue: o.hue, light: o.light, age: o.age, c: mul(f.c, s), n: f.n, y: f.y, M: new Float32Array(o.M), p: [0, 0, 0], v: [any(-.02, .02), kick || 0, any(-.02, .02)], w: [any(-2, 2), any(-1, 1), any(-2, 2)], spin: any(-1, 1), lift: any(160, 420), damp: any(.5, 2.4), wet: 0, stay: any(26, 46), t: 0, ph: any(0, 60)};
  carry(q.p, add(o.pos, P.off), o.M, q.c); o.mask &= ~(1 << k); if (!(o.mask & 7)) { o.on = o.op = 0; o.gone = -any(10, 24); } loose.push(q); return true;
}
function drop(h) {
  for (let i = loose.length - 1; i >= 0; i--) {
    const q = loose[i], M = q.M, p = q.p, v = q.v, w = q.w; q.t += h; const n = [M[0] * q.n[0] + M[1] * q.n[1] + M[2] * q.n[2], M[3] * q.n[0] + M[4] * q.n[1] + M[5] * q.n[2], M[6] * q.n[0] + M[7] * q.n[1] + M[8] * q.n[2]]; air(p[0], p[1], p[2], q.ph);
    if (!q.wet) {
      const u = [v[0] - W3[0] * .85, v[1] - W3[1], v[2] - W3[2] * .85], s = Math.hypot(...u), vn = dot(u, n), t = add(u, n, -vn), g = -1.2;
      { const W = Math.hypot(...w), kn = 40, kt = 2.2; for (let a = 0; a < 3; a++) v[a] += ((a === 1 ? g : 0) - kn * s * vn * n[a] - kt * s * t[a]) * h; const tq = cross(t, n), C = q.lift * vn; for (let a = 0; a < 3; a++) w[a] += (-tq[a] * C - w[a] * (q.damp + .10 * W) + n[a] * q.spin * 1.6) * h; }
      const g0 = p[1] < .3 && v[1] < 0 && under(p[0], p[2]); if (g0 && p[1] < g0[0] + .006) { q.wet = .001; q.on = g0; q.side = dot(n, g0[1]) < 0 ? -1 : 1; q.stay = any(18, 60); }
      const m = Math.hypot(...w); if (m > 14) for (let a = 0; a < 3; a++) w[a] *= 14 / m;
      if (!q.wet && p[1] < .006 && v[1] < 0) { q.wet = .001; q.side = n[1] < 0 ? -1 : 1; ring(p[0], p[2], clamp(.35 + Math.abs(v[1]) * 1.6, .3, 1)); }
    } else if (q.on) {   // lying on a stone or a leaf, until a strong gust picks it up again
      q.wet += h; const nz = mul(n, q.side), k = cross(nz, q.on[1]), lift = Math.hypot(W3[0], W3[2]); for (let a = 0; a < 3; a++) { w[a] += (k[a] * 90 - w[a] * 14) * h; v[a] = 0; } p[1] += (q.on[0] + .003 - p[1]) * Math.min(1, h * 12); if (q.wet > q.stay && lift > .32 || lift > 1.5 && q.wet > 2) { q.on = null; q.wet = 0; q.stay = any(26, 46); v[0] = W3[0] * .5; v[1] = .32; v[2] = W3[2] * .5; w[0] = any(-3, 3); w[2] = any(-3, 3); p[1] += .012; }
    } else {
      q.wet += h; const nz = mul(n, q.side), k = cross(nz, [.05 * Math.sin(q.wet * 1.3 + q.ph), 1, .20 + .05 * Math.cos(q.wet * 1.1 + q.ph)]); for (let a = 0; a < 3; a++) w[a] += (k[a] * 60 - w[a] * 9) * h; { const lx = M[0] * q.y[0] + M[1] * q.y[1] + M[2] * q.y[2], lz = M[6] * q.y[0] + M[7] * q.y[1] + M[8] * q.y[2], s = lx * lz; w[1] += ((Math.abs(lx) < .2 ? Math.sign(s || 1) * .2 : s) * 26 + q.spin * .6) * h; }   // and comes to rest lying across, not end on
      const dr = .10; for (const a of [0, 2]) v[a] += (W3[a] * dr - v[a]) * h * 1.6; const under = q.wet > q.stay ? (q.wet - q.stay) * .006 : 0; v[1] = 0; p[1] += (.0035 + .0012 * Math.sin(q.wet * 1.7 + q.ph) - under - p[1]) * Math.min(1, h * 7); if (under > .035) { loose.splice(i, 1); continue; }
    }
    for (let a = 0; a < 3; a++) p[a] += v[a] * h; turn(E9, w[0] * h, w[1] * h, w[2] * h); both(M, 0, E9, 0, M, 0); if (p[1] < -.2 || p[2] < -26 || p[2] > .2 || Math.abs(p[0]) > 14 || q.t > 90) loose.splice(i, 1);
  }
}

const out = (P, c, t) => clamp((P.grown * 1.14 - c.gs - t * c.gl) * 9);   // how far this part has come out, 0 to 1

/* ---------- the places things grow in ---------- */
const PLANTS = {}; let built = false, sown = 0;
/* the branch in front: it comes in from the right, arches, and bends towards us under its own flowers. Number 0 is the one it was designed with; every other number grows its own */
function branch(no) {
  seed = 7000 + no * 97; const j = k => no ? R(-k, k) : 0, big = no ? R(.55, 1.45) : 1, long = no ? R(-.10, .16) : 0, side = (on, P, n, r, t0, nodes, size, f, tip) => { const k = no ? R(.7, 1.35) : 1; return {on: [0, on], P: P.map(q => [q[0] * k + j(.03), q[1] * k, q[2] * k + j(.03)]), n, r, t0, nodes: Math.round(nodes * Math.min(1.15, k)), lng: [.02, .06], many: [2.4, 5], size, leaf: .7, tip, bare: 2, f}; };
  const S = [{P: [[1.75, .30, -.95], [1.15, .26 + j(.05), -.62], [.62, .16 + j(.06), -.36], [.18, .02 + j(.05), -.16], [-.18 + long * .3, -.10 * big, -.03 + j(.04)], [-.44 + long * .7, -.26 * big, .05 + j(.05)], [-.58 + long, -.46 * big, .10 + j(.06)]], n: 22, r: .0085, t0: .26, nodes: 34, lng: [.03, .11], many: [3.4, 7], size: .044, leaf: .8, tip: 8, bare: 12, f: [.42, 1.0]},
    side(.56 + j(.07), [[.015, -.10, .02], [.035, -.24, .04], [.01, -.40, .06]], 10, .0045, .18, 10, .040, [.62, 1.3], 5), side(.72 + j(.06), [[-.10, .045, -.05], [-.22, .05, -.09], [-.34, -.01, -.11]], 9, .0042, .24, 9, .039, [.70, 1.5], 5), side(.36 + j(.05), [[.02, -.16, -.03], [.03, -.36, -.05], [-.03, -.56, -.05]], 11, .005, .16, 12, .041, [.58, 1.2], 5)];
  if (no && rand() < .55) S.push(side(R(.44, .82), [[-.02, .08, -.03], [-.09, .15, -.06], [-.18, .16, -.08]], 8, .0038, .22, 7, .038, [.8, 1.6], 4)); const P = grow(no ? 9000 + no * 13 : 44, S); P.grown = .5; P.pace = .078; return P;   // the first half is out of sight, to the right
}
function build() {
  if (built) return; built = true; W3.fill(0); geo.f = [...Array(V).keys()].map(floret); geo.l = [...Array(LV).keys()].map(leafy); geo.w = [lotus(), plate(0), plate(1), tuft(0), tuft(1)]; petals = geo.f.map(f => f.petals);
  PLANTS.main = branch(0);
  /* its partner on the left, for the view between two branches */
  PLANTS.left = grow(71, [
    {P: [[-1.5, .34, -.85], [-.95, .30, -.52], [-.48, .18, -.28], [-.10, .02, -.12], [.18, -.14, -.02], [.34, -.33, .04]], n: 18, r: .0075, t0: .34, nodes: 19, lng: [.035, .10], many: [3, 5.6], size: .048, leaf: .6, tip: 6, bare: 7, f: [.46, 1.1]},
    {on: [0, .60], P: [[-.02, -.10, .02], [-.05, -.22, .03], [-.03, -.34, .04]], n: 9, r: .0042, t0: .22, nodes: 6, lng: [.02, .06], many: [2, 4.5], size: .043, leaf: .5, tip: 5, bare: 2, f: [.66, 1.3]}]);
  /* the one across the water, five metres off, close enough to the surface to see itself in it */
  PLANTS.mid = grow(5, [
    {P: [[2.6, 1.10, -1.2], [1.7, 1.42, -.6], [.85, 1.30, -.2], [.18, .92, .0], [-.22, .50, .12], [-.40, .16, .18]], n: 14, r: .026, t0: .20, nodes: 26, lng: [.08, .24], many: [3, 6], size: .066, leaf: .8, tip: 6, bare: 6, f: [.34, .8]},
    {on: [0, .42], P: [[-.05, -.24, .10], [-.02, -.56, .16], [-.10, -.86, .18]], n: 9, r: .014, t0: .12, nodes: 12, lng: [.06, .18], many: [3, 5.4], size: .064, leaf: .8, tip: 6, bare: 2, f: [.45, .9]},
    {on: [0, .60], P: [[-.30, .10, -.10], [-.66, .02, -.12], [-.96, -.20, -.10]], n: 9, r: .012, t0: .22, nodes: 11, lng: [.05, .16], many: [3, 5.4], size: .062, leaf: .6, tip: 6, bare: 2, f: [.5, 1]}]);
  const G = geo.stones = {v: [], i: []}; for (const [c, r, s] of ROCKS) stone(G, c, r, s); PLANTS.left.want = 0; PLANTS.left.pace = .24; PLANTS.mid.pace = .09; PLANTS.mid.grown = .22; geo.boat = boat(); hang(PLANTS.main, .001); scatter();
}
const geo = {f: [], l: [], w: []};
/* the stones: where, how big, and the number that shapes them. The lotus leaves: x, z, size, turn. The flowers: x, z, height, size, how far they open. The grass: x, z, height, turn, which tuft */
const ROCKS = [[[-1.02, -.02, -2.75], [.30, .15, .23], 3.1], [[-.52, -.035, -3.45], [.20, .105, .17], 8.4], [[-1.75, -.03, -3.95], [.42, .22, .33], 14.2], [[-.16, -.03, -4.9], [.17, .085, .15], 21.7]];
const PADS = [[.52, -2.18, .125, .3], [.80, -2.02, .092, 1.9], [.74, -2.46, .150, 2.8], [1.08, -2.36, .110, 4.1], [.38, -2.62, .080, 5.2], [1.02, -2.84, .135, .9], [.60, -3.02, .095, 3.3], [1.42, -2.70, .085, 2.2], [1.36, -3.30, .120, 5.9]], LOTUS = [[.66, -2.30, .135, .098, 1], [1.17, -2.62, .085, .080, .82], [.47, -2.42, .165, .062, .10]], GRASS = [[-1.30, -2.98, .46, .4, 0], [-1.42, -2.80, .33, 2.1, 1], [-.74, -3.62, .30, 4.0, 0], [-2.16, -4.15, .55, 1.2, 1]];
/* what is under a falling petal: a stone, a leaf, or nothing but water */
const solid = {stones: 1, lotus: 1, sx: 0, lx: 0};
function under(x, z) { if (solid.stones > .9) for (const [c, r] of ROCKS) { const a = (x - c[0] - solid.sx) / r[0], b = (z - c[2]) / r[2], d = a * a + b * b; if (d < .92) { const h = Math.sqrt(1 - d); return [c[1] + r[1] * h * 1.02, norm([a / r[0], h / r[1], b / r[2]])]; } } if (solid.lotus > .9) for (const [px, pz, r] of PADS) if ((x - px - solid.lx) ** 2 + (z - pz) ** 2 < r * r * .8) return [.013, [0, 1, 0]]; return null; }

/* one step of everything. o: seconds, wind speed, a push on the beat, how many flowers and petals */
let gustWas = 0, nextFall = 2, wasDrop = 0;
function step(dt, o) {
  build(); if (!(dt > .0005)) return; wind.speed += (o.wind - wind.speed) * (1 - Math.exp(-dt * .8)); wind.t += dt; wind.blow += dt * (.16 + .62 * wind.speed); for (const r of rings) r[2] += dt; beat.push += (o.beat - beat.push) * (1 - Math.exp(-dt * 12));
  const n = Math.max(1, Math.min(4, Math.ceil(dt / .012))), h = dt / n; for (const k in PLANTS) { const P = PLANTS[k]; if (P.grown < .001 && P.want === 0) continue; for (let i = 0; i < n; i++) bend(P, h); const m = k === 'mid' || touchy ? 1 : Math.min(2, n); for (let i = 0; i < m; i++) hang(P, dt / m); }
  for (let i = 0; i < n; i++) drop(h);
  /* growing. A new number first takes the old branch back, which lets a few petals go, and then grows the new one */
  { const M = PLANTS.main; if (o.seed !== sown && M.want) { M.want = 0; M.pace = .42; for (let i = 0; i < 7; i++) shed(M); } if (o.seed !== sown && M.grown < .5) { const N = branch(o.seed); N.off = M.off; PLANTS.main = N; sown = o.seed; } }
  for (const k in PLANTS) { const P = PLANTS[k]; P.grown = clamp(P.grown + Math.sign(P.want - P.grown) * Math.min(Math.abs(P.want - P.grown), dt * P.pace)); }
  if (o.rain > .25) drip(dt, o.rain); else drips.length = 0; for (let i = drips.length - 1; i >= 0; i--) { const q = drips[i]; q.v -= 3.2 * dt; q.p[1] += q.v * dt; q.p[0] += wind.x * wind.speed * .12 * dt; if (q.p[1] < .004) { if (Math.random() < .5) ring(q.p[0], q.p[2], .30); drips.splice(i, 1); } }
  if (o.burst > .9 && wasDrop <= .9) { for (let i = 0; i < 9; i++) shed(i % 3 ? PLANTS.main : PLANTS.mid); wind.blow += .6; } wasDrop = o.burst;
  for (const k in PLANTS) for (const b of PLANTS[k].blooms) { if (b.gone < 0) { b.gone += dt; if (b.gone >= 0) { b.gone = 0; b.mask = 15; } } const P = PLANTS[k], want = b.rank < o.bloom && !b.gone ? 1 : 0; b.on = b.on < want ? Math.min(want, b.on + dt * .22) : b.gone ? 0 : Math.max(want, b.on - dt * .8); b.out = out(P, b.w.c, b.w.t + .05); const wide = b.bud * ease(clamp(b.on * 1.5 - .45)) * ease(clamp(b.out * 1.6 - .6)); b.op += (wide - b.op) * (1 - Math.exp(-dt * (wide < b.op ? 3 : .55))); }   // where one fell, another slowly opens
  /* gusts shake some loose, and now and then one goes by itself, on the first beat of a bar */
  const g = gust(PLANTS.main.off[0], -1); nextFall -= dt * (.55 + 1.4 * g * Math.min(1.5, wind.speed)) * o.fall * 2; if (o.fall > .02 && nextFall < 0 && (o.now || nextFall < -1.6)) { nextFall = any(2.6, 6.5); if (Math.random() < .22) above(); else shed(Math.random() < .28 ? PLANTS.mid : PLANTS.left.grown > .9 && Math.random() < .4 ? PLANTS.left : PLANTS.main); } if (g > .82 && gustWas <= .82 && o.fall > .3 && wind.speed > .5) for (let i = 0; i < Math.round(1 + 2 * o.fall); i++) shed(PLANTS.main); gustWas = g;
}
/* the flowers that move most are the likeliest to go, as long as they are in the picture */
function shed(P, x, y) { let best = null, s = -1; for (let i = 0; i < 26; i++) { const b = P.blooms[Math.random() * P.blooms.length | 0]; if (b.on < .9 || b.op < .75) continue; const k = Math.abs(b.om[0]) + Math.abs(b.om[2]) + Math.random() * .8 + (b.age > 0 ? .5 : 0) + (inside && !inside(add(b.pos, P.off)) ? -5 : 0); if (k > s) { s = k; best = b; } } return best && letGo(P, best); }
/* there is more of the plant overhead, out of the picture. Sometimes a petal comes down from there, close by */
function above() { const P = PLANTS.main, b = P.blooms[Math.random() * P.blooms.length | 0], n = loose.length, was = b.mask, on = b.on, gone = b.gone, op = b.op; if (gone < 0 || !letGo(P, b)) return; b.mask = was; b.on = on; b.gone = gone; b.op = op; if (loose.length > n) { const q = loose[n], z = any(.75, 1.9); q.p = [any(-.35, .85) * z * .42 * 1.5 - wind.x * .3, .34 + z * .42 * 1.9, -z]; } }
function scatter() { const P = PLANTS.main; for (const [x, z] of [[.18, -2.1], [-.22, -2.5], [.62, -2.9], [1.15, -3.6], [.05, -4.2], [1.9, -4.6]]) { const b = P.blooms.filter(q => q.bud === 1)[Math.random() * 200 | 0], was = b.mask, n = loose.length, on = b.on, op = b.op; b.on = b.op = 1; letGo(P, b); b.mask = was; b.on = on; b.op = op; b.gone = 0; const q = loose[n]; q.p = [x + any(-.1, .1), .004, z + any(-.15, .15)]; q.v = [0, 0, 0]; q.w = [0, 0, 0]; q.wet = any(1, 12); q.t = 1; const t = any(-.5, .5) + (Math.random() < .5 ? PI : 0), y = [0, 1, 0], a = [Math.cos(t), 0, Math.sin(t)]; const B = facing(a, y); /* laid flat, face up */ const f = facing(q.y, q.n), F = new Float32Array([f[0], f[3], f[6], f[1], f[4], f[7], f[2], f[5], f[8]]); both(q.M, 0, new Float32Array(B), 0, F, 0); q.side = 1; } }
/* rain gathers at the lowest tip of a flower and drips */
const drips = []; let dripT = 0; function drip(dt, k) { dripT -= dt * k; if (dripT > 0 || drips.length > 24) return; dripT = any(.05, .22); const P = Math.random() < .6 ? PLANTS.mid : PLANTS.main, b = P.blooms[Math.random() * P.blooms.length | 0]; if (b.on > .8) drips.push({p: [b.pos[0] + P.off[0], b.pos[1] + P.off[1] - b.size * .7, b.pos[2] + P.off[2]], v: 0}); }
/* a dragonfly. It hangs in the air, darts, hangs again, and now and then sits down on a stone, a bud or a blade of grass */
const bug = {on: 0, p: [-.3, .5, -2.4], v: [0, 0, 0], a: 0, to: null, sit: 0, t: 2, stay: false, flap: 1};
function hover(dt, want) {
  bug.on += (want - bug.on) * (1 - Math.exp(-dt * .8)); if (bug.on < .02) return; bug.t -= dt;
  const seats = () => { const l = []; if (solid.stones > .9) for (const [c, r] of ROCKS.slice(0, 3)) l.push([c[0] + solid.sx, c[1] + r[1] * 1.08, c[2]]); if (solid.lotus > .9) l.push([LOTUS[2][0] + solid.lx, LOTUS[2][2] + .085, LOTUS[2][1]], [PADS[2][0] + solid.lx, .03, PADS[2][1]]); return l; };
  if (bug.t < 0) { const l = seats(); if (!bug.stay && l.length && Math.random() < .34) { bug.to = l[Math.random() * l.length | 0]; bug.stay = true; bug.t = any(7, 15); } else { bug.stay = false; bug.to = [solid.sx * .6 + any(-1.2, 1.1), any(.16, .62), any(-3.0, -1.7)]; bug.t = any(.9, 3.2); } }
  if (!bug.to) return; const d = sub(bug.to, bug.p), far = len(d), k = bug.stay ? 16 : 26, c = bug.stay ? 7.4 : 6.6; for (let a = 0; a < 3; a++) { bug.v[a] += (clamp(d[a], -.35, .35) * k - bug.v[a] * c) * dt; bug.p[a] += bug.v[a] * dt; } bug.sit += ((bug.stay && far < .012 ? 1 : 0) - bug.sit) * (1 - Math.exp(-dt * 6)); if (bug.sit < .5) bug.p[1] += Math.sin(wind.t * 5.1) * .0006; const sp = Math.hypot(bug.v[0], bug.v[2]); if (sp > .12) { let e = Math.atan2(-bug.v[2], bug.v[0]) - bug.a; e -= Math.round(e / TAU) * TAU; bug.a += e * (1 - Math.exp(-dt * 9)); }
}
let inside = null;
/* a hand on the branch: p is a place in the world, along the line of sight d. Everything near that line is pushed */
function touch(e, d, vx, vy, pluck) {
  let hit = 0; for (const k of ['main', 'left']) { const P = PLANTS[k]; if (!P || P.grown < .5) continue; const o = sub(e, P.off), near = p => { const q = sub(p, o), t = dot(q, d); return len(add(q, d, -t)); };
    for (const c of P.canes) for (let i = 1; i <= c.n; i++) { const l = near([c.p[i * 3], c.p[i * 3 + 1], c.p[i * 3 + 2]]); if (l < .16) { const f = (1 - l / .16) ** 2 * 5; c.push[i * 3] += vx * f; c.push[i * 3 + 1] += vy * f; c.push[i * 3 + 2] -= (Math.abs(vx) + Math.abs(vy)) * f * .3; } }
    const got = []; for (const b of P.blooms) { const l = near(b.pos); if (l < .075) { const f = (1 - l / .075) * 26; b.om[2] -= vx * f; b.om[0] += vy * f; b.w.om[2] -= vx * f * .12; b.w.om[0] += vy * f * .12; hit++; if (b.on > .9 && b.op > .75) got.push([l, b]); } }
    if (pluck && got.length) { got.sort((a, b) => a[0] - b[0]); let n = 1 + (Math.random() * 2 | 0); for (const [, b] of got) { if (n <= 0) break; if (letGo(P, b, .05)) n--; } }
  } return hit;
}

/* ---------- 3. drawing ---------- */
const VS = `#version 300 es
precision highp float;layout(location=0) in vec3 aP;layout(location=1) in vec3 aN;layout(location=2) in vec3 aG;layout(location=3) in vec2 aU;layout(location=4) in vec3 aX;layout(location=5) in vec4 i0;layout(location=6) in vec4 i1;layout(location=7) in vec4 i2;layout(location=8) in vec4 iT;layout(location=9) in vec4 iM;
uniform vec4 Cm,Pj,Nt[8],Bt;uniform vec2 Tm;uniform mat4 Lm;out vec3 vP,vN,vG;out vec2 vU;out vec3 vX;out vec4 vT;out vec2 vW;
uniform vec4 Fx;
void main(){float bit=aX.x<.5?exp2(aX.y):8.,mk=floor(iM.x);if(mod(floor(mk/bit),2.)<.5){gl_Position=vec4(3.,3.,3.,1.);vP=vN=vG=vX=vec3(0);vU=vW=vec2(0);vT=vec4(0);return;}
 float w=0.;for(int i=0;i<5;i++){float t=Nt[i].y,d=(iM.w-mix(.05,.95,Nt[i].x))*6.5;w+=exp(-d*d)*smoothstep(0.,.14,t)*exp(-t*1.5)*Nt[i].z;}vW.x=min(w,1.4)*Bt.z;
 /* a flower opens from a bud. Each note of the tune opens the ones it warms a little further */
 vec3 q=aP,n0=aN;if(aX.x<2.5||aX.x==7.||aX.x==9.){float o=clamp((iM.x-mk)/.9,0.,1.);o*=aX.x<2.5?.95+.13*vW.x:1.;float f=mix(aX.x>2.5?.24:.20,1.,o),g=mix(aX.x>2.5?1.12:1.08,1.,min(o,1.));q=vec3(q.x*f,q.y*g,q.z*f);n0=vec3(aN.x*g,aN.y*f,aN.z*g);}
 if(aX.x<.5||aX.x==3.||aX.x==7.)q+=aN*sin(Tm.x*(6.5+1.7*aX.y)+iM.y+aX.y*2.1+aX.z*1.5)*iM.z*aX.z*aX.z;
 vP=vec3(dot(i0.xyz,q)+i0.w,dot(i1.xyz,q)+i1.w,dot(i2.xyz,q)+i2.w);{vec3 a=cross(i1.xyz,i2.xyz),b=cross(i2.xyz,i0.xyz),c=cross(i0.xyz,i1.xyz);vN=vec3(dot(a,n0),dot(b,n0),dot(c,n0));}
 if(aX.x==10.){float b=(sin(Tm.x*1.5+vP.x*5.+aU.y*9.)*.55+.35*sin(Tm.x*2.7+vP.z*7.+aU.y*21.))*(.012+.045*Tm.y)+.05*Tm.y;b*=aX.z*aX.z*aU.y;vP.xz+=Fx.zw*b;vP.y-=b*b*1.5;}vG=aX.x>3.5?aG:vec3(dot(i0.xyz,aG),dot(i1.xyz,aG),dot(i2.xyz,aG));vU=aU;vX=aX;vT=iT;
#ifdef LIGHT
 gl_Position=Lm*vec4(vP,1.);vW.y=0.;
#else
 vec3 v=vec3(vP.x,vP.y*Pj.w,vP.z)-Cm.xyz;float d=-v.z;vW.y=d;gl_Position=vec4(v.x/Cm.w*Pj.x,(v.y/Cm.w+Pj.z*d)*Pj.y,(d*200.06-24.)/199.94,d);
#endif
}`;
const FS = `#version 300 es
precision highp float;precision highp sampler2DShadow;in vec3 vP,vN,vG;in vec2 vU;in vec3 vX;in vec4 vT;in vec2 vW;layout(location=0) out vec4 O;layout(location=1) out vec4 K;
uniform vec3 Ey,Sd,Sc,Up,Dn,Gl,Hz,Fl[5];uniform vec4 Fg,Fo,Pj;uniform float Fe,Sn;uniform vec2 Tm;uniform vec4 Fx;uniform sampler2D Vt;uniform sampler2DShadow Sh;uniform mat4 Lm;
/* Ey the eye   Sd towards the sun or moon, Sc its light   Up, Dn, Gl light from the sky, the water and the side of the sun   Hz the colour of distance
   Fl deep, light, throat, veins, edge   Fg haze, wet, snow, blur softness   Fo focus, lens, near lens, widest blur   Sn shadows on */
float h31(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);}
float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+1.),f.x),f.y),f.z);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);float a=dot(i,vec2(127.1,311.7));vec4 h=fract(sin(vec4(a,a+127.1,a+311.7,a+438.8))*43758.5453);return mix(mix(h.x,h.y,f.x),mix(h.z,h.w,f.x),f.y);}
/* light that has bounced off the ripples: a net of bright lines, always moving */
float web(vec2 p,float t){float a=n2(p+vec2(t*.31,t*.17)),b=n2(p*1.27+vec2(-t*.23,t*.29)+4.7);float w=max(1.-abs(a-b)*4.2,0.);return w*w*w*w;}
vec3 sky(vec3 n){vec3 c=mix(Dn,Up,smoothstep(-.7,.8,n.y));float s=dot(n,normalize(vec3(Sd.x,Sd.y*.5,Sd.z)))*.5+.5;return c+Gl*s*s;}
float lit(vec3 n){if(Sn<.5)return .62;vec4 q=Lm*vec4(vP+n*.0022,1.);vec3 s=q.xyz*.5+.5;if(s.x<.01||s.y<.01||s.x>.99||s.y>.99||s.z>1.)return .8;s.z-=.0016;float a=fract(52.9829*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))))*6.28,v=0.;mat2 r=mat2(cos(a),-sin(a),sin(a),cos(a))*.0019;v+=texture(Sh,vec3(s.xy+r*vec2(.0,.3),s.z));v+=texture(Sh,vec3(s.xy+r*vec2(.9,-.2),s.z));v+=texture(Sh,vec3(s.xy+r*vec2(-.8,.5),s.z));v+=texture(Sh,vec3(s.xy+r*vec2(.3,1.1),s.z));v+=texture(Sh,vec3(s.xy+r*vec2(-.4,-1.),s.z));return v*.2;}
void main(){float dry=1.,part=floor(vX.x+.5);if(part>3.5&&part<6.5||part==10.){dry=clamp((vP.y-.0025*n3(vec3(vP.xz*26.,Tm.x*.5)))/max(fwidth(vP.y),1e-5)+.5,0.,1.);if(dry<=0.)discard;}else if(vP.y<-.012)discard;vec3 N=normalize(vN),V=normalize(Ey-vP);if(Pj.w<0.&&vP.y<.002)discard;float f=dot(N,V)<0.?-1.:1.;vec3 c,k,n=N;float ao=vT.w,wet=Fg.y,gl=.035,ro=26.,thin=0.,vein=0.;vec3 tr=vec3(0),sun=Sc;vec4 bd=vec4(0);
 if(part<3.5&&part!=1.&&part!=2.||part==7.){vec3 G=normalize(vG-N*dot(vG,N)),B=cross(G,N);float leaf=part==3.?1.:0.;vec2 u=clamp(vU,.0,1.);if(vT.x>.5)u.x=1.-u.x;vec2 o=leaf>.5?vec2(0.,1.):vec2(step(.5,fract(vT.y*7.+vX.y*.37)),0.);vec4 m=texture(Vt,(u*.97+.015+o)*.5);vec2 g=m.rg*2.-1.;if(vT.x>.5)g.x=-g.x;n=normalize(N+(B*g.x+G*g.y)*(leaf>.5?.50:.36));vein=m.b;float t=vX.z;
  if(part>6.5){float t=vX.z,k0=smoothstep(.22,1.,t+(m.a-.5)*.25);c=mix(vec3(.94,.86,.82),vec3(.90,.22,.42),k0*(.42+.5*vT.x));c=mix(c,vec3(.86,.88,.55),smoothstep(.22,.0,t)*.5);c*=mix(.95,1.03,m.a);{float sx=(vU.x-.5)*2.,ln=abs(fract(sx*7.5/(.35+1.1*sqrt(max(t*(1.-t),0.)))+.5)-.5)*2.,lw=fwidth(vU.x)*26.;c=mix(c,c*vec3(.84,.56,.66),smoothstep(.30,.0,ln)*smoothstep(1.,.3,lw)*(.18+.42*t));c=mix(c,c*vec3(.90,.52,.64),smoothstep(.80,1.,t)*.7);}n=normalize(N+(B*g.x+G*g.y)*.05);thin=1.;tr=pow(c,vec3(1.12))*.92;ao*=f>0.?mix(.55,1.,smoothstep(.0,.6,t)):mix(.8,1.,t);gl=.035;ro=26.;sun=mix(Sc,vec3(dot(Sc,vec3(.3,.58,.12))),.25);}
  else if(leaf<.5){float hu=clamp(vT.x+(fract(vT.y*13.+vX.y*.41)-.5)*.45,0.,1.);c=mix(Fl[0],Fl[1],hu);c=mix(c,Fl[4],Fe*smoothstep(.25,.95,t+(m.a-.5)*.5+(abs(u.x-.5)-.2)*.9));float th=smoothstep(.40,.0,t+(m.a-.5)*.12);c=mix(c,Fl[2],th*.58);c=mix(c,c*Fl[3],vein*.62*(1.-.4*th));c*=mix(.74,1.10,vT.y)*mix(.86,1.12,m.a);c=mix(c,vec3(.86,.62,.42),max(vT.z,0.)*(.25+.5*m.a)*smoothstep(.2,1.,t));c=mix(c,mix(vec3(.34,.40,.09),c,.35+.4*t),max(-vT.z,0.)*.85);thin=1.;
   /* the hollow of the flower is dark, and what light is in there has been coloured by the petals */
   float deep=f>0.?mix(.34,1.,smoothstep(.02,.72,t)):mix(.62,1.,smoothstep(.0,.5,t));ao*=deep;tr=pow(c,vec3(1.22))*(1.-.46*vein);gl=.030;ro=22.;sun=mix(Sc,vec3(dot(Sc,vec3(.3,.58,.12))),.42)*mix(.50,1.,deep);}
  else{c=mix(vec3(.030,.090,.022),vec3(.120,.205,.042),vT.x);c*=mix(.8,1.15,m.a);c=mix(c,mix(vec3(.17,.045,.025),vec3(.26,.12,.035),u.y),vT.z*.75);c=mix(c,vec3(.34,.33,.07),smoothstep(.66,.80,n2(u*vec2(5.,7.)+vT.y*40.))*step(.72,vT.y)*.7);c=mix(c,c*1.5+vec3(.06,.08,.02),vein*.5);if(vU.y<.001)vein=0.;thin=.8;tr=vec3(.080,.170,.018)*(1.-.45*vein)*mix(.8,1.2,vT.y);ao*=mix(.6,1.,smoothstep(0.,.4,t));gl=.075;ro=38.;gl=.085;if(f<0.){c=c*1.25+.02;gl=.02;}}
  /* drops of dew or rain: each one a little lens, dark on the side of the light and bright on the other */
  if(Fx.x>.01&&f*(leaf>.5?1.:0.)>-.5){vec2 w=u*(leaf>.5?vec2(6.,9.):vec2(5.5,7.))*(part>6.5?.9:1.)+vT.y*17.+vX.y*5.,i=floor(w);float h=fract(sin(dot(i,vec2(41.3,289.1)))*45758.5),h1=fract(h*71.3),h2=fract(h*193.7);vec2 e=fract(w)-.5-(vec2(h1,h2)-.5)*.55;e.x*=.8;float r=.075+.21*h1*h1*h1,d=length(e)/r,sz=max(fwidth(w.x),fwidth(w.y));if(h<Fx.x*.80&&d<1.&&sz<.16)bd=vec4(normalize(N*sqrt(1.-d*d)*1.1+(B*e.x+G*e.y)/r),smoothstep(1.,.86,d)*smoothstep(.16,.06,sz));}
 }else if(part<1.5){c=mix(mix(Fl[0],Fl[1],.6)*.7+vec3(.07,.09,.03),vec3(.72,.60,.34),vU.y*.55);ao*=mix(.45,1.,vU.y);tr=c*.7;thin=.6;}
 else if(part<2.5){c=mix(vec3(.55,.42,.10),vec3(.95,.89,.68),smoothstep(.15,.6,vX.z));ao=mix(ao,1.,.5);tr=c*.7;thin=.5;}
 else if(part<4.5){vec3 bq=vec3(vN.xy*1.6,vU.y*150.);float b=n3(bq*vec3(1.6,1.6,1.)),l=n3(bq*vec3(1.,1.,.22)+7.);c=vG*(.62+.55*b)*(.75+.5*l);c=mix(c,vec3(.20,.17,.13),smoothstep(.62,.8,l)*.35);n=normalize(N+(vec3(b,n3(bq*1.6+9.),b)-.5)*.5);gl=.02;}
 else if(part<5.5){float b=n3(vP*24.),d=n3(vP*95.)*.6+n3(vP*210.)*.4;c=vG*(.62+.6*b)*(.72+.56*d);c=mix(c,vec3(.15,.12,.085),smoothstep(.5,.8,n3(vP*7.+3.))*.6);c=mix(c,vec3(.27,.27,.22),smoothstep(.70,.78,n3(vP*31.+9.))*smoothstep(.5,.7,n3(vP*5.+1.))*.5);float ms=smoothstep(.46,.66,n3(vP*9.+21.)*.75+n3(vP*48.)*.22+N.y*.22-.06)*smoothstep(.02,.07,vP.y);c=mix(c,mix(vec3(.035,.060,.012),vec3(.12,.165,.030),b*.6+d*.6),ms*.92);n=normalize(N+(vec3(n3(vP*60.),n3(vP*60.+7.),n3(vP*60.+15.))-.5)*.42+(vec3(n3(vP*190.),n3(vP*190.+7.),n3(vP*190.+15.))-.5)*(.25+.55*ms));float w=1.-smoothstep(.006,.040,vP.y+.014*(n3(vP*30.+2.)-.5));wet=max(wet,w);c*=mix(1.,.38,w);gl=.05;ro=18.;ao*=mix(.45,1.,smoothstep(-.01,.09,vP.y));}
 else if(part<6.5){c=vG;ao*=.85;if(vU.x>.5){gl=.5;ro=34.;wet=max(wet,.25);}}
 else if(part<8.5){float a=vU.x*6.2831853,q=vU.y,w=abs(fract(vU.x*21.)-.5)*2.,m=n3(vP*30.+vT.y*9.);float rib=smoothstep(.10/(q+.18)*.30,.0,(1.-w))*smoothstep(1.,.8,q)*smoothstep(.02,.12,q);c=mix(vec3(.028,.095,.048),vec3(.075,.20,.075),vT.x*.7+m*.5);c=mix(c,vec3(.15,.30,.12),rib*.6);c=mix(c,vec3(.20,.33,.16),smoothstep(.10,.03,q));c=mix(c,vec3(.24,.16,.05),smoothstep(.90,1.,q+.05*m)*.8);c=mix(c,vec3(.30,.26,.07),smoothstep(.70,.86,n3(vP*18.+vT.y*31.))*.5);if(f<0.)c=mix(c,vec3(.24,.07,.07),.6);n=normalize(N+(vec3(n3(vP*80.),.5,n3(vP*80.+5.))-.5)*.22+vec3(-sin(a),0.,cos(a))*rib*sign(fract(vU.x*21.)-.5)*-.25);gl=.07;ro=30.;thin=.35;tr=vec3(.08,.17,.03);ao=mix(.7,1.,smoothstep(0.,.3,q));
  if(Fx.x>.01){vec2 w=vP.xz*46.+vT.y*17.,i=floor(w);float h=fract(sin(dot(i,vec2(41.3,289.1)))*45758.5),h1=fract(h*71.3),h2=fract(h*193.7);vec2 e=fract(w)-.5-(vec2(h1,h2)-.5)*.5;float r=.08+.28*h1*h1,d=length(e)/r,sz=fwidth(w.x);if(h<Fx.x*.5&&d<1.&&sz<.35)bd=vec4(normalize(N*sqrt(1.-d*d)+vec3(e.x,0.,e.y)/r),smoothstep(1.,.84,d)*smoothstep(.35,.15,sz));}}
 else if(part<9.5){c=vG;ao*=mix(.7,1.,smoothstep(.0,.2,vX.z));tr=c*.6;thin=.4;}
 else if(part<10.5){float t=vX.z;c=mix(vec3(.040,.080,.022),vec3(.27,.23,.09),smoothstep(.35,1.,t)*.7+vT.x*.2);tr=c*vec3(.75,.80,.42);thin=.7;ao*=mix(.45,1.,smoothstep(0.,.35,t));gl=.05;n=normalize(N+cross(N,vec3(0,1,0))*(vU.x-.5)*.9);}
 else if(part<11.5){c=vec3(.6);wet=1.;gl=.6;}
 else if(part<12.5){c=vec3(.5,.55,.55);dry=vG.x*(.75+.9*pow(1.-abs(dot(N,V)),2.))*(vU.x>.94||vU.x<.05?1.8:1.);gl=.4;ro=40.;}
 else{c=vG;}
 n*=f;float nl=dot(n,Sd),L=lit(N*f);vec3 body=normalize(Fl[0]+Fl[1]+.02)*1.15;
 vec3 sh=thin>.9?mix(body*.26,vec3(1.),L):vec3(L);float fw=pow(max(dot(-V,Sd),0.),5.);vec3 aoc=pow(vec3(max(ao,.02)),1.-.55*c);
 k=c*(sky(n)*mix(1.,.72,thin)*aoc)+tr*thin*sky(-n)*.50*mix(ao,1.,.4);
 k+=sun*sh*(c*(max(nl,0.)*.62+.03*thin)+tr*thin*(max(-nl,0.)*.60+.05)*(.72+.75*fw));
 if(thin>.9)k+=c*c*(sun*.16*L+Up*.12)*(1.-ao);
 /* sunlight thrown up by the water, dancing on whatever hangs over it */
 if(Fg.w>.005){float up1=clamp(.55-n.y*.6,0.,1.)*exp(-max(vP.y,0.)*.9);k+=c*Sc*Fg.w*web(vP.xz*vec2(11.,8.)+vP.y*vec2(5.,9.)*Sd.xy,Tm.x)*up1*(1.+thin*.6);}
 vec3 H=normalize(Sd+V);float fr=.04+.96*pow(1.-max(dot(n,V),0.),5.);k+=Sc*L*gl*mix(1.,3.5,wet)*pow(max(dot(n,H),0.),mix(ro,120.,wet))*(1.+fr*4.);k+=sky(reflect(-V,n))*fr*mix(.10,.45,wet)*mix(ao,1.,.3);
 k*=mix(1.,.84,wet*(part<4.5?1.:0.));k*=1.+.55*vW.x*(part<2.5||part==7.?1.:.35);
 if(Fg.z>.01&&(part<6.5||part>6.5&&part<8.5||part==10.)){float s=smoothstep(.22,.72,N.y*f+(n3(part<3.5?vec3(vU*7.,vT.y*31.+vX.y*5.):vP*90.)-.5)*.5)*Fg.z*smoothstep(.0,part>7.5&&part<8.5?.006:.03,vP.y);k=mix(k,(sky(vec3(0,1,0))*.95+Sc*max(Sd.y,0.12)*L)*vec3(.92,.96,1.),s*.86);}
 if(bd.w>.001){vec3 b=normalize(bd.xyz)*f;float ed=pow(1.-max(dot(b,V),0.),2.2),li=dot(Up+Sc*.6,vec3(.3,.58,.12));vec3 thru=k*.66;thru=mix(thru,sky(vec3(Sd.x,.2,-1.))*.85+k*.45,smoothstep(.10,-.62,b.y)*.72);thru*=mix(1.,.50,ed);thru+=vec3(1.,.98,.95)*li*(smoothstep(.945,.985,dot(b,normalize(vec3(sign(Sd.x)*.42,.55,.72))))*1.5+smoothstep(.975,.99,dot(b,normalize(vec3(-sign(Sd.x)*.5,-.35,.8))))*.4);k=mix(k,thru,bd.w);}
 if(part>10.5&&part<11.5)k=mix(sky(-V),sky(vec3(0,1,0)),.4)*1.25;if(part>12.5)k=mix(c*sky(n)*.25,vec3(1.,.62,.24)*(.75+.2*sin(Tm.x*7.)*sin(Tm.x*3.1)),Fx.y);
 float m=max(k.r,max(k.g,k.b)),h=max(m-.46,0.),t=m>.46?.46+.44*(1.-exp(-h/.44)):m;k*=t/max(m,1e-4);k+=(dot(k,vec3(.3,.58,.12))*1.5-k)*clamp(h*.26,0.,.20);
 k=mix(k,Hz,1.-exp(-vW.y*Fg.x));float d=vW.y,co=(d>Fo.x?Fo.y:-Fo.z)*abs(d-Fo.x)/(d*Fo.x);dry=min(dry,1.);O=vec4(sqrt(clamp(k,0.,1.)),1.)*dry;K=vec4(clamp(co/Fo.w*.5+.5,.004,1.)*dry,0.,0.,dry);}`;
/* the picture of veins, drawn once by the graphics card: two petals, a leaf */
const VEINS = `#version 300 es
precision highp float;out vec4 O;uniform float Sz;
float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+1.),f.x),f.y);}
float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*ns(p);p=mat2(.8,.6,-.6,.8)*p*2.03+3.1;a*=.5;}return s;}
vec2 vor(vec2 p){vec2 i=floor(p),f=fract(p);float a=9.,b=9.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(x,y),o=vec2(h2(i+g),h2(i+g+37.));float d=length(g+o-f);if(d<a){b=a;a=d;}else b=min(b,d);}return vec2(a,b);}
float ve,mo;
float hi(vec2 q,float k){float leaf=step(1.5,k),s=(q.x-.5)*2.,y=q.y;float w1=fb(q*5.+k*7.)-.5,w2=fb(q*8.+k*3.+20.)-.5;float a=abs(s+.05*w1*(1.-leaf*.6));float mid=exp(-pow(a/(.020*(1.3-y)),2.));
 float nv=mix(6.5+k,8.,leaf),an=mix(.66,.42,leaf);float g=(y-an*pow(a+.001,.85)*(1.-.25*y))*nv+.55*w1+(s>0.?.5:0.);float d=abs(g-floor(g+.5));float fd=clamp(1.-a*.6,0.,1.)*clamp((1.-y)*3.+.2,0.,1.);float side=exp(-pow(d/(.050*(1.2-a*.6)),2.))*fd;
 vec2 qq=q+.03*vec2(w2,w1);vec2 v1=vor(qq*vec2(19.,22.)+k*11.),v2=vor(qq*vec2(43.,48.)+k*5.);float n1=exp(-pow((v1.y-v1.x)/.075,2.)),n2=exp(-pow((v2.y-v2.x)/.10,2.));
 ve=clamp(max(max(mid,side*.8),max(n1*mix(.34,.30,leaf),n2*mix(.13,.12,leaf))),0.,1.);mo=clamp(.5+(fb(q*3.+k*9.+4.)-.47)*1.3+(ns(q*70.)-.5)*.10,0.,1.);
 /* paper that has been folded into a bud and opened again: soft ridges, and little pillows between the veins */
 float r1=1.-abs(2.*ns(q*vec2(3.2,2.6)+k*5.+w1)-1.),r2=1.-abs(2.*ns(q*vec2(8.,6.)+k*9.+w2*1.5)-1.),r3=ns(q*22.+k);
 return mix(r1*r1*.090+r2*r2*.026+r3*.004,r1*.035,leaf)-(max(mid*1.4,side)*.013+n1*.0045+n2*.0014)*mix(1.,1.7,leaf)-v1.x*.006;}
void main(){vec2 t=gl_FragCoord.xy/Sz*2.,i=floor(t),q=(fract(t)-.015)/.97;float k=i.x+i.y*2.,e=.0022;float h=hi(q,k),v=ve,m=mo;vec2 g=vec2(hi(q+vec2(e,0.),k)-h,hi(q+vec2(0.,e),k)-h)/e;O=vec4(clamp(-g*vec2(.8,.8)*.8+.5,0.,1.),v,m);}`;
const FULL = `#version 300 es
in vec2 aP;void main(){gl_Position=vec4(aP,0.,1.);}`;
/* the lens: every spot is spread over a disc as wide as its distance from the focus asks for. What is sharp never leaks into what is soft. */
const LENS = `#version 300 es
precision highp float;uniform sampler2D A,B;uniform vec2 Rs;uniform vec4 Le;out vec4 O;
void main(){vec2 u=gl_FragCoord.xy/Rs;vec2 k=Le.x*vec2(Rs.y/Rs.x,1.)*(Rs.y>Rs.x?vec2(Rs.x/Rs.y):vec2(1.));float s=0.;for(int i=0;i<5;i++){vec2 o=i==4?vec2(0):vec2(i&1,i>>1)*2.-1.;s+=textureLod(A,u+o*k*.75,Le.w+1.5).a;}if(s<.002){O=vec4(0);return;}
 vec4 c=vec4(0);float t=0.;for(int i=0;i<TAPS;i++){float r=sqrt((float(i)+.5)/float(TAPS)),a=float(i)*2.39996;vec2 o=vec2(cos(a),sin(a))*r;vec4 q=textureLod(A,u+o*k,Le.w);if(q.a<.004){t+=1.;continue;}float co=abs(textureLod(B,u+o*k,Le.w).r/q.a*2.-1.)*Le.y;float w=smoothstep(r-.16,r+.04,co);c+=vec4(q.rgb*q.rgb/q.a,q.a)*w;t+=w*q.a+(1.-q.a);}
 c/=max(t,.001);O=vec4(sqrt(c.rgb*c.a),c.a);}`;
const SHADE = `#version 300 es
precision highp float;in vec3 vP;void main(){if(vP.y<-.05)discard;}`;
let broken = false; const kept = new WeakMap(), touchy = matchMedia('(pointer: coarse)').matches;
function kit(gl) {
  let k = kept.get(gl); if (k && k.up) return k; if (k) { if (k.par && k.all.some(o => !gl.getProgramParameter(o.p, k.par.COMPLETION_STATUS_KHR))) return null; } else {
  build(); k = {w: 0, h: 0, ok: true, up: false, all: [], par: gl.getExtension('KHR_parallel_shader_compile')}; kept.set(gl, k);
  const prog = (v, f, d = '') => { const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const h = gl.createShader(t); gl.shaderSource(h, s.replace('#version 300 es', '#version 300 es\n' + d)); gl.compileShader(h); gl.attachShader(p, h); p.sh = h; } gl.linkProgram(p); const o = {p, u: {}}; k.all.push(o); return o; };
  k.paint = prog(VS, FS); k.shade = prog(VS, SHADE, '#define LIGHT\n'); k.lens = prog(FULL, LENS, `#define TAPS ${touchy ? 26 : 34}\n`); k.veins = prog(FULL, VEINS); if (k.par) return null; }
  k.up = true; for (const o of k.all) { if (!gl.getProgramParameter(o.p, gl.LINK_STATUS)) { if (!gl.isContextLost()) console.error('The plant could not be drawn here.', gl.getShaderInfoLog(o.p.sh)); k.ok = false; return k; } const n = gl.getProgramParameter(o.p, gl.ACTIVE_UNIFORMS) || 0; for (let i = 0; i < n; i++) { const a = gl.getActiveUniform(o.p, i).name; o.u[a.replace('[0]', '')] = gl.getUniformLocation(o.p, a); } }
  const buf = (d, t = gl.ARRAY_BUFFER, m = gl.STATIC_DRAW) => { const b = gl.createBuffer(); gl.bindBuffer(t, b); gl.bufferData(t, d, m); return b; };
  const pts = b => { gl.bindBuffer(gl.ARRAY_BUFFER, b); [[0, 3, 0], [1, 3, 3], [2, 3, 6], [3, 2, 9], [4, 3, 11]].forEach(([l, n, o]) => { gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, n, gl.FLOAT, false, ST * 4, o * 4); }); }, each = b => { gl.bindBuffer(gl.ARRAY_BUFFER, b); for (let i = 0; i < 5; i++) { gl.enableVertexAttribArray(5 + i); gl.vertexAttribPointer(5 + i, 4, gl.FLOAT, false, IN * 4, i * 16); gl.vertexAttribDivisor(5 + i, 1); } };
  const thing = m => { gl.bindVertexArray(null); const v = buf(new Float32Array(m.v)), a = gl.createVertexArray(); gl.bindVertexArray(a); pts(v); buf(new Uint32Array(m.i), gl.ELEMENT_ARRAY_BUFFER); return {a, v, n: m.i.length}; };
  /* two sets: what is close and drawn finely, and what is far. Each kind of flower and leaf has its own list in each. */
  const shapes = [...geo.f, ...geo.l, ...geo.w]; k.set = {}; for (const [name, cap] of [['close', 64], ['far', 64]]) k.set[name] = shapes.map(s => ({d: new Float32Array(cap * IN), n: 0, b: gl.createBuffer()}));
  const LOD = ['xl', 'hi', 'lo'], meshes = shapes.map(s => Object.fromEntries(LOD.map(l => [l, [buf(new Float32Array(s[l].v)), new Uint32Array(s[l].i)]])));
  for (const name in k.set) k.set[name].forEach((g, i) => { for (const l of name === 'close' ? LOD : ['lo']) { const a = gl.createVertexArray(); gl.bindVertexArray(a); pts(meshes[i][l][0]); each(g.b); buf(meshes[i][l][1], gl.ELEMENT_ARRAY_BUFFER); g[l] = {a, n: meshes[i][l][1].length}; } });
  k.stones = thing(geo.stones); k.boat = thing(geo.boat); gl.bindVertexArray(null); k.wood = {b: gl.createBuffer(), e: gl.createBuffer(), a: gl.createVertexArray(), d: new Float32Array(26e3 * ST), i: new Uint32Array(150e3), v: 0, n: 0}; gl.bindVertexArray(k.wood.a); pts(k.wood.b); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, k.wood.e);
  k.tri = gl.createVertexArray(); gl.bindVertexArray(k.tri); buf(new Float32Array([-1, -1, 3, -1, -1, 3])); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); gl.bindVertexArray(null);
  k.tex = (w, h, f = gl.RGBA8, mips) => { const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE6); gl.bindTexture(gl.TEXTURE_2D, t); const [a, b] = {[gl.RGBA8]: [gl.RGBA, gl.UNSIGNED_BYTE], [gl.R8]: [gl.RED, gl.UNSIGNED_BYTE], [gl.DEPTH_COMPONENT24]: [gl.DEPTH_COMPONENT, gl.UNSIGNED_INT]}[f]; gl.texImage2D(gl.TEXTURE_2D, 0, f, w, h, 0, a, b, null); const q = f === gl.DEPTH_COMPONENT24; for (const [n, v] of [[gl.TEXTURE_MIN_FILTER, mips ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], ...(q ? [[gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE], [gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL]] : [])]) gl.texParameteri(gl.TEXTURE_2D, n, v); return t; };
  k.into = (list, depth) => { const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); list.forEach((t, i) => gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0 + i, gl.TEXTURE_2D, t, 0)); if (depth) gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, depth); gl.drawBuffers(list.map((_, i) => gl.COLOR_ATTACHMENT0 + i)); return f; };
  k.rb = (w, h, f, s) => { const r = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, r); if (s) gl.renderbufferStorageMultisample(gl.RENDERBUFFER, s, f, w, h); else gl.renderbufferStorage(gl.RENDERBUFFER, f, w, h); return r; };
  { const n = 1024; k.vt = k.tex(n, n, gl.RGBA8, true); const f = k.into([k.vt]); gl.viewport(0, 0, n, n); gl.useProgram(k.veins.p); gl.uniform1f(k.veins.u.Sz, n); gl.bindVertexArray(k.tri); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.bindTexture(gl.TEXTURE_2D, k.vt); gl.generateMipmap(gl.TEXTURE_2D); const a = gl.getExtension('EXT_texture_filter_anisotropic'); if (a) gl.texParameteri(gl.TEXTURE_2D, a.TEXTURE_MAX_ANISOTROPY_EXT, 4); gl.deleteFramebuffer(f); }
  { const n = k.sn = touchy ? 768 : 1024; k.st = k.tex(n, n, gl.DEPTH_COMPONENT24); k.sf = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, k.sf); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, k.st, 0); gl.drawBuffers([gl.NONE]); gl.readBuffer(gl.NONE); }
  gl.bindVertexArray(null); return k;
}
function room(gl, k, w, h) {   // the sheets to draw on, as big as the picture
  if (k.w === w && k.h === h) return; k.w = w; k.h = h; for (const t of k.ts || []) gl.deleteTexture(t); for (const f of k.fs || []) gl.deleteFramebuffer(f); for (const r of k.rs || []) gl.deleteRenderbuffer(r);
  const s = Math.min(touchy ? 2 : 4, gl.getParameter(gl.MAX_SAMPLES)), H = [Math.max(2, w >> 1), Math.max(2, h >> 1)], a = k.tex(w, h, gl.RGBA8, true), b = k.tex(w, h, gl.R8, true), c = k.tex(...H), m = k.tex(...H, gl.RGBA8, true); k.ts = [a, b, c, m]; k.H = H;
  k.rs = [k.rb(w, h, gl.RGBA8, s), k.rb(w, h, gl.R8, s), k.rb(w, h, gl.DEPTH_COMPONENT24, s), k.rb(...H, gl.DEPTH_COMPONENT16)];
  const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, k.rs[0]); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT1, gl.RENDERBUFFER, k.rs[1]); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, k.rs[2]); gl.drawBuffers([gl.COLOR_ATTACHMENT0, gl.COLOR_ATTACHMENT1]); if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) k.ok = false;
  k.fs = [f, k.into([a]), k.into([b]), k.into([c]), k.into([m], k.rs[3])];
}
/* every flower, leaf and stem, written out for this moment */
function put(g, M, p, s, off, hue, light, age, ao, mask, ph, amp, along, open = 1) { if ((g.n + 1) * IN > g.d.length) { const d = new Float32Array(g.d.length * 2); d.set(g.d); g.d = d; } const d = g.d, i = g.n++ * IN; d[i] = M[0] * s; d[i + 1] = M[1] * s; d[i + 2] = M[2] * s; d[i + 3] = p[0] + off[0]; d[i + 4] = M[3] * s; d[i + 5] = M[4] * s; d[i + 6] = M[5] * s; d[i + 7] = p[1] + off[1]; d[i + 8] = M[6] * s; d[i + 9] = M[7] * s; d[i + 10] = M[8] * s; d[i + 11] = p[2] + off[2]; d[i + 12] = hue; d[i + 13] = light; d[i + 14] = age; d[i + 15] = ao; d[i + 16] = mask + .9 * clamp(open); d[i + 17] = ph; d[i + 18] = amp; d[i + 19] = along; }
const NO = [0, 0, 0], AT = [0, 0, 0], S9 = new Float32Array(9), L9 = new Float32Array(9);
function stem(w, P, n, r0, r1, k, col, off, part = 4, shine = 0) {   // a round stem through n places
  const at = w.v; if (at + n * k > 26e3) return; let run = 0; for (let i = 0; i < n; i++) {
    const a = Math.min(i + 1, n - 1) * 3, b = Math.max(i - 1, 0) * 3; let x = P[a] - P[b], y = P[a + 1] - P[b + 1], z = P[a + 2] - P[b + 2], l = 1 / (Math.hypot(x, y, z) || 1); if (i) run += Math.hypot(P[i * 3] - P[b], P[i * 3 + 1] - P[b + 1], P[i * 3 + 2] - P[b + 2]); x *= l; y *= l; z *= l; let ux = y * .94 - z * .31, uy = z * .13 - x * .94, uz = x * .31 - y * .13; l = 1 / (Math.hypot(ux, uy, uz) || 1); ux *= l; uy *= l; uz *= l; const vx = y * uz - z * uy, vy = z * ux - x * uz, vz = x * uy - y * ux, r = mix(r0, r1, i / (n - 1));
    for (let q = 0; q < k; q++) { const t = q / k * TAU, c = Math.cos(t), s = Math.sin(t), nx = ux * c + vx * s, ny = uy * c + vy * s, nz = uz * c + vz * s, d = w.d, o = w.v++ * ST; d[o] = P[i * 3] + nx * r + off[0]; d[o + 1] = P[i * 3 + 1] + ny * r + off[1]; d[o + 2] = P[i * 3 + 2] + nz * r + off[2]; d[o + 3] = nx; d[o + 4] = ny; d[o + 5] = nz; d[o + 6] = col[0]; d[o + 7] = col[1]; d[o + 8] = col[2]; d[o + 9] = shine; d[o + 10] = run; d[o + 11] = part; d[o + 12] = 3; d[o + 13] = 0; }
  }
  for (let i = 0; i < n - 1; i++) for (let q = 0; q < k; q++) { const a = at + i * k + q, b = at + i * k + (q + 1) % k, e = w.i; let o = w.n; e[o++] = a; e[o++] = b; e[o++] = b + k; e[o++] = a; e[o++] = b + k; e[o++] = a + k; w.n = o; }
}
const LINE = new Float32Array(3 * 80), BARK = [.105, .060, .038], GREEN = [.10, .105, .035], PINK = [.15, .10, .05], PEDI = [.30, .075, .10], THORN = [.20, .075, .040], REED = [.075, .14, .045];
function gather(k, o) {
  const sees = (p, f) => { const z = o.cam[2] - p[2] - f[2]; if (z < .04) return false; const q = 1 / (z * o.tan), m = .09 * q + .05; return Math.abs((p[0] + f[0] - o.cam[0]) * q) < o.vw[0] + m && Math.abs((p[1] + f[1] - o.cam[1]) * q + o.hz) < o.vw[1] + m; };
  for (const n in k.set) for (const g of k.set[n]) g.n = 0; const w = k.wood; w.v = w.n = 0;
  const bend0 = o.focus < .75 ? 6 : 3; for (const [name, set, fine] of [['main', 'close', 1], ['left', 'close', 1], ['mid', 'far', 0]]) {
    const P = PLANTS[name], S = k.set[set]; if (P.grown < .002) continue; const amp = .010 + .05 * Math.min(1, wind.speed * .7);
    for (const b of P.blooms) { const g = clamp(b.out * 1.5 - .5), e = b.w.b; if (b.on < .02 || g < .02 || !sees(b.pos, P.off)) continue; const t = out(P, b.w.c, b.w.t), s = b.size * ease(b.on) * ease(g), q = AT; for (let i = 0; i < 3; i++) q[i] = e[i] + (b.pos[i] - e[i]) * t; put(S[b.k], b.M, q, s, P.off, b.hue, b.light, b.age, b.ao, b.mask, b.ph, amp, b.along, b.op); if (fine || b.rank < .6) { const L = LINE, m = fine ? bend0 : 2; for (let j = 0; j <= m; j++) for (let i = 0; i < 3; i++) { const u = j / m, s0 = e[i] + (b.w.e[i] - e[i]) * t; L[j * 3 + i] = s0 + (q[i] - s0) * u - (i === 1 ? .013 * t * u * (1 - u) : 0); } stem(w, L, m + 1, .0011, .0010, fine ? 5 : 3, b.bud < 1 ? GREEN : PEDI, P.off); } }
    for (const l of P.leaves) { const g = out(P, l.c, l.t + .02); if (g > .02 && sees(l.pos, P.off)) put(S[V + l.k], l.M, l.pos, l.size * ease(g), P.off, l.hue, l.light, l.young, l.ao, 15, l.ph, amp * 1.3, 0); }
    for (const t of P.twigs) { const L = LINE, g = out(P, t.c, t.t); if (g < .02) continue; const m = fine ? bend0 : 3; for (let i = 0; i <= m; i++) { const u = i / m * g, a = 2 * u * (1 - u), b = u * u, d = [t.dm[0] * a + t.d[0] * b, t.dm[1] * a + t.d[1] * b, t.dm[2] * a + t.d[2] * b]; carry(D3, t.b, t.M, d); L.set(D3, i * 3); } stem(w, L, m + 1, fine ? .0022 : .004, fine ? .0013 : .002, fine ? 5 : 3, PINK, P.off); }
    for (const c of P.canes) {
      const m = fine ? 3 : 2, L = LINE, p = c.p, G = clamp((P.grown * 1.14 - c.gs) / c.gl); if (G < .01) continue; let j = 0; for (let i = 0; i < c.n; i++) for (let q = 0; q < m; q++) { const t = q / m, a = Math.max(i - 1, 0) * 3, b = i * 3, d = b + 3, e = Math.min(i + 2, c.n) * 3; for (let x = 0; x < 3; x++) L[j++] = .5 * (2 * p[b + x] + (p[d + x] - p[a + x]) * t + (2 * p[a + x] - 5 * p[b + x] + 4 * p[d + x] - p[e + x]) * t * t + (3 * p[b + x] - p[a + x] - 3 * p[d + x] + p[e + x]) * t * t * t); } for (let x = 0; x < 3; x++) L[j++] = p[c.n * 3 + x];
      const all = j / 3 - 1, f = G * all, last = Math.min(all, Math.ceil(f)), u = f - (last - 1); if (u < 1) for (let x = 0; x < 3; x++) L[last * 3 + x] = mix(L[last * 3 - 3 + x], L[last * 3 + x], clamp(u)); stem(w, L, last + 1, c.r * (.45 + .55 * G), c.r * mix(.45 + .55 * G, .24, G), fine ? 8 : 5, BARK, P.off);
      if (fine) for (const h of c.thorns) { if (h.t > G - .06) continue; const k = clamp(Math.floor(h.t * c.n), 0, c.n - 1), M = c.M, i = k * 9; reach(c, h.t, D3); const X = c.X, dx = X[k * 3 + 3] - X[k * 3], dy = X[k * 3 + 4] - X[k * 3 + 1], dz = X[k * 3 + 5] - X[k * 3 + 2], l = 1 / Math.hypot(dx, dy, dz), n1 = norm(cross([dx, dy, dz], [.13, .31, .94])), n2 = cross(mul([dx, dy, dz], l), n1), o = add(add(mul(n1, Math.cos(h.a)), n2, Math.sin(h.a)), [dx, dy, dz], -l * .45), r0 = c.r * mix(1, .24, h.t), T = AT; carry(T, NO, M.subarray(i, i + 9), o); for (let x = 0; x < 3; x++) { L[x] = D3[x] + T[x] * r0 * .6; L[3 + x] = D3[x] + T[x] * (r0 + h.l * .6); L[6 + x] = D3[x] + T[x] * (r0 + h.l) - (x === 1 ? h.l * .18 : 0); } stem(w, L, 3, c.r * .22, .0001, 4, THORN, P.off); }
    }
  }
  if (o.lotus > .02) {
    const W = V + LV, S = k.set.close, e = ease(o.lotus), t = wind.t; PADS.forEach(([x, z, r, a, ], i) => { turn(E9, .02 * Math.sin(t * .8 + i), a + .05 * Math.sin(t * .11 + i * 2), .02 * Math.sin(t * .7 + i * 1.7)); put(S[W + 1 + i % 2], E9, [x + o.lotusX + .006 * Math.sin(t * .23 + i * 2), .002 + .0012 * Math.sin(t * 1.1 + i) - (1 - e) * .05, z], r * (.4 + .6 * e), NO, (i * .37) % 1, (i * .61) % 1, 0, 1, 15, i, 0, 2); });
    LOTUS.forEach(([x, z, y, r, op], i) => { const s1 = .035 * wind.speed + .012, lx = Math.sin(t * 1.1 + i * 2) * s1 + wind.x * wind.speed * .03, lz = Math.cos(t * .9 + i) * s1 * .7, L = LINE, X = x + o.lotusX, Y = y * e; turn(E9, lz * 3 + .10 * (i - 1), i * 1.3, -lx * 3 + .06); const T = [X + lx * Y * 2.4, Y, z + lz * Y * 2.4]; L.set([X, -.03, z, mix(X, T[0], .3), Y * .5, mix(z, T[2], .3), ...T]); stem(w, L, 3, .0040, .0034, 6, REED, NO); put(S[W], E9, T, r * (.3 + .7 * e), NO, .5 + .25 * i, .7, 0, 1, 15, i * 3, .006, .4 + .2 * i, op * mix(.10, 1, o.awake)); });
  }
  if (o.grass > .02) GRASS.forEach(([x, z, h, a, kind], i) => { turn(E9, 0, a, 0); put(k.set.close[V + LV + 3 + kind], E9, [x + o.stoneX, -.02 - (1 - ease(o.grass)) * h, z], h, NO, .2 + .25 * i, .5, 0, 1, 15, i * 2, 0, 2); });
  if (bug.on > .03) insect(w);
  for (const q of drips) { const L = LINE; L.set([q.p[0], q.p[1] + .004 - q.v * .010, q.p[2], q.p[0], q.p[1], q.p[2], q.p[0], q.p[1] - .003, q.p[2]]); stem(w, L, 3, .0004, .0013, 5, [.5, .5, .5], NO, 11); }
  /* once it lets go, a petal opens out: flatter and slimmer than it was on the flower. Folded, and seen low across the water, it could look like a heart */
  for (const q of loose) { const e = ease(clamp(q.t / .7)), a = -.40 * e, b = -.64 * e, n = q.n, x = cross(q.y, n), p = [0, 0, 0]; for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) S9[i * 3 + j] = (i === j ? 1 : 0) + a * x[i] * x[j] + b * n[i] * n[j]; both(L9, 0, q.M, 0, S9, 0); carry(p, q.p, L9, mul(q.c, -1)); put(k.set[q.p[2] < -3.4 ? 'far' : 'close'][q.k], L9, p, q.size, NO, q.hue, q.light, q.age, 1, q.mask, q.ph, .02, 2); }
  if (o.birds) flock(w, o.birds);
}
/* the dragonfly's body, and its wings drawn twice, up and down, as the eye sees them when they beat */
function insect(w) {
  const c = Math.cos(bug.a), s = -Math.sin(bug.a), g = .82 * bug.on, tip = bug.sit * .05 - .12 * (1 - bug.sit) * clamp(Math.hypot(bug.v[0], bug.v[2]) * 2), P = (x, y, z) => { const X = x * g, Y = y * g + x * g * tip, Z = z * g; return [bug.p[0] + X * c - Z * s, bug.p[1] + Y + .004, bug.p[2] + X * s + Z * c]; }, L = LINE, line = (l, r0, r1, col, k = 6) => { l.forEach((q, i) => L.set(P(...q), i * 3)); stem(w, L, l.length, r0 * g, r1 * g, k, col, NO, 6, 1); };
  line([[.017, .002, 0], [.013, .003, 0], [.010, .003, 0]], .0030, .0034, [.05, .012, .015]); line([[.010, .002, 0], [.004, .004, 0], [-.003, .003, 0]], .0030, .0044, [.015, .17, .20]); line([[-.002, .003, 0], [-.012, .003, 0], [-.026, .003, 0], [-.042, .001, 0], [-.052, 0, 0]], .0026, .0014, [.012, .20, .27]);
  const beat = 1 - bug.sit, d = w.d; for (const up of beat > .3 ? [.55, -.18] : [.02 + .02 * Math.sin(wind.t * 1.3)]) for (const [x0, sw, l] of [[.006, .004, .036], [.000, -.010, .034]]) for (const m of [-1, 1]) { const at = w.v; if (at + 6 > 26e3) return; const Q = (q, wd) => P(x0 + sw * q + wd, .0045 + l * q * up * .6, m * (.002 + l * q)), pts = [Q(0, .0015), Q(0, -.002), Q(.45, .0035), Q(.45, -.0058), Q(.97, .0012), Q(.92, -.0045)]; pts.forEach((p, i) => { const o = w.v++ * ST; d.set(p, o); d[o + 3] = 0; d[o + 4] = 1; d[o + 5] = 0; d[o + 6] = d[o + 7] = d[o + 8] = beat > .3 ? .16 : .30; d[o + 9] = i & 1; d[o + 10] = (i >> 1) / 2; d[o + 11] = 12; d[o + 12] = 3; d[o + 13] = 0; }); for (const q of [0, 2]) for (const e of [q, q + 1, q + 3, q, q + 3, q + 2]) w.i[w.n++] = at + e; }
}
/* a few birds far out over the water, each beating its wings a little behind the one in front, gliding in between */
function flock(w, b) { for (const q of b) { const c = Math.cos(q.a), s = Math.sin(q.a), f = q.f, z = q.z, at = w.v, d = w.d; if (at + 14 > 26e3) return; const m = .16 * f + .05, e = .40 * f - .05, P = [[.36, .01, 0], [-.36, .02, .05], [-.36, .02, -.05], [.12, .03, .05], [-.10, .03, .05], [.12, .03, -.05], [-.10, .03, -.05], [.17, m, .44], [.02, m, .44], [.17, m, -.44], [.02, m, -.44], [-.06, e, 1.02], [-.06, e, -1.02], [0, -.07, 0]]; for (const [x, y, u] of P) { const o = w.v++ * ST; d[o] = q.x + (x * c - u * s) * z; d[o + 1] = q.y + y * z; d[o + 2] = q.d + (x * s + u * c) * z; d[o + 3] = 0; d[o + 4] = 1; d[o + 5] = 0; d[o + 6] = d[o + 7] = d[o + 8] = .035; d[o + 9] = d[o + 10] = 0; d[o + 11] = 6; d[o + 12] = 3; d[o + 13] = 0; } for (const [x, y, u] of [[0, 3, 5], [3, 4, 6], [3, 6, 5], [4, 1, 2], [4, 2, 6], [3, 7, 8], [3, 8, 4], [7, 11, 8], [5, 9, 10], [5, 10, 6], [9, 12, 10], [0, 13, 1]]) { w.i[w.n++] = at + x; w.i[w.n++] = at + y; w.i[w.n++] = at + u; } } }
function light(d, c, r) { const f = mul(d, -1), s = norm(cross(Math.abs(f[1]) > .95 ? [1, 0, 0] : [0, 1, 0], f)), u = cross(f, s), z = r * 2; return new Float32Array([s[0] / r, u[0] / r, f[0] / z, 0, s[1] / r, u[1] / r, f[1] / z, 0, s[2] / r, u[2] / r, f[2] / z, 0, -dot(s, c) / r, -dot(u, c) / r, -dot(f, c) / z, 1]); }
/* e: the eye, the lens, the light and the colours, from garden.js. Gives back the pictures it made. */
function draw(gl, e) {
  const k = kit(gl); if (!k || !k.ok) { broken = !!k; return null; } const w = gl.canvas.width, h = gl.canvas.height; room(gl, k, w, h); if (!k.ok) { broken = true; return null; } gather(k, e);
  gl.bindVertexArray(null); for (const n in k.set) for (const g of k.set[n]) if (g.n) { gl.bindBuffer(gl.ARRAY_BUFFER, g.b); gl.bufferData(gl.ARRAY_BUFFER, g.d.subarray(0, g.n * IN), gl.DYNAMIC_DRAW); } { const o = k.wood; gl.bindBuffer(gl.ARRAY_BUFFER, o.b); gl.bufferData(gl.ARRAY_BUFFER, o.d.subarray(0, o.v * ST), gl.DYNAMIC_DRAW); gl.bindVertexArray(o.a); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, o.i.subarray(0, o.n), gl.DYNAMIC_DRAW); }
  const one = (m, a = 1, x = 0, y = 0, z = 0, b = 0, r = 0) => { const c = Math.cos(b), s = Math.sin(b); gl.vertexAttrib4f(5, a * c, 0, a * s, x); gl.vertexAttrib4f(6, r, a, 0, y); gl.vertexAttrib4f(7, -a * s, 0, a * c, z); gl.vertexAttrib4f(8, .5, .5, 0, 1); gl.vertexAttrib4f(9, 15, 0, 0, 2); gl.bindVertexArray(m.a); gl.drawElements(gl.TRIANGLES, m.n, gl.UNSIGNED_INT, 0); };
  const many = (set, l) => { for (const g of k.set[set]) if (g.n) { gl.bindVertexArray(g[l].a); gl.drawElementsInstanced(gl.TRIANGLES, g[l].n, gl.UNSIGNED_INT, 0, g.n); } };
  const some = l => { for (const g of k.set.close.slice(V + LV)) if (g.n) { gl.bindVertexArray(g[l].a); gl.drawElementsInstanced(gl.TRIANGLES, g[l].n, gl.UNSIGNED_INT, 0, g.n); } };   // only what stands in the water
  const things = () => { if (e.stones > .01) one(k.stones, 1, e.stoneX, -.4 * (1 - e.stones), 0); if (e.boat > .01) one(k.boat, 1, e.boatAt[0], e.boatAt[1], e.boatAt[2], e.boatAt[3], .012 * Math.sin(e.t * .9)); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); one(k.wood); gl.blendFunc(gl.ONE, gl.ONE); gl.disable(gl.BLEND); };
  gl.disable(gl.BLEND); gl.disable(gl.CULL_FACE); gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.depthMask(true); gl.clearDepth(1); gl.clearColor(0, 0, 0, 0);
  /* shadows of the near branches on themselves */
  const P = PLANTS.main, Q = PLANTS.left, c = add(add(P.tip, P.off), [0, 0, 0]), both2 = Q.grown > .05, mid = both2 ? mul(add(c, add(Q.tip, Q.off)), .5) : c, L = light(e.sd, mid, both2 ? 1.5 : .95); const s = k.shade; gl.useProgram(s.p); gl.uniformMatrix4fv(s.u.Lm, false, L); if (s.u.Tm) gl.uniform2f(s.u.Tm, e.t, 0); gl.bindFramebuffer(gl.FRAMEBUFFER, k.sf); gl.viewport(0, 0, k.sn, k.sn); gl.clear(gl.DEPTH_BUFFER_BIT); gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(1.5, 2); many('close', 'lo'); one(k.wood); gl.disable(gl.POLYGON_OFFSET_FILL);
  const p = k.paint, u = p.u; gl.useProgram(p.p); gl.activeTexture(gl.TEXTURE6); gl.bindTexture(gl.TEXTURE_2D, k.vt); gl.uniform1i(u.Vt, 6); gl.activeTexture(gl.TEXTURE7); gl.bindTexture(gl.TEXTURE_2D, k.st); gl.uniform1i(u.Sh, 7); gl.uniformMatrix4fv(u.Lm, false, L); const v3 = (n, a) => gl.uniform3f(u[n], ...a), m = Math.min(w, h); v3('Sd', e.sd); v3('Sc', e.sc); v3('Up', e.up); v3('Dn', e.dn); v3('Gl', e.gl); v3('Hz', e.haze); gl.uniform3fv(u.Fl, e.fl.flat()); gl.uniform1f(u.Fe, e.edge); gl.uniform4f(u.Fg, e.fog, e.wet, e.snow, e.dance); gl.uniform4f(u.Fx, e.drops, e.lantern, wind.x, wind.z); gl.uniform2f(u.Tm, e.t, wind.speed); window.SCENES.send(gl, u); gl.uniform4f(u.Cm, ...e.cam, e.tan);
  const eye = (mirror, sn, z) => { gl.uniform4f(u.Pj, m / w, m / h, e.hz, mirror); gl.uniform3f(u.Ey, e.cam[0], e.cam[1] * mirror, e.cam[2]); gl.uniform1f(u.Sn, sn); gl.uniform4f(u.Fo, e.focus, e.lens / e.tan, e.lensNear / e.tan, z); };
  /* the plant upside down, for the water */
  gl.bindFramebuffer(gl.FRAMEBUFFER, k.fs[4]); gl.viewport(0, 0, ...k.H); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); eye(-1, 0, .05); many('far', 'lo'); if (e.whole) many('close', 'lo'); else some('lo'); things(); gl.activeTexture(gl.TEXTURE8); gl.bindTexture(gl.TEXTURE_2D, k.ts[3]); gl.generateMipmap(gl.TEXTURE_2D);
  /* the picture itself */
  const zm = clamp(e.lens / e.tan * 1.1 / e.focus, .004, .07); gl.bindFramebuffer(gl.FRAMEBUFFER, k.fs[0]); gl.viewport(0, 0, w, h); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); eye(1, 1, zm); many('close', e.lite ? 'lo' : e.focus < .75 ? 'xl' : 'hi'); eye(1, 0, zm); many('far', 'lo'); eye(1, 1, zm); things();
  gl.bindFramebuffer(gl.READ_FRAMEBUFFER, k.fs[0]); for (const i of [0, 1]) { gl.readBuffer(gl.COLOR_ATTACHMENT0 + i); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, k.fs[1 + i]); gl.blitFramebuffer(0, 0, w, h, 0, 0, w, h, gl.COLOR_BUFFER_BIT, gl.NEAREST); } if (gl.invalidateFramebuffer) gl.invalidateFramebuffer(gl.READ_FRAMEBUFFER, [gl.COLOR_ATTACHMENT0, gl.COLOR_ATTACHMENT1, gl.DEPTH_ATTACHMENT]); for (const i of [0, 1]) { gl.activeTexture(gl.TEXTURE8); gl.bindTexture(gl.TEXTURE_2D, k.ts[i]); gl.generateMipmap(gl.TEXTURE_2D); }
  /* the lens */
  gl.disable(gl.DEPTH_TEST); const l = k.lens; gl.useProgram(l.p); gl.bindVertexArray(k.tri); gl.uniform1i(l.u.A, 8); gl.uniform1i(l.u.B, 9); const blur = (f, size, a, b, r, full) => { gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.viewport(0, 0, ...size); gl.activeTexture(gl.TEXTURE8); gl.bindTexture(gl.TEXTURE_2D, a); gl.activeTexture(gl.TEXTURE9); gl.bindTexture(gl.TEXTURE_2D, b); gl.uniform2f(l.u.Rs, ...size); gl.uniform4f(l.u.Le, r * .5, 1, 0, clamp(Math.log2(r * .5 * full / 5.2), 0, 5)); gl.drawArrays(gl.TRIANGLES, 0, 3); };
  blur(k.fs[3], k.H, k.ts[0], k.ts[1], zm, m);
  gl.bindVertexArray(null); return {sharp: k.ts[0], far: k.ts[1], soft: k.ts[2], mirror: k.ts[3], widest: zm};
}
return {step, draw, touch, build, ring, rings, wind, gust, loose, PLANTS, ROCKS, PADS, solid, hover, bug, watch: f => { inside = f; }, listen: f => { heard = f; }, get broken() { return broken; }, forget: gl => kept.delete(gl)};
})();
