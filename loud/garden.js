/* © 2026 Aminur (github.com/aminurar57). All rights reserved. See LICENSE. */
/* garden.js: the Bougainvillea scene. The sky, the hills, the water, the weather and the light, and where the eye stands.
   The plant itself, the stones, the boat and the birds are real shapes in the same space: bloom.js grows, moves and draws them.
   The music only touches things lightly: the glow round the sun breathes with the bass, the water glints with the high notes,
   each note of the tune warms a few flowers and leaves one small ring on the water, the branch nods with the beat, and now and then a petal lets go on the first beat of a bar. */
window.GARDEN = (() => {
'use strict';
const base = document.currentScript ? document.currentScript.src : location.href, BL = window.BLOOM, mixN = (a, b, t) => a + (b - a) * t, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), ease = t => t * t * (3 - 2 * t), any = (a, b) => a + Math.random() * (b - a);
/* an hour of the day (0 to 24); -1 lets the day pass slowly, -2 follows the clock. New ones go at the end, because people's choices are kept by number */
const TIMES = [['Sunset', 17.35], ['Sunrise', 6.65], ['Day', 11], ['Moonlight', 22.4], ['A slow day', -1], ['Golden hour', 16.75], ['Blue hour', 19.0], ['Right now', -2]];
/* cloud, mist, rain, snow, wind */
const WEATHER = [['Clear', [.2, 0, 0, 0, .25]], ['Clouds', [.85, .05, 0, 0, .3]], ['Mist', [.25, 1, 0, 0, .1]], ['Rain', [.75, .4, 1, 0, .35]], ['Snow', [.55, .45, 0, 1, .2]], ['Breeze', [.4, 0, 0, 0, 1]]];
/* the flowers. A swatch, then deep, light, throat, what the veins do to the colour, the edge, and how far the edge comes in. All of them are kinds people grow */
const FLOWERS = [['Magenta', '#d81f78', [.70, .018, .30], [.93, .115, .36], [.97, .52, .50], [.50, .16, .42]], ['White', '#f4f0e6', [.80, .78, .68], [.93, .92, .86], [.72, .82, .48], [.80, .86, .62]], ['Coral', '#ef6a4c', [.80, .085, .075], [.96, .27, .13], [.98, .62, .34], [.62, .22, .20]], ['Purple', '#8e3bb4', [.27, .025, .44], [.50, .10, .62], [.82, .52, .74], [.42, .18, .62]], ['Gold', '#eda32c', [.84, .27, .022], [.97, .50, .075], [.98, .76, .32], [.72, .36, .12]], ['Blush', '#f3a9c4', [.86, .80, .76], [.95, .90, .86], [.80, .84, .56], [.86, .52, .64], [.86, .10, .34], .92], ['Crimson', '#b3122d', [.46, .006, .030], [.76, .030, .060], [.94, .34, .22], [.40, .08, .16]], ['Peach', '#f7b58c', [.92, .38, .22], [.98, .60, .40], [.98, .80, .55], [.80, .44, .36], [.95, .28, .30], .35]];
/* where you stand */
const VIEWS = ['Under the branch', 'Close up', 'Far away', 'Between two branches'];
/* what else is there: a name, and whether it is there to begin with */
const EXTRAS = [['Boat', 1], ['Stones', 1], ['Birds', 1], ['Shooting stars', 1], ['Fireflies', 0], ['Lamps on the water', 0]], MOONS = ['Full', 'Half', 'Crescent'], ALL = EXTRAS.reduce((s, e, i) => s | e[1] << i, 0);
/* whole pictures, one tap each: time, weather, flower, view, extras, then wind, petals, blur and ripples */
const LOOKS = [['The usual', {}], ['Golden evening', {time: 5, gcol: 4, gwith: 7}], ['First light', {time: 1, weather: 2, gcol: 7, gwith: 3, gwater: 25}], ['Moon garden', {time: 3, gcol: 1, gwith: 57, gmoon: 0, gwater: 30}], ['Monsoon', {time: 2, weather: 3, gcol: 0, gwith: 3, gwind: 70}], ['First snow', {time: 6, weather: 4, gcol: 6, gwith: 3}], ['Petal wind', {time: 0, weather: 5, gcol: 5, gview: 2, gfall: 100, gwith: 7}], ['Lamp evening', {time: 6, gcol: 2, gview: 3, gwith: 35, gwater: 25}]];
/* what every choice is until someone changes it. The numbers go from 0 to 100, and 50 is how it was planned */
const START = {time: 0, weather: 0, gview: 0, gcol: 0, gwith: ALL, gmoon: 0, gwind: 50, gfall: 40, gfull: 80, gblur: 40, gdrift: 50, gwater: 50};
/* hour, then the sky from the horizon up in five steps, the sun, its glow, and last the light of the sky and of the sun on the flowers */
const KEYS = [
  [0, '#56648e', '#3f4d7c', '#2b3766', '#1b2550', '#101735', '#dfe6ff', '#7f97d2', [.10, .12, .22], [.34, .42, .66]],
  [4.4, '#5f658f', '#46507e', '#303a69', '#1e2853', '#121a3a', '#dfe6ff', '#7f97d2', [.11, .13, .23], [.30, .36, .58]],
  [5.5, '#e6a698', '#a87f9c', '#6d6a99', '#435081', '#263361', '#ffd9b0', '#ff9a78', [.22, .22, .34], [.40, .28, .32]],
  [6.65, '#ffe3c8', '#fac6b0', '#e0aeb9', '#a9add3', '#6c97cc', '#fff0c8', '#ffba80', [.38, .37, .47], [1.12, .80, .60]],
  [8.6, '#f6efdf', '#dfe3e2', '#b9d3e2', '#8bb8d8', '#6199c6', '#fffbea', '#ffeccb', [.62, .64, .70], [1.0, .90, .74]],
  [15, '#eef1ea', '#d3e4e8', '#abcfe2', '#7fb3d5', '#5794c3', '#fffdf2', '#fff3da', [.66, .69, .75], [.98, .91, .78]],
  [16.4, '#ffe0b4', '#f8c39f', '#d3a5a8', '#9690b0', '#5f739f', '#fff0c4', '#ffb878', [.40, .37, .45], [1.18, .84, .60]],
  [17.35, '#ffc08f', '#ee9a80', '#bb7c93', '#75698f', '#434a74', '#ffe2a8', '#ff9a5a', [.255, .23, .357], [1.15, .736, .53]],
  [18.3, '#f39a78', '#c57482', '#875f8c', '#4d4c7d', '#2a315d', '#ffb27a', '#ff7d5c', [.19, .175, .30], [.62, .34, .34]],
  [19.4, '#8d7396', '#665c8c', '#434877', '#28315f', '#161e42', '#dfe6ff', '#8f8fc8', [.13, .135, .24], [.28, .30, .48]],
  [20.8, '#56648e', '#3f4d7c', '#2b3766', '#1b2550', '#101735', '#dfe6ff', '#7f97d2', [.10, .12, .22], [.34, .42, .66]],
  [24, '#56648e', '#3f4d7c', '#2b3766', '#1b2550', '#101735', '#dfe6ff', '#7f97d2', [.10, .12, .22], [.34, .42, .66]]].map(k => k.map(v => typeof v === 'string' ? [1, 3, 5].map(i => (parseInt(v.slice(i, i + 2), 16) / 255) ** 2.2) : v));
const mix3 = (a, b, t) => a.map((v, i) => mixN(v, b[i], t));
function skyAt(h) { let i = 0; while (i < KEYS.length - 2 && KEYS[i + 1][0] <= h) i++; const a = KEYS[i], b = KEYS[i + 1], t = ease(clamp((h - a[0]) / (b[0] - a[0]))); return a.map((v, j) => Array.isArray(v) ? mix3(v, b[j], t) : v); }


/* ---------- what changes from moment to moment ---------- */
const TAN = .42, HOMEY = .34;   // how wide the lens sees, and how far above the water it is
const st = {px: 0, py: 0, tx: 0, ty: 0, hour: 17.35, w: [...WEATHER[0][1]], breath: .3, glint: .3, light: 0, drift: 0, t: any(0, 400), shown: 0, seen: 0, view: null, cam: [0, HOMEY, 0], focus: 1, hz: -.42, sx: -.62, near: 1, left: 0, aim: null, blur: .4, ripple: 1, move: 1, col: null, extra: EXTRAS.map(e => e[1]), moon: [0, 0, 1], birds: [], birdT: 9, star: null, starT: 12, flies: Array.from({length: 11}, (_, i) => ({a: i * 2.4, r: Math.random(), k: Math.random()})), lamps: [[.30, -2.55], [-.12, -3.75], [.95, -4.4], [-.95, -5.7], [1.5, -7], [-2.6, -8.4]].map(([x, z], i) => ({x, z, p: i * 1.7})), fall: .4, full: .8, side: 0, inset: 0, lag: 0, lite: false};
const near1 = (dt, k) => 1 - Math.exp(-dt * k);
/* the picture leans a little with the pointer, near things more than far ones, because the eye really moves. A quick hand through the branch pushes it. */
let hand = null; const spot = (e, m = Math.min(innerWidth, innerHeight)) => [(e.clientX * 2 - innerWidth) / m, (innerHeight - e.clientY * 2) / m];
addEventListener('pointermove', e => { if (e.pointerType !== 'touch') { st.tx = e.clientX / innerWidth * 2 - 1; st.ty = 1 - e.clientY / innerHeight * 2; } if (!BL || performance.now() - st.seen > 200 || e.target.id !== 'cv') return; const [x, y] = spot(e), now = performance.now(); if (hand && now - hand[2] < 120) { const dt = Math.max(.008, (now - hand[2]) / 1000), v = k => clamp(k / dt * .10, -.5, .5); BL.touch(st.cam, ray(x, y), v(x - hand[0]), v(y - hand[1]), false); } hand = [x, y, now]; }, {passive: true});
const ray = (x, y) => { const v = [x * TAN, (y - st.hz) * TAN, -1], l = Math.hypot(...v); return v.map(a => a / l); }, onWater = (x, y) => { const z = st.cam[1] / ((st.hz - y) * TAN); return [st.cam[0] + x * TAN * z, st.cam[2] - z]; };
/* touch the flowers and a petal or two let go. Touch the water and it answers with a ring, right where you touched it */
function touch(x, y) { if (!BL) return; const hit = BL.touch(st.cam, ray(x, y), any(-.25, .25), .22, true); if (!hit && y < st.hz - .02) { const [a, b] = onWater(x, y); if (b > -40) BL.ring(a, b, 1.5); } }

/* where the eye goes for each view, for this shape of screen */
function stand(v, X0, Y, tall) {   // an open options panel covers the right side, so the branch makes room
  const X = X0 - st.inset;
  const P = BL.PLANTS, z0 = mixN(1, .92, tall), hz = mixN(-.42, -.58, tall), top = HOMEY + (Y - hz) * TAN * z0; P.main.off = [X * TAN * z0 - .06 * tall, Math.min(top - .02, HOMEY + 1.0), -z0]; P.mid.off = [X * TAN * 4.9 - mixN(.95, .25, tall), 0, -5.1]; P.near.off = [X * TAN * .46 - .035, HOMEY + (Math.min(Y, 1.5) - hz) * TAN * .46 - .035, -.46]; P.left.off = [-X * TAN * 1.08 + mixN(.10, -.02, tall), Math.min(top + .02, HOMEY + 1.05) - .40 * tall, -1.10]; 
  const t = P.main.focus || (P.main.focus = P.main.blooms.filter(b => b.w.c === P.main.canes[0]).sort((a, b) => b.w.t - a.w.t).slice(0, 26).reduce((s, b, i, l) => s.map((q, j) => q + b.at[j] / l.length), [0, 0, 0])), T = t.map((q, j) => q + P.main.off[j]);
  if (v === 1) { const d = .47, hz1 = mixN(-.40, -.55, tall), px = mixN(.42, .10, tall) - st.inset * .8, py = mixN(.10, .30, tall); return {cam: [T[0] - px * TAN * d, T[1] - (py - hz1) * TAN * d, T[2] + d], hz: hz1, focus: d - .02, sx: mixN(-.62, -.35, tall), near: 0, left: 0}; }
  if (v === 2) return {cam: [mixN(-.30, .10, tall), .52, 1.15], hz: mixN(-.34, -.42, tall), focus: 2.4, sx: mixN(-.50, -.30, tall), near: 0, left: 0};
  if (v === 3) return {cam: [0, .36, mixN(.16, .10, tall)], hz: mixN(-.40, -.55, tall), focus: 1.18, sx: mixN(-.06, -.02, tall), near: 0, left: 1};
  return {cam: [0, HOMEY, 0], hz, focus: z0 + .02, sx: mixN(-.62, -.34, tall), near: 1, left: 0};
}
function step(dt, S, o0) {
  const o = {...START, ...o0}, calm = !!o.calm, go = (k, v, r) => { st[k] += (v - st[k]) * near1(dt, r); }; st.seen = performance.now(); st.t += dt; st.lag += ((dt > .030 ? 1 : 0) - st.lag) * near1(dt, .4); if (st.lag > .85) st.lite = true;   // a slow machine gets simpler petals from then on
  const T = TIMES[o.time] || TIMES[0], W = (WEATHER[o.weather] || WEATHER[0])[1];
  if (T[1] === -1) { const h = st.hour; st.hour = (h + dt * ((h > 5.6 && h < 7.6) || (h > 16.2 && h < 18.6) ? .022 : .075)) % 24; } else { const d = new Date(), at = T[1] === -2 ? d.getHours() + d.getMinutes() / 60 : T[1]; let e = at - st.hour; e -= Math.round(e / 24) * 24; const v = e * near1(dt, .9); st.hour = (st.hour + Math.max(-dt * 3.2, Math.min(dt * 3.2, v)) + 24) % 24; }
  for (let i = 0; i < 5; i++) st.w[i] += (W[i] - st.w[i]) * near1(dt, .6); const soft = calm ? .4 : 1;
  go('breath', S.quiet ? .15 : Math.min(1, S.bass), 2.2); go('glint', S.quiet ? .1 : Math.min(1, S.high * .8 + S.hat * .4), 5); go('light', S.kick * soft, S.kick * soft > st.light ? 14 : 2.6); go('inset', st.side, 2.6); go('px', st.tx, 1.4); go('py', st.ty, 1.4); go('blur', o.gblur / 100, 2); go('ripple', o.gwater / 50, 1); go('move', o.gdrift / 50, 1); go('fall', o.gfall / 100, 3); go('full', o.gfull / 100, 3);
  const F = FLOWERS[o.gcol] || FLOWERS[0], want = [...F[2], ...F[3], ...F[4], ...F[5], ...(F[6] || F[3]), F[7] || 0]; if (!st.col) st.col = want; else st.col = st.col.map((v, i) => v + (want[i] - v) * near1(dt, 1.6)); const night = clamp((Math.abs(st.hour - 12) - 6.6) / 1.5);
  EXTRAS.forEach((_, i) => { const v = o.gwith >> i & 1; st.extra[i] += (v - st.extra[i]) * near1(dt, 1.1); }); { const m = [[0, 0, 1], [1, .15, .05], [.86, .12, -.50]][o.gmoon] || [0, 0, 1]; st.moon = st.moon.map((v, i) => v + (m[i] - v) * near1(dt, 1.5)); }
  const k = st.w[4] * (o.gwind < 50 ? o.gwind / 50 : 1 + (o.gwind - 50) / 50 * 1.6) + Math.max(0, o.gwind - 50) / 50 * .35, speed = .05 + 1.35 * Math.min(1.7, k); st.drift += dt * (.004 + .013 * k); if (!BL) return; BL.build();
  const slow = calm ? .8 : 1; BL.step(Math.min(dt, .06) * slow, {wind: speed, beat: S.kick * soft * .55, bloom: st.full, fall: st.fall * (calm ? 1 : 1.5), now: S.hit && (S.down || !S.locked)}); if (ready && st.up) go('shown', 1, 1.1);
  if (st.vw) { const [X, Y] = st.vw, tall = clamp((Y - 1) * 1.1), v = stand(o.gview, X, Y, tall), r = st.view === null ? 1 : near1(dt, 1.15); st.view = o.gview; st.tall = tall; if (!st.aim || r === 1) st.aim = {cam: [...v.cam], hz: v.hz, focus: v.focus, sx: v.sx, near: v.near, left: v.left}; const A = st.aim, g = (a, b) => a + (b - a) * r; A.cam = A.cam.map((q, i) => g(q, v.cam[i])); for (const n of ['hz', 'focus', 'sx', 'near', 'left']) A[n] = g(A[n], v[n]); if (o.gview === 1 && Math.abs(st.side - st.inset) > .01) A.cam[0] = v.cam[0]; }
  /* birds: a small flock every minute or so, never in the rain or at night */
  if (o.gwith & 4 && night < .4 && st.w[2] < .3) { st.birdT -= dt; if (st.birdT < 0) { st.birdT = any(38, 75); const s = Math.random() < .5 ? -1 : 1, n = 5 + (Math.random() * 4 | 0), y = any(15, 24), d = -any(62, 80); for (let i = 0; i < n; i++) { const r = (i + 1 >> 1) * (i % 2 ? 1 : -1); st.birds.push({x: -s * (50 + Math.abs(r) * 2.3 + any(0, .8)), y: y + r * .35 + any(-.4, .4), d: d + r * 2.2, a: s > 0 ? 0 : Math.PI, s: s * 3.1, z: any(.95, 1.15), f: 0, p: Math.abs(r) * .8 + any(0, .5), q: any(0, 9)}); } } }
  for (const b of st.birds) { b.x += b.s * dt; b.p += dt * 8.5; const glide = Math.sin(st.t * .5 + b.q) > .25 ? .12 : 1; b.g = (b.g ?? 1) + (glide - (b.g ?? 1)) * near1(dt, 2.5); b.f = Math.sin(b.p) * b.g + .35 * (1 - b.g); b.y += dt * .05 * Math.sin(st.t * .4 + b.q); } st.birds = st.birds.filter(b => Math.abs(b.x) < 64 && o.gwith & 4);
  if (o.gwith & 8 && night > .8 && st.w[0] < .7) { st.starT -= dt; if (st.starT < 0) { st.starT = any(16, 40); st.star = [any(-.9, .9), any(.45, 1.15), Math.random() < .5 ? -1 : 1, 0]; } } if (st.star && (st.star[3] += dt) > 2) st.star = null;
}

/* ---------- the clouds are a picture, made in three dimensions by tools/clouds.c ---------- */
const kept = new WeakMap(); let pic = null, ready = false, asked = false;
function load() { if (asked) return; asked = true; if (BL) BL.build(); const m = new Image(); m.decoding = 'async'; m.onload = () => { pic = m; ready = true; }; m.src = new URL('bougainvillea-clouds.webp?3', base).href; }
function sky(gl) {
  let k = kept.get(gl); if (!k) { const t = gl.createTexture(), n = gl.createTexture(); for (const x of [t, n]) { gl.activeTexture(gl.TEXTURE6); gl.bindTexture(gl.TEXTURE_2D, x); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4)); } k = {t, n, full: false}; kept.set(gl, k); }
  if (!k.full && ready) { gl.activeTexture(gl.TEXTURE6); gl.bindTexture(gl.TEXTURE_2D, k.t); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, pic); gl.generateMipmap(gl.TEXTURE_2D); for (const [n, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.MIRRORED_REPEAT], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, n, v); k.full = true; }
  return k;
}
/* hands the hour, the weather, the music and the plant to the scene */
function dress(gl, u) {
  if (!u.Sk || !BL) return false; load(); const live = gl.canvas.isConnected, w = gl.canvas.width, h0 = gl.canvas.height, m = Math.min(w, h0); st.vw = [w / m, h0 / m]; if (!st.aim) step(0, {bass: .3, high: .3, hat: 0, kick: 0}, {}); const A = st.aim, tall = st.tall, E = st.extra;
  /* the eye wanders a few centimetres, slowly, so near and far slide past each other */
  const mv = st.move * clamp(A.focus, .5, 1.6), t = st.t, lx = live ? st.px : 0, ly = live ? st.py : 0; st.hz = A.hz; st.cam = [A.cam[0] + mv * (.040 * Math.sin(t * .113) + .012 * Math.sin(t * .27 + 1)) + lx * .055, A.cam[1] + mv * (.012 * Math.sin(t * .091 + 1)) + ly * .018, A.cam[2] + mv * .030 * Math.sin(t * .071 + 2)];
  const s = skyAt(st.hour), h = st.hour, [cl, mi, ra, sn] = st.w, wi = BL.wind.speed, grey = clamp(cl * .55 - .1 + ra * .3), el = Math.sin(Math.PI * (h - 6) / 12), md = (((h - 18.9) + 24) % 24) / 10.4, moonUp = md < 1 ? Math.sin(Math.PI * md) : -.3, HZ = st.hz, sun = [A.sx - .12 * lx * TAN, HZ + 1.83 * el + 2.2 * tall * Math.max(0, el) ** 3], moon = [A.sx + .1, HZ + .78 * moonUp], day = clamp((el + .16) * 6), night = clamp((Math.abs(h - 12) - 6.6) / 1.5);
  const dull = (v, a) => { const l = v[0] * .3 + v[1] * .58 + v[2] * .12; return v.map((x, i) => mixN(x, l * [1, .985, 1.03][i], a)); }, dim = 1 - .28 * ra - .1 * cl, S5 = s.slice(1, 6).map(v => dull(v, grey * .6).map(x => x * dim)), onSky = dull(s[8], grey * .5).map(v => v * (1 + .25 * grey)), onSun = s[9].map(v => v * (1 - .62 * clamp(cl * .7 - .1 + ra * .35 + mi * .25)));
  /* the light on the plant: from the sun or the moon, from the sky above, from the water below, and from the bright side of the sky */
  const useSun = day > night, from = useSun ? sun : moon, d = [(from[0]) * TAN, Math.max(.035, (from[1] - HZ) * TAN), -1], l = Math.hypot(...d), was = gl.getParameter(gl.CURRENT_PROGRAM), low = 1 - clamp(el * 1.4), P = BL.PLANTS; P.near.show = A.near > .02 ? 1 : 0; P.left.show = A.left > .02 ? 1 : 0; const lo = P.left.off[1]; P.left.off = [P.left.off[0] - (1 - A.left) * .5, lo + (1 - A.left) * .7, P.left.off[2]];
  BL.watch(q => { const z = st.cam[2] - q[2]; return z > .2 && Math.abs((q[0] - st.cam[0]) / z / TAN) < st.vw[0] * .96 && (q[1] - st.cam[1]) / z / TAN + st.hz < st.vw[1]; });
  const X = st.vw[0], lens = .0002 + .0052 * st.blur * st.blur * 2, haze = S5[0].map((v, i) => mixN(v, S5[1][i], .42)), c = st.col, B = BL.draw(gl, {t: st.t, cam: st.cam, tan: TAN, hz: HZ, vw: st.vw, whole: A.cam[2] > .3, sd: d.map(v => v / l), sc: onSun.map(v => v * 1.9), up: onSky.map((v, i) => v * 1.02 + S5[3][i] * .22), dn: onSky.map((v, i) => v * .20 + S5[1][i] * .16), gl: s[7].map((v, i) => v * (useSun ? .34 : .10) * (.35 + .65 * low) * (1 - .6 * cl * cl)), haze, fog: .0045 + .045 * mi + .012 * ra, wet: clamp(ra * 1.4), snow: sn, fl: [c.slice(0, 3), c.slice(3, 6), c.slice(6, 9), c.slice(9, 12), c.slice(12, 15)], edge: c[15], focus: A.focus, lens, lensNear: lens * 1.3, nearBlur: .020 + .075 * st.blur, lite: !live || st.lite, stones: ease(clamp(E[1])), stoneX: mixN(.05, .62, tall), boat: ease(clamp(E[0])), boatX: mixN(-3.2, 1.2, tall) - (A.sx + .62) * 3, birds: st.birds});
  gl.useProgram(was); if (B || BL.broken) st.up = true; const K = sky(gl), f = (n, ...a) => { if (u[n]) gl[`uniform${a.length}f`](u[n], ...a); }; [[u.Gc, K.t], [u.Fs, B && B.sharp], [u.Fk, B && B.far], [u.Fb, B && B.soft], [u.Fn, B && B.near], [u.Rf, B && B.mirror]].forEach(([a, x], i) => { gl.activeTexture(gl.TEXTURE6 + i); gl.bindTexture(gl.TEXTURE_2D, x || K.n); if (a) gl.uniform1i(a, 6 + i); });
  gl.uniform3fv(u.Sk, [...S5.flat(), ...s[6], ...s[7], ...onSky, ...onSun]); f('Wa', cl, mi, ra, sn); f('Su', ...sun, ...moon); f('Da', night, st.breath, st.glint, st.light); f('Mo', st.drift % 1000, Math.min(1.3, wi * .7), st.ripple, lens / TAN / A.focus); f('Dy', day, st.shown, B ? B.widest : .01, A.near * st.shown); f('Cm', ...st.cam, TAN); f('Wn', BL.wind.x, BL.wind.z, BL.wind.blow % 6283, BL.wind.t % 6283); f('Hz', HZ); f('Mn', ...st.moon); if (u.Rg) gl.uniform4fv(u.Rg, BL.rings.flat());
  f('Ss', ...(st.star || [0, 0, 1, 9])); f('Fy', clamp(E[4]) * clamp(night * 1.6 + (h > 17.8 ? .3 : 0)), clamp(E[5]));
  const at = (x, y, z) => { const q = st.cam[2] - z; return [(x - st.cam[0]) / q / TAN, HZ + (y - st.cam[1]) / q / TAN, 1 / q / TAN]; };
  if (u.Fp) gl.uniform4fv(u.Fp, st.flies.flatMap((q, i) => { const a = q.a + t * (.05 + .05 * q.k), z = -(1.5 + 3.6 * q.r), x = Math.sin(a) * 1.5 * X * .42 + .25 * Math.sin(t * .31 + i * 3) + .2, y = .22 + .28 * q.k + .10 * Math.sin(t * .43 + i * 2) + .05 * Math.sin(t * 1.1 + i), p = at(x, y, z), b = .5 + .5 * Math.sin(t * (.7 + .5 * q.k) + i * 2.1); return [p[0], p[1], at(x, -y, z)[1], b * b * b * p[2]]; }));
  if (u.Lp) gl.uniform4fv(u.Lp, st.lamps.flatMap((q, i) => { const p = at(q.x + .10 * Math.sin(t * .05 + q.p), .004 + .002 * Math.sin(t * .9 + q.p), q.z + .10 * Math.sin(t * .041 + q.p * 2)); return [...p, .85 + .10 * Math.sin(t * 7.3 + i * 5) + .06 * Math.sin(t * 13.1 + i * 9)]; }));
  return true;
}

/* ---------- the scene ---------- */
const scenes = [['Bougainvillea', `
uniform vec4 Wa,Su,Da,Mo,Dy,Cm,Wn,Rg[8],Ss,Fp[11],Lp[6];uniform vec3 Sk[9],Mn;uniform vec2 Fy;uniform float Hz;uniform sampler2D Gc,Fs,Fk,Fb,Fn,Rf;
/* Wa cloud mist rain snow   Su sun, moon   Da night breath glint light   Mo drift, wind, ripples, how soft the distance is   Dy day, faded in, widest blur, lens blossoms   Cm the eye and its lens   Wn the wind
   Sk sky x5, sun, glow, sky's light, sun's light   Rg rings on the water: where, how old, how strong   Fs Fk Fb Fn Rf the plant: sharp, how far out of focus, blurred, by the lens, upside down */
#define HZ Hz
/* undo the last step's own colouring, so what is painted here is what is seen */
vec3 seen(vec3 c,vec2 p){float g=dot(c,vec3(.3,.58,.12));c=max(mix(vec3(g),c,1.05),0.);c=mix(c,.62+.38*(1.-exp(-(c-.62)/.38)),step(.62,c));c=min(pow(c,vec3(1./2.2)),.975);c=-log(1.-c)/1.28;float l=dot(c,vec3(.3,.58,.12));return max(mix(vec3(l),c,.70),0.);}
vec4 dec(vec4 q){return q.a>.004?vec4(q.rgb*q.rgb/q.a,q.a):vec4(0);}
vec3 air(float y){float t=(y-HZ)/1.42;vec3 c=mix(Sk[0],Sk[1],smoothstep(0.,.26,t));c=mix(c,Sk[2],smoothstep(.14,.55,t));c=mix(c,Sk[3],smoothstep(.40,.92,t));return mix(c,Sk[4],smoothstep(.75,1.4,t));}
vec3 haze(){return mix(Sk[0],Sk[1],.42);}
/* the clouds were made in three dimensions and lit from behind by a low sun. Red is how solid they are, green the sunlight in them, blue the light of the sky */
vec3 cloud(vec2 q,float soft){float x=(q.x+Mo.x*2.2)/5.2+.5,y=clamp(1.-pow(max((q.y-HZ)/2.7,1e-5),.625),.002,.997)*.5;vec3 a=textureLod(Gc,vec2(x,y),soft).rgb,b=textureLod(Gc,vec2(x,y+.5),soft).rgb;float w=smoothstep(.25,.85,Wa.x);vec3 k=mix(a*vec3(.92,1.,1.),b,w);k*=Dy.y;return vec3(k.r,k.g*k.g*4.,k.b*k.b*.8);}
/* hills far across the water, each row paler than the one in front */
float ridge(float x,float k,int n){float h=0.,a=.5;x=x*(.8+.5*k)+k*17.3;for(int i=0;i<n;i++){h+=a*(1.-abs(2.*ns(vec2(x,k*9.1))-1.));x=x*2.07+3.1;a*=.47;}return h;}
void hills(inout vec3 c,vec2 q,float disc){float y=q.y-HZ;if(y>.24)return;int n=disc>.5?6:2;vec3 far=mix(Sk[0],Sk[1],.55);for(int i=0;i<3;i++){float k=float(2-i),x=q.x+Cm.x*.02*(3.-k);float m=smoothstep(-.15,1.5,x+.25*k)*(.55+.45*k)+smoothstep(.55,2.1,-x-.1*k)*(.75-.2*k);if(m<.02)continue;float h=(ridge(x,k,n)*.30-.080)*m*(.68+.22*k);float e=disc>.5?1.6/min(R.x,R.y)+Mo.w*.8:.016;
 vec3 back=mix(c,far,.35);vec3 g=mix(mix(Sk[3],Sk[4],.45)*.60,back*vec3(.86,.88,.95),.24+.20*k);g=mix(g,mix(back,far,.5),exp(-max(y,0.)*22.)*(.50+.12*k));g*=.94+.12*ns(vec2(x*40.,y*70.+k*9.));g+=Sk[6]*.10*exp(-abs(q.x-Su.x)*1.6)*Dy.x;c=mix(c,g,smoothstep(e,-e,y-h)*step(.004,h)*(1.-.85*Wa.y));}}
/* the sky with its clouds. The sun's glow is part of the air, so it also shows on the water */
vec3 heaven(vec2 q,float disc){float y=q.y-HZ;vec3 c=air(q.y);float d=length(q-Su.xy),m=length(q-Su.zw),br=.86+.34*Da.y,dim=1.-.62*smoothstep(.3,1.,Wa.x)-.2*Wa.y;vec3 k=cloud(q,disc>.5?max(log2(790./min(R.x,R.y)),0.)+Mo.w*90.:4.3);
 if(Da.x>.01&&disc>.5){for(int l=0;l<2;l++){float n=l==0?46.:23.;vec2 g=q*n+float(l)*7.,i=floor(g);vec2 o=fract(g)-.5-(h22(i)-.5)*.7;float h=h2(i+3.),r=l==0?.10:.075;c+=mix(vec3(.75,.82,1.),vec3(1.,.86,.7),step(.985,h))*step(l==0?.94:.93,h)*smoothstep(r+Mo.w*n,.0,length(o))/(1.+Mo.w*Mo.w*n*n*40.)*(.25+.9*(h-.94)*18.)*(.75+.25*sin(T*.9+h*400.))*Da.x*smoothstep(.08,.7,y)*(1.-Wa.y)*(1.-.9*smoothstep(.45,.75,Wa.x))*(l==0?.5:.9);}
  if(Ss.w<1.6){vec2 a=vec2(Ss.x,Ss.y)+vec2(Ss.z*.9,-.42)*Ss.w,b=a-vec2(Ss.z*.9,-.42)*.22*smoothstep(0.,.3,Ss.w);vec2 v=a-b,w=q-b;float t=clamp(dot(w,v)/max(dot(v,v),1e-5),0.,1.);c+=vec3(.85,.92,1.)*exp(-length(w-v*t)*420.)*t*t*smoothstep(1.4,.5,Ss.w)*smoothstep(0.,.15,Ss.w)*1.4*Da.x;}}
 c+=Sk[6]*(.80*exp(-d*9.)+.40*exp(-d*3.2)+.17*exp(-d*1.0))*br*Dy.x*max(dim,.25);float ph=.35+.65*smoothstep(-.6,1.,Mn.z);c+=vec3(.42,.52,.80)*ph*(.30*exp(-m*6.)+.14*exp(-m*3.)+.06*exp(-m*1.2))*br*Da.x*max(dim,.25)*smoothstep(-.02,.24,Su.w-HZ);
 if(disc>.5){float soft=mix(.006,.05,Wa.y)+Mo.w,r=.112;float in_=clamp(1.-d*d/(r*r),0.,1.);float low=smoothstep(.34,.0,q.y-HZ);vec3 sun=mix(Sk[5]*vec3(1.6,.95,.62),Sk[5]*vec3(2.7,2.5,2.45),pow(in_,.55)*(1.-.45*low))*mix(1.,.45,Wa.y);c=mix(c,max(sun,c),smoothstep(r+soft,r-soft,d)*Dy.x);
  float mr=.092,mi=clamp(1.-m*m/(mr*mr),0.,1.);vec2 mq=(q-Su.zw)*20.;vec3 mn=vec3((q-Su.zw)/mr,sqrt(mi));float lm=smoothstep(-.06,.22,dot(mn,normalize(Mn)));vec3 face=vec3(.95,.96,1.)*(.58+.30*pow(mi,.35)+.26*(fbm(mq*.55+7.)-.45));c=mix(c,mix(c+vec3(.012,.016,.03),face,lm),smoothstep(mr+soft*.35,mr-soft*.35,m)*Da.x*(1.-.35*Wa.y)*smoothstep(.10,.24,Su.w-HZ));}
 vec3 sl=mix(mix(Sk[6],Sk[0],.5)*.66*max(1.-.45*Wa.z,.3)*(1.-.35*Wa.x*Wa.x),vec3(.30,.38,.62)*.34,Da.x),am=mix(Sk[3],Sk[2],.30)*mix(.86,.72,Wa.x);
 c=c*(1.-k.r)+k.g*sl*(1.+.18*Da.y)*(1.+.9*exp(-d*2.6)*Dy.x)+k.b*am;hills(c,q,disc);return c;}
/* noise that also knows its own slope */
vec2 slope(vec2 p){vec2 i=floor(p),f=fract(p),u=f*f*f*(f*(f*6.-15.)+10.),du=30.*f*f*(f*(f-2.)+1.);float a=h2(i),b=h2(i+vec2(1,0)),c=h2(i+vec2(0,1)),d=h2(i+1.);return du*vec2(b-a+(a-b-c+d)*u.y,c-a+(a-b-c+d)*u.x);}
/* the same gusts that move the branch */
float gust(vec2 w){float s=dot(w,Wn.xy),c=w.y*Wn.x-w.x*Wn.y,a=s*.55-Wn.z,g=.5+.25*sin(a+.8*sin(c*.7+Wn.w*.11))+.25*sin(a*.47+1.7+.6*sin(c*.31));return g*g*(3.-2.*g);}
void ringAt(inout vec2 w,vec2 W,vec2 o,float t,float s,float z){vec2 q=W-o;float r=length(q)+1e-4,k=78./(1.+.15*z),u=(r-t*.20-.01)*k*.17;if(u*u>9.)return;w+=q/r*cos((r-t*.20)*k)*exp(-u*u)*exp(-t*.5)*s/(1.+r*1.6);}
/* the water, in metres. Each small wave mirrors the piece of sky it leans towards; waves too small to see from here blur the path of light instead */
vec3 sea(vec2 p,vec2 uv){float t=Cm.w,D=(HZ-p.y)*t+.0010,z=Cm.y/D,X=p.x*t*z,dz=z*z/Cm.y*t*2./min(R.x,R.y);vec2 W=vec2(Cm.x+X,Cm.z-z),w=vec2(0);float G=gust(W*vec2(1.,smoothstep(60.,8.,z)*.8+.2)),wi=.45+1.5*Mo.y*(.30+1.1*G*smoothstep(40.,3.,z)),rest=(.00026+.0008*Mo.y*(.3+G))*(.35+.65*Mo.z);float f=1.3,a=.0092*wi*Mo.z;vec2 q=W;mat2 tw=rot(.55);
 for(int i=0;i<6;i++){float k=float(i),far=exp(-pow(f*dz*1.1,2.));if(far>.01){vec2 s=slope(q*vec2(f*.55,f)+vec2(.23,.41)*T*(.55+.28*k)+k*17.);w+=s*a*far;}rest+=a*a*.30*(1.-far);q=tw*q;f*=2.05;a*=1.04;}
 float rf=exp(-pow(dz*15.,2.));vec2 wr=vec2(0);for(int i=0;i<8;i++)if(Rg[i].z<9.)ringAt(wr,W,Rg[i].xy,Rg[i].z,Rg[i].w*.13*rf,z);
 for(int i=0;i<4;i++){float n=Nt[i].y;if(n>5.||n<=0.)continue;float zz=1.5+3.4*Nt[i].w;ringAt(wr,W,vec2(Cm.x+mix(-.95,.80,Nt[i].x)*max(1.,R.x/R.y*.6)*t*zz,Cm.z-zz),n*1.3,.16*Nt[i].z*Bt.z*smoothstep(0.,.2,n)*rf,z);}w+=wr;
 if(Wa.z>.02){float fd=exp(-pow(dz*9.,2.));for(int l=0;l<3;l++){float k=float(l);vec2 g=W*(5.5+3.*k)+k*3.7;vec2 i=floor(g);float t0=T*1.1+h2(i+k*9.),tt=fract(t0);vec2 o=fract(g)-.5-(h22(i+floor(t0))-.5)*.4;float r=length(o)+1e-4,u=(r-tt*.42)*15.;w+=o/r*cos(u*2.)*exp(-u*u)*(1.-tt)*.13*Wa.z*fd;}rest+=.0010*Wa.z;}
 vec3 dv3=vec3(p.x*t,-D,-1.),n=vec3(-w.x,1.,-w.y);vec3 r=dv3-2.*dot(dv3,n)/dot(n,n)*n;float e=r.y/max(-r.z,.2);e=(e+sqrt(e*e+.0009))*.5+.0005;vec2 sq=vec2(mix(p.x,r.x/max(-r.z,.2)/t,.6),HZ+e/t+.006);vec3 c=heaven(sq,0.);
 {vec2 o=vec2(w.x*.7,w.y*1.9)/t*.62;float ro=clamp(log2(1.+sqrt(rest+dot(w,w)*.2)*46.),0.,3.5);vec4 a1=dec(textureLod(Rf,uv+o*min(R.x,R.y)/R*.5,ro+.4)),b1=dec(textureLod(Rf,uv+o*min(R.x,R.y)/R*.5+vec2(0.,(.010+.02*sqrt(rest*60.))*min(R.x,R.y)/R.y),ro+1.));vec4 m=mix(a1,b1,.4)*Dy.y;c=c*(1.-m.a)+m.rgb;}
 float cs=D/sqrt(1.+D*D)+w.y*.8,F=.022+.978*pow(1.-clamp(cs,0.,1.),4.6);vec3 deep=mix(Sk[3],Sk[4],.45)*.40+Sk[1]*.05;deep=mix(deep,deep*vec3(.72,1.10,1.02)+vec3(.0,.012,.012),Dy.x);c=mix(deep,c,F*.96);c*=1.+clamp((wr.y*.9+wr.x*.4)*3.2,-.22,.30);   // the crest of a ring catches a little light
 /* the path of light */
 vec2 L=Dy.x>Da.x?Su.xy:Su.zw;float E=(L.y-HZ)*t,up=smoothstep(-.04,.02,E)*(Dy.x>Da.x?1.:smoothstep(.02,.16,E));vec2 nn=vec2((L.x-p.x)*t/(D+max(E,.02))*.5,(E-D)*.5);vec2 dv=vec2(w.x,-w.y)-nn*vec2(.8,1.);float v=rest+.0011+.00004*z;float g=exp(-dv.x*dv.x/(v*7.)-dv.y*dv.y/(v*2.6));
 vec3 lc=mix(vec3(.50,.60,.88)*.62*(.35+.65*smoothstep(-.6,1.,Mn.z)),mix(Sk[6],Sk[5],.35)*1.35,step(Da.x,Dy.x));c+=lc*g*up*(.80+.55*Da.z)*mix(1.,.42,smoothstep(.3,1.,Wa.x))*(1.-.55*Wa.y)*mix(1.,.45,smoothstep(.34,.95,E));
 /* a few sparks where a wave catches the light just so */
 {vec2 s=W*vec2(16.,16.)/(1.+z*.25);vec2 i=floor(s);float h=h2(i),tw2=pow(max(sin(T*(1.2+2.*h)+h*60.),0.),14.);c+=lc*tw2*step(.86,h)*smoothstep(.22,.0,length(fract(s)-.5))*smoothstep(.10,.6,g)*(.5+1.6*Da.z)*(1.-Wa.x*.7)*up;}
 return c;}
vec3 look(vec2 uv,vec2 p){float px1=2./min(R.x,R.y);vec3 c=p.y<HZ?sea(p,uv):heaven(p,1.);float hy=abs(p.y-HZ);c=mix(c,haze()*1.02,.42*exp(-hy*(26./(1.+Mo.w*30.))));
 if(Wa.y>.01){float m=fbm(vec2(p.x*.8+T*.018,(p.y-HZ)*2.2-T*.006));c=mix(c,haze()*(.94+.14*m),Wa.y*clamp(exp(-hy*1.5)*(.72+.6*m),0.,.97));}
 /* little lamps set down on the water: a leaf bowl, a flame, and its light on the ripples */
 if(Fy.y>.01){float dk=mix(.35,1.,clamp(Da.x+(1.-Dy.x),0.,1.));for(int i=0;i<6;i++){vec4 l=Lp[i];float s=l.z*.042;vec2 o=(p-l.xy)/s;if(abs(o.x)>14.||o.y>14.||o.y<-22.)continue;vec3 fc=vec3(1.,.52,.16);float hal=exp(-length(o-vec2(0.,1.1))*.62);
  float wob=.35*sin(o.y*2.1+T*1.7+l.x*9.)+.2*sin(o.y*5.3-T*2.3);float st=exp(-pow((o.x+wob*min(-o.y*.12,1.))/(.55-o.y*.035),2.))*exp(o.y*.23)*step(o.y,0.)*(.55+.45*sin(o.y*3.7+T*2.+l.x*20.));c+=fc*(hal*.40*dk+st*.62*dk)*l.w*Fy.y;
  float bowl=max(length(o*vec2(1.,1.9)-vec2(0.,.15))-1.,o.y-.42+.10*cos(o.x*3.));vec3 bc=mix(vec3(.05,.075,.02),vec3(.42,.20,.05),smoothstep(-.3,.45,o.y))*(.5+.8*l.w);bc=mix(bc,vec3(.95,.45,.06),smoothstep(.30,.42,o.y+.06*sin(o.x*14.))*.8);c=mix(c,bc*mix(.45,1.,1.-Da.x*.5),smoothstep(px1/s,-px1/s,bowl)*Fy.y);
  vec2 q=o-vec2(.05*sin(T*5.+l.x*7.),.42);float fl=length(vec2(q.x*(2.6+1.5*q.y),q.y*.95-.62))-.55;c=mix(c,mix(vec3(1.6,.62,.14),vec3(2.4,1.9,1.1),smoothstep(.0,-.45,fl)),smoothstep(.12+px1/s,-.08,fl)*l.w*Fy.y);}}
 if(Wa.w>.02){for(int l=2;l<5;l++){float k=float(l);vec2 g=p*(15.-2.2*k)+vec2(Cm.x*6.*k,0.);g.y+=T*(.42+.03*k);g.x+=.4*sin(T*.22+k*2.+g.y*.5)+k*5.+T*.20*Mo.y;vec2 i=floor(g),f=fract(g)-.5-(h22(i)-.5)*.66;c=mix(c,vec3(.95,.97,1.)*(Sk[7]*1.1+Sk[8]*.45+.06),smoothstep(.07+.035*h2(i+3.),.01,length(f))*step(h2(i+k*7.),.42*Wa.w)*.42);}}
 /* the plant. What's in focus is sharp and what isn't has been spread by the lens */
 {vec4 a=dec(texture(Fs,uv)),b=dec(texture(Fb,uv));float co=a.a>.02?abs(texture(Fk,uv).r/a.a*2.-1.)*Dy.z:0.;float bf=smoothstep(1.,3.2,co/px1);vec4 k=a*(1.-bf)+b*(1.-a.a*(1.-bf));k.a=min(k.a,1.);c=c*(1.-k.a*Dy.y)+k.rgb*(1.+.12*Da.w)*Dy.y;}
 if(Fy.x>.01)for(int i=0;i<11;i++){vec4 q=Fp[i];float r=.0045+.0032*q.w,d=length(p-q.xy),e=length((p-q.xz)*vec2(1.,.45))*step(p.y,HZ);c+=vec3(.85,1.,.35)*q.w*Fy.x*(.95*exp(-d*d/(r*r))+.09*exp(-d*22.)+step(.0001,e)*.10*exp(-e*30.));}
 if(Wa.z>.02){vec2 g0=p;g0.x+=p.y*(.04+.12*Mo.y);for(int l=0;l<3;l++){float k=float(l);vec2 g=g0*vec2(44.-13.*k,1.6-.3*k);float i=floor(g.x);g.y+=T*(3.6-.35*k)+h1(i+k*31.)*9.;float r=h2(vec2(i,floor(g.y))+k*17.);if(r>.40)continue;vec2 f=fract(g);c+=mix(Sk[0],vec3(1.),.25)*smoothstep(.09,.0,abs(f.x-.5-(r-.2)*.8))*smoothstep(.1,.8,f.y)*smoothstep(1.,.92,f.y)*(.035+.022*k)*Wa.z;}}
 if(Wa.w>.02){for(int l=0;l<2;l++){float k=float(l);vec2 g=p*(5.6-2.1*k)+vec2(Cm.x*(10.+14.*k),0.);g.y+=T*(.38+.04*k);g.x+=.4*sin(T*.24+k*2.+g.y*.5)+k*5.+T*.22*Mo.y;vec2 i=floor(g),f=fract(g)-.5-(h22(i)-.5)*.6;float r=.055+.035*h2(i+3.);c=mix(c,vec3(.95,.97,1.)*(Sk[7]*1.15+Sk[8]*.5+.06),smoothstep(r,r*mix(.35,.05,k),length(f))*step(h2(i+k*7.),.34*Wa.w)*(.62-.34*k));}}
 /* a few blossoms right by the lens, soft as breath */
 if(Dy.w>.01){vec4 n=dec(texture(Fn,uv));c=c*(1.-n.a*Dy.w)+n.rgb*Dy.w;}
 /* specks in the light, only where the sun or moon is */
 if(min(length(p-Su.xy)+9.*step(Dy.x,.02),length(p-Su.zw)+9.*step(Da.x,.02))<1.25)for(int i=0;i<11;i++){float k=float(i),h=h1(k*7.3+1.),t=T*(.010+.012*h1(k+4.))+h;vec2 o=vec2((fract(h1(k*3.1)+t*.6)-.5)*2.6*max(1.,R.x/min(R.x,R.y)),mix(-.55,.75,fract(t+h1(k*5.7)))+.03*sin(T*.4+k));o-=Cm.xy*vec2(.5+h,.2);float r=.0045+.011*h*h,l=length(p-o),nr=Dy.x*exp(-length(o-Su.xy)*1.5)+.8*Da.x*exp(-length(o-Su.zw)*1.3);c+=mix(Sk[6],Sk[5],.6)*smoothstep(r,r*.45,l)*nr*(.16+.20*Da.z)*(.5+.5*sin(T*.7+k*2.4))*(1.-Wa.z)*(1.-Wa.w)*(1.-.6*Wa.y);}
 /* light spilling softly over everything near the sun */
 float sd=length(p-Su.xy);c+=Sk[6]*(.085*exp(-sd*1.25)+.05*exp(-sd*3.))*Dy.x*(.8+.4*Da.y)*(1.-.5*Wa.x);return seen(c,p);}`]];
const names = scenes.map(s => s[0]);
return {TIMES, WEATHER, FLOWERS, VIEWS, EXTRAS, MOONS, LOOKS, START, scenes, names, has: n => names.includes(n), step, touch, dress, st, forget: gl => { kept.delete(gl); if (BL) BL.forget(gl); }, ready: load, get loaded() { return ready; }, get hour() { return st.hour; }};
})();
