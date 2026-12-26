/* © 2026 Aminur (github.com/aminurar57). All rights reserved. See LICENSE. The small networks in ear-net.js, ear-net2.js and ear-net3.js are BeatNet's, see there. */
/* ear.js: finds the beat. It runs in a worker of its own, so a slow picture can never make it miss a beat, and it works on the
   sound's own clock, so it always knows exactly when something happened.
   1. The sound is brought to 22,050 samples a second and turned into 136 notes, 50 times a second.
   2. A small network that has listened to a lot of music says how much each moment feels like a beat, or like the first beat of a bar.
      Two more join in once they have arrived, if the computer is quick enough. Three opinions are better than one.
   3. A tracker then follows every tempo from 55 to 214 and every place in the bar at once, and keeps whichever story fits best.
   4. For the first beat of the bar it also listens for new chords, new bass notes and the weight of the drums, over the last minute or so.
   5. Next to that, three fast ears listen 200 times a second for the drums: low, middle and high.
   A song file can be heard from start to end before it has played. Then every beat is known, the first one included.
   Nothing here is kept or sent anywhere. */
'use strict';
const RATE = 22050, WIN = 1411, HOP = 441, NOTES = 136;

/* ---------- a plain FFT, and one for any length ---------- */
function fft(N) {
  const c = new Float32Array(N / 2), s = new Float32Array(N / 2), rev = new Uint32Array(N), bits = Math.log2(N);
  for (let i = 0; i < N / 2; i++) { c[i] = Math.cos(2 * Math.PI * i / N); s[i] = -Math.sin(2 * Math.PI * i / N); }
  for (let i = 0; i < N; i++) { let r = 0; for (let k = 0; k < bits; k++) r |= (i >> k & 1) << bits - 1 - k; rev[i] = r; }
  return (re, im) => {
    for (let i = 0; i < N; i++) { const j = rev[i]; if (j > i) { let t = re[i]; re[i] = re[j]; re[j] = t; t = im[i]; im[i] = im[j]; im[j] = t; } }
    for (let L = 2; L <= N; L <<= 1) { const h = L >> 1, q = N / L; for (let i = 0; i < N; i += L) for (let k = 0; k < h; k++) { const a = i + k, b = a + h, wr = c[k * q], wi = s[k * q], xr = re[b] * wr - im[b] * wi, xi = re[b] * wi + im[b] * wr; re[b] = re[a] - xr; im[b] = im[a] - xi; re[a] += xr; im[a] += xi; } }
  };
}
const hann = n => Float32Array.from({length: n}, (_, i) => .5 - .5 * Math.cos(2 * Math.PI * i / (n - 1)));
function anyFft(N, bins) {   // Bluestein's way, because the network was taught with frames of 1,411
  const M = 4096, F = fft(M), cr = new Float64Array(N), ci = new Float64Array(N), br = new Float32Array(M), bi = new Float32Array(M), re = new Float32Array(M), im = new Float32Array(M);
  for (let i = 0; i < N; i++) { const a = Math.PI * (i * i % (2 * N)) / N; cr[i] = Math.cos(a); ci[i] = -Math.sin(a); br[i] = cr[i]; bi[i] = -ci[i]; if (i) { br[M - i] = br[i]; bi[M - i] = bi[i]; } }
  F(br, bi);
  return (x, mag) => {
    re.fill(0); im.fill(0); for (let i = 0; i < N; i++) { re[i] = x[i] * cr[i]; im[i] = x[i] * ci[i]; } F(re, im);
    for (let i = 0; i < M; i++) { const a = re[i] * br[i] - im[i] * bi[i], b = re[i] * bi[i] + im[i] * br[i]; re[i] = a; im[i] = -b; } F(re, im);
    for (let i = 0; i < bins; i++) mag[i] = Math.sqrt(re[i] * re[i] + im[i] * im[i]) / M;
  };
}

/* ---------- any sample rate to 22,050 ---------- */
function resampler(rate, out) {
  const gcd = (a, b) => b ? gcd(b, a % b) : a, G = gcd(Math.round(rate), RATE), up = RATE / G, down = Math.round(rate) / G, cut = Math.min(1, RATE / rate) * .96, half = Math.ceil(16 / cut), TAPS = 2 * half, tab = new Float32Array(up * TAPS);
  for (let p = 0; p < up; p++) for (let k = 0; k < TAPS; k++) { const x = k - half + 1 - p / up; tab[p * TAPS + k] = (x ? Math.sin(Math.PI * x * cut) / (Math.PI * x) : cut) * (Math.abs(x) < half ? .5 + .5 * Math.cos(Math.PI * x / half) : 0); }
  const SIZE = 8192, buf = new Float32Array(SIZE * 2); let got = half - 1, at = 0, part = 0;   // the ring is written twice, so every window is one straight piece
  return a => { for (let k = 0; k < a.length; k++) { const w = got++ & SIZE - 1; buf[w] = buf[w + SIZE] = a[k]; while (at + TAPS <= got) { const o = part * TAPS, s = at & SIZE - 1; let v = 0; for (let i = 0; i < TAPS; i += 2) v += buf[s + i] * tab[o + i] + buf[s + i + 1] * tab[o + i + 1]; out(v); part += down; while (part >= up) { part -= up; at++; } } } };
}

/* ---------- the network ---------- */
const floats = t => { const b = atob(t), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return new Float32Array(u.buffer); };
function network(net) {
  const f = k => floats(net.f[k]), m = k => { const [n, c, z, t] = net.r[k], q = floats(z), w = new Float32Array(n * c); for (let i = 0; i < n; i++) for (let j = 0; j < c; j++) w[i * c + j] = (t.charCodeAt(i * c + j) - 55) * q[i]; return w; };
  const cw = f('cw'), cb = f('cb'), L0 = m('l0'), l0b = f('l0b'), O = f('o'), ob = f('ob'), H = 150, lay = [0, 1].map(l => ({i: m('i' + l), h: m('h' + l), b: f('b' + l), H: new Float32Array(H), C: new Float32Array(H)}));
  const a = new Float32Array(262), x0 = new Float32Array(H), g = new Float32Array(H * 4), sig = v => 1 / (1 + Math.exp(-v));
  return {
    rest() { for (const l of lay) { l.H.fill(0); l.C.fill(0); } },
    run(x) {
      for (let c = 0; c < 2; c++) for (let i = 0; i < 131; i++) { let best = 0; for (let e = 0; e < 2; e++) { let v = cb[c]; const p = i * 2 + e; for (let k = 0; k < 10; k++) v += x[p + k] * cw[c * 10 + k]; if (v > best) best = v; } a[c * 131 + i] = best; }
      for (let i = 0; i < H; i++) { let v = l0b[i]; const o = i * 262; for (let j = 0; j < 262; j++) v += L0[o + j] * a[j]; x0[i] = v; }
      let x1 = x0; for (const l of lay) { const {i: I, h: R, b, H: h, C} = l; for (let i = 0; i < 600; i++) { const o = i * H; let v = 0, w = 0; for (let j = 0; j < H; j += 2) { v += I[o + j] * x1[j] + I[o + j + 1] * x1[j + 1]; w += R[o + j] * h[j] + R[o + j + 1] * h[j + 1]; } g[i] = v + w + b[i]; } for (let i = 0; i < H; i++) { C[i] = C[i] * sig(g[H + i]) + sig(g[i]) * Math.tanh(g[2 * H + i]); h[i] = sig(g[3 * H + i]) * Math.tanh(C[i]); } x1 = h; }
      const y = [0, 1, 2].map(i => { let v = ob[i]; for (let j = 0; j < H; j++) v += O[i * H + j] * x1[j]; return v; }), t = Math.max(...y), e = y.map(v => Math.exp(v - t)), s = e[0] + e[1] + e[2]; return [e[0] / s, e[1] / s];
    }
  };
}

/* ---------- the tracker ----------
   Every cell is one story: this tempo, this beat of the bar, this far into the beat. Each step all stories move on by one, and only
   at the end of a beat may a story change its tempo a little. Scores are logs. */
function tracker(diary) {
  const LO = 14, HI = 55, NT = HI - LO + 1, OBS = 16, LAM = 70, FLOOR = -30, off = new Int32Array(NT + 1); for (let j = 0; j < NT; j++) off[j + 1] = off[j] + LO + j; const N = off[NT], tr = new Float32Array(NT * NT), pri = new Float32Array(NT), beats = [], end = new Float32Array(NT);
  for (let a = 0; a < NT; a++) { let s = 0; for (let b = 0; b < NT; b++) s += tr[a * NT + b] = Math.exp(-LAM * Math.abs((LO + b) / (LO + a) - 1)); for (let b = 0; b < NT; b++) tr[a * NT + b] = Math.log(tr[a * NT + b] / s + 1e-12); pri[a] = -.5 * (Math.log2((LO + a) / 26) / .6) ** 2 - Math.log(LO + a); }
  for (const m of [3, 4]) { const b0 = beats.length; for (let k = 0; k < m; k++) beats.push({m, k, prev: b0 + (k + m - 1) % m, alt: k ? -1 : m === 3 ? 6 : 2}); }
  let P = beats.map(() => new Float32Array(N)), Q = beats.map(() => new Float32Array(N));
  const me = {T: 25, phase: 0, beat: 0, meter: 4, sure: 0,
    rest() { for (const p of P) for (let j = 0; j < NT; j++) for (let i = off[j]; i < off[j + 1]; i++) p[i] = pri[j]; },
    step(b, d) {
      const lb = Math.log(Math.max(1e-4, b)), ld = Math.log(Math.max(1e-4, d)), ln = Math.log(Math.max(1e-4, (1 - Math.min(.9999, b + d)) / (OBS - 1))); let best = -1e30, bb = 0, bi = 0, bj = 0; const page = diary ? new Uint8Array(7 * NT) : null; if (page) diary.push(page);
      for (let n = 0; n < 7; n++) { const B = beats[n], p = P[n], q = Q[n], e = P[B.prev], o = B.k ? lb : ld, alt = B.alt < 0 ? null : P[B.alt];
        for (let j = 0; j < NT; j++) { const l = off[j + 1] - 1; end[j] = alt ? Math.max(e[l], alt[l] - 7) : e[l]; }
        for (let j = 0; j < NT; j++) { const a = off[j], L = LO + j, nb = L / OBS; let v = -1e30, from = 0; for (let k = Math.max(0, j - 9), k1 = Math.min(NT - 1, j + 9); k <= k1; k++) { const w = end[k] + tr[k * NT + j]; if (w > v) { v = w; from = k; } } q[a] = v + o; if (page) page[n * NT + j] = from + (alt && alt[off[from + 1] - 1] - 7 > e[off[from + 1] - 1] ? 128 : 0); for (let i = 1; i < L; i++) q[a + i] = p[a + i - 1] + (i < nb ? o : ln); for (let i = 0; i < L; i++) if (q[a + i] > best) { best = q[a + i]; bb = n; bj = j; bi = i; } } }
      for (const q of Q) for (let i = 0; i < N; i++) { const v = q[i] - best; q[i] = v > FLOOR ? v : FLOOR; } [P, Q] = [Q, P];
      const T = LO + bj, ph = bi / T; let alt = FLOOR; for (const p of P) for (let j = 0; j < NT; j++) { const L = LO + j; for (let k = 0, i = off[j]; k < L; k += 2, i += 2) { let e = k / L - ph; e -= Math.round(e); if ((e > .2 || e < -.2) && p[i] > alt) alt = p[i]; } }
      me.at = [bb, bj, bi]; me.T = T; me.phase = ph; me.beat = beats[bb].k; me.meter = beats[bb].m; me.sure = 1 - Math.exp(alt / 6);
    },
    /* the best story, told backwards: the step on which every beat began */
    back() { const o = []; let [n, j, i] = me.at, t = diary.length - 1; while (t - i >= 0) { t -= i; const v = diary[t][n * NT + j]; o.push([t, LO + j]); n = v & 128 ? beats[n].alt : beats[n].prev; j = v & 127; i = LO + j - 1; t--; if (t < 0) break; } return o.reverse(); }}; me.rest(); return me;
}

/* ---------- which beat is the first ----------
   Each beat gets a score for how much it sounds like the start of a bar. The weights were learned from 50 clips.
   Then the scores are added up for every way to count to three or four, and older beats slowly count for less. */
const WEIGH = [[0.582, -0.47, 0.148, 0.212, 0.3, 0.321, -0.028, -0.137, 0.109], [-0.198, 0.176, -0.066, 0.082, -0.025, -0.175, 0.094, 0.108, -0.017], [0.064, 0.267, -0.044, -0.279, -0.134, -0.109, 0.005, 0.108, -0.078]], BASE = 0.074;   // for the beat itself, the next one and the one after
function first(frame) {   // frame(i): the 272 numbers and two opinions of step i, or null
  const mean = Float64Array.from([.1, .15, .1, .12, .1, .12, .6]), vari = Float64Array.from([.0049, .01, .0049, .0081, .0049, .0081, .09]); let seen = 0;
  const part = (t0, t1, size, put) => { const o = new Float64Array(size), a = Math.max(0, t0 | 0), b = Math.max(1, t1 | 0) + 1; let n = 0; for (let i = a; i < b; i++) { const f = frame(i); if (f) { put(o, f); n++; } } for (let i = 0; i < size; i++) o[i] /= n || 1; return o; };
  const chord = (o, f) => { for (let j = 20; j < 110; j++) o[j % 24] += f[j]; }, bass = (o, f) => { for (let j = 3; j < 34; j++) o[j - 3] += f[j]; }, low = (o, f) => { for (let j = 3; j < 30; j++) o[0] += f[j] / 27; };
  const apart = (u, v) => { let a = 0, b = 0, x = 0, y = 0, z = 0; const n = u.length; for (let i = 0; i < n; i++) { a += u[i] / n; b += v[i] / n; } for (let i = 0; i < n; i++) { x += (u[i] - a) * (v[i] - b); y += (u[i] - a) ** 2; z += (v[i] - b) ** 2; } return 1 - x / (Math.sqrt(y * z) + 1e-6); };
  const S = [], ways = [[3, 0], [3, 1], [3, 2], [4, 0], [4, 1], [4, 2], [4, 3]]; for (const w of ways) S.push(0); let cur = -1;
  return {ways, S, get cur() { return cur; }, rest() { S.fill(0); cur = -1; },
    weigh(i, T) {   // i: the step of the beat, T: how many steps a beat lasts
      let d = 0, q = 0; const lift = new Float64Array(136); for (let k = Math.max(0, i - 2); k < i + 3; k++) { const f = frame(k); if (!f) continue; d = Math.max(d, f[273]); q = Math.max(q, f[272]); for (let j = 0; j < 136; j++) lift[j] = Math.max(lift[j], f[136 + j]); }
      const avg = (a, b) => { let v = 0; for (let j = a; j < b; j++) v += lift[j]; return v / (b - a); };
      const x = [apart(part(i - T, i - 1, 24, chord), part(i + 2, i + T, 24, chord)), apart(part(i - 2 * T, i - 1, 24, chord), part(i + 2, i + 2 * T, 24, chord)), apart(part(i - T, i - 1, 31, bass), part(i + 2, i + T, 31, bass)), avg(2, 24), avg(60, 110), avg(112, 136), part(i, i + 7.5, 1, low)[0]];
      const o = [Math.log(d + 1e-3), Math.log(q + 1e-3)], k = Math.max(1 / (++seen + 3), 1 / 24); for (let n = 0; n < 7; n++) { const e = x[n] - mean[n]; mean[n] += e * k; vari[n] += (e * e - vari[n]) * k; o.push(Math.max(-3, Math.min(3, (x[n] - mean[n]) / Math.sqrt(vari[n] + 1e-6)))); }
      return WEIGH.map((w, i) => w.reduce((a, b, j) => a + b * o[j], i ? 0 : BASE));   // how much it speaks for this beat, the last one and the one before being the first
    },
    add(n, z) { let b = 0; for (let w = 0; w < 7; w++) { const [q, p] = ways[w]; let v = 0; for (let k = 0; k < 3; k++) if (n - k >= 0 && (n - k) % q === p) v += z[k]; S[w] = S[w] * .97 + v * (q === 4 ? 1 : .75); if (S[w] > S[b]) b = w; } if (cur < 0 || S[b] > S[cur] + 1.5) cur = b; }};
}

/* ---------- three fast ears ----------
   A drum is a jump in loudness that isn't just a note sliding: each band is compared with the loudest of its neighbours a moment ago. */
function drums(hit) {
  const N = 512, F = fft(N), w = hann(N), re = new Float32Array(N), im = new Float32Array(N), BINS = 200, hist = [0, 0, 0].map(() => new Float32Array(BINS)); let n = 0;
  const ear = (id, a, b, k, floor, gap) => { let mean = 0, top = 0, last = -9, v1 = 0, v2 = 0; return (cur, old, t) => { let v = 0; for (let j = a; j < b; j++) { const o = Math.max(old[j - 1], old[j], old[j + 1]); if (cur[j] > o) v += cur[j] - o; } v /= b - a; const on = v1 > v && v1 >= v2 && v1 > mean * 1.6 + floor && v1 > top * k && t - last > gap; if (on) { last = t; hit(id, t - .005, Math.min(1, v1 / Math.max(top, floor * 2))); } top = Math.max(top * .9988, v); mean += (v - mean) * .02; v2 = v1; v1 = v; }; };
  const ears = [ear(0, 1, 5, .34, .1, .13), ear(1, 26, 140, .4, .1, .11), ear(2, 150, 199, .34, .08, .07)];
  return (x, t) => { for (let i = 0; i < N; i++) { re[i] = x[i] * w[i]; im[i] = 0; } F(re, im); const cur = hist[n % 3], old = hist[(n + 1) % 3]; for (let i = 0; i < BINS; i++) cur[i] = Math.log(1 + 3 * Math.sqrt(re[i] * re[i] + im[i] * im[i])); n++; if (n > 3) for (const e of ears) e(cur, old, t); };
}

/* ---------- all of it together ---------- */
let LEVEL = .2;    // how loud it likes its music. A room heard through a microphone needs more, or the echo hides the beat
/* sound in, frames out: 272 numbers, fifty times a second */
function eyes(rate, net, frame, quick) {
  const F = anyFft(WIN, 705), win = hann(WIN), ring = new Float32Array(8192), R = 8191, x = new Float32Array(WIN), d = new Float32Array(512), mag = new Float32Array(705), was = new Float32Array(NOTES), fs = floats(net.f.fs), fl = floats(net.f.fl), fv = floats(net.f.fv), QUICK = 110;
  let n = 0, nextNet = 706, nextDrum = 512, loud = 0, fresh = 0; const gain = () => loud > 1e-5 ? Math.min(40, LEVEL / loud) : 0;
  return {feed: resampler(rate, v => { ring[n++ & R] = v; if (n === nextDrum) { nextDrum += QUICK; if (quick) { const k = gain(); for (let i = 0; i < 512; i++) d[i] = ring[n - 512 + i & R] * k; quick(d, (n - 256) / RATE); } }
    if (n === nextNet) { nextNet += HOP; let e = 0; const s0 = n - WIN; for (let i = 0; i < WIN; i++) { x[i] = s0 + i < 0 ? 0 : ring[s0 + i & R]; e += x[i] * x[i]; } e = Math.sqrt(e / WIN); loud = e > loud ? loud + (e - loud) * (fresh < 100 ? .3 : .06) : loud + (e - loud) * .003; fresh++;
      frame(e, loud, (n - 706) / RATE, () => { const k = gain(), cur = new Float32Array(274); for (let i = 0; i < WIN; i++) x[i] *= win[i] * k; F(x, mag); let p = 0; for (let j = 0; j < NOTES; j++) { let v = 0; const a = fs[j], l = fl[j]; for (let i = 0; i < l; i++) v += mag[a + i] * fv[p++]; v = Math.log10(1 + v); cur[j] = v; cur[NOTES + j] = fresh > 1 ? Math.max(0, v - was[j]) : 0; was[j] = v; } return cur; }); } }),
    rest() { loud = 0; fresh = 0; }};
}
function EAR(rate, net, say, clock = () => 0) {
  const nets = [], tk = tracker(), past = new Array(512), KEEP = 511; let base = 0, quiet = 0, frames = 0, only = false, step = 0, pos = 0, odd = 0, slow = 25, moved = 0, wait = [], cost = 0, fed = 0;
  const bar = first(i => i > step - KEEP && i <= step ? past[i & KEEP] : null), clear = () => { for (const n of nets) n.rest(); tk.rest(); bar.rest(); past.fill(null); wait = []; frames = 0; };
  const ears = drums((id, t, v) => say(null, [id, t, v])), eye = eyes(rate, net, frame, (d, t) => { if (quiet < 40) ears(d, base + t); }), join = n => { const w = network(n); w.age = 0; nets.push(w); }; join(net);
  function frame(e, loud, t, look) {
    step++; past[step & KEEP] = null; quiet = e < 4e-4 || e < loud * .012 ? quiet + 1 : 0; frames++; if (quiet > 100) { if (quiet === 101) clear(); if (quiet % 10 === 0) say([base + t, 0, 0, .5, 4, 0, 0]); return; }
    if (only) return; const t0 = clock(), cur = look(); let b = 0, dn = 0, n = 0; for (const w of nets) { const [p, q] = w.run(cur), k = w === nets[0] ? 1 : Math.min(1, Math.max(0, w.age++ / 50 - 1)); b += p * k; dn += q * k; n += k; } b /= n; dn /= n; cur[272] = b; cur[273] = dn; past[step & KEEP] = cur; tk.step(b, dn);
    // a steady count of beats, which one odd moment can't upset. Each beat is judged two beats later, when it is clear what followed.
    const T = tk.T, n0 = Math.floor(pos); pos += 1 / T; let off = tk.phase - pos; off -= Math.round(off); if (Math.abs(off) < .2) { pos += off * .25; odd = 0; } else if (++odd > 40) { pos += off; odd = 0; bar.rest(); wait = []; }
    if (Math.abs(T / slow - 1) > .15) { if (++moved > 40) { slow = T; bar.rest(); wait = []; moved = 0; } } else { slow += (T - slow) * .05; moved = 0; }   // another tempo: earlier beats say nothing about this bar
    if (Math.floor(pos) > n0 && frames > 50) wait.push([Math.floor(pos), step - Math.round((pos - Math.floor(pos)) * T) + 1, T]);
    while (wait.length && step >= wait[0][1] + 2 * wait[0][2] + 2) { const [c, i, T] = wait.shift(); bar.add(c, bar.weigh(i, T)); }
    let meter = tk.meter, beat = tk.beat; if (bar.cur >= 0) { const [q, p] = bar.ways[bar.cur]; meter = q; beat = ((Math.round(pos - tk.phase) - p) % q + q) % q; }
    say([base + t, tk.phase, beat, tk.T / 50, meter, frames < 50 ? 0 : tk.sure, b + dn]); cost += (clock() - t0 - cost) * .02; if (nets.length > 1 && frames > 200 && cost > 8) nets.pop();   // too much for this computer: one opinion less
  }
  return {join, get room() { return cost < 4; }, feed(a, t) { const want = t - fed / rate; if (!fed || Math.abs(want - base) > .004) base = want; fed += a.length; eye.feed(a); }, rest(drumsOnly) { clear(); eye.rest(); quiet = 0; only = !!drumsOnly; }};
}
/* a whole song at once. Gives the time of every beat, its place in the bar, and how many beats the bar has. */
function WHOLE(rate, nets, sound) {
  const all = [], w = nets.map(network), diary = [], tk = tracker(diary), eye = eyes(rate, nets[0], (e, l, t, look) => { const c = look(); let b = 0, d = 0; for (const n of w) { const [p, q] = n.run(c); b += p / w.length; d += q / w.length; } c[272] = b; c[273] = d; all.push(c); tk.step(b, d); });
  eye.feed(sound); if (all.length < 100) return null; const beats = tk.back(), bar = first(i => all[i] || null), z = beats.map(([i, T]) => bar.weigh(i + 1, T)), n = beats.length, ways = bar.ways.map(([q, p]) => { const f = new Float64Array(n), v = z.map((x, i) => { let a = 0; for (let k = 0; k < 3; k++) if (i >= k && (i - k) % q === p) a += x[k]; return a * (q === 4 ? 1 : .75); }); let s = 0; for (let i = 0; i < n; i++) f[i] = s = s * .97 + v[i]; s = 0; for (let i = n - 1; i >= 0; i--) { f[i] += s; s = (s + v[i]) * .97; } return f; });
  let cur = 0; const o = {t: new Float32Array(n), beat: new Uint8Array(n), meter: new Uint8Array(n)}; for (let w = 1; w < 7; w++) if (ways[w][0] > ways[cur][0]) cur = w; for (let i = 0; i < n; i++) { let b = 0; for (let w = 1; w < 7; w++) if (ways[w][i] > ways[b][i]) b = w; if (ways[b][i] > ways[cur][i] + 3) cur = b; const [q, p] = bar.ways[cur]; o.t[i] = beats[i][0] / 50 + .01; o.beat[i] = ((i - p) % q + q) % q; o.meter[i] = q; } return o;
}

/* ---------- the worker's front door ---------- */
if (typeof importScripts === 'function') {
  let ear = null; const get = u => { importScripts(u); const n = self.EAR_NET; self.EAR_NET = null; return n; };
  onmessage = e => { const m = e.data;
    if (m.song) { const nets = []; for (const u of m.nets) try { nets.push(get(u)); } catch (x) {} const o = nets.length ? WHOLE(m.rate, nets, m.song) : null; postMessage(o); close(); }
    else if (m.rate) { ear = EAR(m.rate, get(m.nets[0]), (s, h) => postMessage([s, h]), () => performance.now()); m.port.onmessage = q => ear.feed(q.data[1], q.data[0]); postMessage('ready'); m.nets.slice(1).forEach((u, i) => setTimeout(() => { try { if (ear.room) ear.join(get(u)); } catch (x) {} }, 2500 + i * 1500)); }
    else if (ear) { LEVEL = m.level; ear.rest(m.drums); } };
}
