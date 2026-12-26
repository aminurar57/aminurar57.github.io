/* © 2026 Aminur (github.com/aminurar57). All rights reserved. See LICENSE. The small network in ear-net.js is BeatNet's, see there. */
/* ear.js: finds the beat. It runs in a worker of its own, so a slow picture can never make it miss a beat, and it works on the
   sound's own clock, so it always knows exactly when something happened.
   1. The sound is brought to 22,050 samples a second and turned into 136 notes, 50 times a second.
   2. A small network that has listened to a lot of music says how much each moment feels like a beat, or like the first beat of a bar.
   3. A tracker then follows every tempo from 55 to 214 and every place in the bar at once, and keeps whichever story fits best.
   4. Next to that, three fast ears listen 200 times a second for the drums: low, middle and high.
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
function network(net) {
  const {at, buf} = net, f = k => new Float32Array(buf, at[k][0], at[k][1]), m = k => { const [o, r, c] = at[k], q = new Int8Array(buf, o, r * c), s = f(k + '_s'), w = new Float32Array(r * c); for (let i = 0; i < r; i++) for (let j = 0; j < c; j++) w[i * c + j] = q[i * c + j] * s[i]; return w; };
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
function tracker() {
  const LO = 14, HI = 55, NT = HI - LO + 1, OBS = 16, LAM = 100, FLOOR = -30, off = new Int32Array(NT + 1); for (let j = 0; j < NT; j++) off[j + 1] = off[j] + LO + j; const N = off[NT], tr = new Float32Array(NT * NT), pri = new Float32Array(NT), beats = [], end = new Float32Array(NT);
  for (let a = 0; a < NT; a++) { let s = 0; for (let b = 0; b < NT; b++) s += tr[a * NT + b] = Math.exp(-LAM * Math.abs((LO + b) / (LO + a) - 1)); for (let b = 0; b < NT; b++) tr[a * NT + b] = Math.log(tr[a * NT + b] / s + 1e-12); pri[a] = -.5 * (Math.log2((LO + a) / 26) / .6) ** 2 - Math.log(LO + a); }
  for (const m of [3, 4]) { const b0 = beats.length; for (let k = 0; k < m; k++) beats.push({m, k, prev: b0 + (k + m - 1) % m, alt: k ? -1 : m === 3 ? 6 : 2}); }
  let P = beats.map(() => new Float32Array(N)), Q = beats.map(() => new Float32Array(N));
  const me = {T: 25, phase: 0, beat: 0, meter: 4, sure: 0,
    rest() { for (const p of P) for (let j = 0; j < NT; j++) for (let i = off[j]; i < off[j + 1]; i++) p[i] = pri[j]; },
    step(b, d) {
      const lb = Math.log(Math.max(1e-4, b)), ld = Math.log(Math.max(1e-4, d)), ln = Math.log(Math.max(1e-4, (1 - Math.min(.9999, b + d)) / (OBS - 1))); let best = -1e30, bb = 0, bi = 0, bj = 0;
      for (let n = 0; n < 7; n++) { const B = beats[n], p = P[n], q = Q[n], e = P[B.prev], o = B.k ? lb : ld, alt = B.alt < 0 ? null : P[B.alt];
        for (let j = 0; j < NT; j++) { const l = off[j + 1] - 1; end[j] = alt ? Math.max(e[l], alt[l] - 7) : e[l]; }
        for (let j = 0; j < NT; j++) { const a = off[j], L = LO + j, nb = L / OBS; let v = -1e30; for (let k = Math.max(0, j - 9), k1 = Math.min(NT - 1, j + 9); k <= k1; k++) { const w = end[k] + tr[k * NT + j]; if (w > v) v = w; } q[a] = v + o; for (let i = 1; i < L; i++) q[a + i] = p[a + i - 1] + (i < nb ? o : ln); for (let i = 0; i < L; i++) if (q[a + i] > best) { best = q[a + i]; bb = n; bj = j; bi = i; } } }
      for (const q of Q) for (let i = 0; i < N; i++) { const v = q[i] - best; q[i] = v > FLOOR ? v : FLOOR; } [P, Q] = [Q, P];
      const T = LO + bj, ph = bi / T; let alt = FLOOR; for (const p of P) for (let j = 0; j < NT; j++) { const L = LO + j; for (let k = 0, i = off[j]; k < L; k += 2, i += 2) { let e = k / L - ph; e -= Math.round(e); if ((e > .2 || e < -.2) && p[i] > alt) alt = p[i]; } }
      me.T = T; me.phase = ph; me.beat = beats[bb].k; me.meter = beats[bb].m; me.sure = 1 - Math.exp(alt / 6);
    }}; me.rest(); return me;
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
function EAR(rate, net, say) {
  const nn = network(net), tk = tracker(), F = anyFft(WIN, 705), win = hann(WIN), ring = new Float32Array(8192), R = 8191, x = new Float32Array(WIN), d = new Float32Array(512), mag = new Float32Array(705), cur = new Float32Array(272), was = new Float32Array(NOTES);
  const g = k => new Float32Array(net.buf, net.at[k][0], net.at[k][1]), fs = g('fs'), fl = g('fl'), fv = g('fv'), QUICK = 110; let n = 0, base = 0, nextNet = 706, nextDrum = 512, loud = 0, quiet = 0, frames = 0, only = false;
  const ears = drums((id, t, v) => say(null, [id, t, v]));
  const more = resampler(rate, v => { ring[n++ & R] = v; if (n === nextDrum) { nextDrum += QUICK; const k = gain(); for (let i = 0; i < 512; i++) d[i] = ring[n - 512 + i & R] * k; if (quiet < 40) ears(d, base + (n - 256) / RATE); } if (n === nextNet) { nextNet += HOP; frame(); } });
  const gain = () => loud > 1e-5 ? Math.min(40, LEVEL / loud) : 0;
  function frame() {
    let e = 0; const s0 = n - WIN; for (let i = 0; i < WIN; i++) { x[i] = s0 + i < 0 ? 0 : ring[s0 + i & R]; e += x[i] * x[i]; } e = Math.sqrt(e / WIN); loud = e > loud ? loud + (e - loud) * (frames < 100 ? .3 : .06) : loud + (e - loud) * .003;
    quiet = e < 4e-4 || e < loud * .012 ? quiet + 1 : 0; frames++; if (quiet > 100) { if (quiet === 101) { nn.rest(); tk.rest(); frames = 0; } if (quiet % 10 === 0) say([base + (n - 706) / RATE, 0, 0, .5, 4, 0, 0]); return; }
    if (only) return;
    const k = gain(); for (let i = 0; i < WIN; i++) x[i] *= win[i] * k; F(x, mag); let p = 0; for (let j = 0; j < NOTES; j++) { let v = 0; const a = fs[j], l = fl[j]; for (let i = 0; i < l; i++) v += mag[a + i] * fv[p++]; v = Math.log10(1 + v); cur[j] = v; cur[NOTES + j] = frames > 1 ? Math.max(0, v - was[j]) : 0; was[j] = v; }
    const [b, dn] = nn.run(cur); tk.step(b, dn); say([base + (n - 706) / RATE, tk.phase, tk.beat, tk.T / 50, tk.meter, frames < 60 ? 0 : tk.sure, b + dn]);
  }
  let fed = 0;
  return {feed(a, t) { const want = t - fed / rate; if (!fed || Math.abs(want - base) > .004) base = want; fed += a.length; more(a); }, rest(drumsOnly) { nn.rest(); tk.rest(); frames = 0; loud = 0; quiet = 0; only = !!drumsOnly; }};
}
let LEVEL = .12;

/* ---------- the worker's front door ---------- */
if (typeof importScripts === 'function') { let ear = null; onmessage = e => { const m = e.data; if (m.rate) { importScripts(m.net); const b = atob(self.EAR_NET.data), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); ear = EAR(m.rate, {at: self.EAR_NET.at, buf: u.buffer}, (s, h) => postMessage([s, h])); self.EAR_NET = null; m.port.onmessage = q => ear.feed(q.data[1], q.data[0]); postMessage('ready'); } else if (ear) ear.rest(m === 'drums'); }; }
