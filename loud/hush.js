/* © 2026 Aminur (github.com/aminurar57). All rights reserved. See LICENSE. */
/* hush.js: the garden's own sounds, soft under the music. Water against the stones, the wind that moves the branch, rain, birds in the morning, crickets at night, and a small plip where something touches the water.
   Everything is made in code. It has its own way out to the speakers, so the beat finder never hears it. It stays silent, and costs nothing, until someone turns it up. */
window.HUSH = (() => {
'use strict';
let ac = null, out, noise, vol = 0, parts = null, now = {rain: 0, day: 1, wind: .3, gust: 0, dawn: 0}, nextBird = 0, nextChirp = [0, 0], t0 = 0, off = 0;
const R = (a, b) => a + Math.random() * (b - a), clamp = v => Math.max(0, Math.min(1, v));
function start() {
  const C = window.AudioContext || window.webkitAudioContext; if (!C) return; ac = new C(); out = ac.createGain(); out.gain.value = 0; out.connect(ac.destination);
  noise = ac.createBuffer(2, ac.sampleRate * 5, ac.sampleRate); for (let c = 0; c < 2; c++) { const d = noise.getChannelData(c); let b = 0; for (let i = 0; i < d.length; i++) { const w = Math.random() * 2 - 1; b += (w - b) * .35; d[i] = b * .9 + w * .25; } for (let i = 0; i < 4000; i++) { const k = i / 4000; d[i] = d[i] * k + d[d.length - 4000 + i] * (1 - k); } }
  const loop = (type, f, q) => { const s = ac.createBufferSource(), a = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = noise; s.loop = true; s.loopEnd = 5 - 4000 / ac.sampleRate; a.type = type; a.frequency.value = f; a.Q.value = q; g.gain.value = 0; s.connect(a).connect(g).connect(out); s.start(0, R(0, 4)); return {a, g}; };
  parts = {lap: loop('bandpass', 380, .7), lick: loop('bandpass', 1250, 1.1), air: loop('lowpass', 420, .4), leaf: loop('highpass', 4200, .3), rain: loop('highpass', 1900, .3), pour: loop('lowpass', 420, .5)};
  setInterval(plan, 260);
}
const to = (p, v, s = .5) => p.setTargetAtTime(v, ac.currentTime, s);
const place = x => { if (!ac.createStereoPanner) return out; const p = ac.createStereoPanner(); p.pan.value = Math.max(-.9, Math.min(.9, x)); p.connect(out); return p; };
/* one short note: from one pitch to another, in and out softly */
function note(at, f0, f1, len, v, node, soft = .3) { const o = ac.createOscillator(), g = ac.createGain(); o.frequency.setValueAtTime(f0, at); o.frequency.exponentialRampToValueAtTime(f1, at + len); g.gain.setValueAtTime(.0001, at); g.gain.linearRampToValueAtTime(v, at + len * soft); g.gain.exponentialRampToValueAtTime(.0001, at + len); o.connect(g).connect(node); o.start(at); o.stop(at + len + .02); }
function plan() {
  if (!ac || ac.state !== 'running' || vol <= 0) return; const t = ac.currentTime, P = parts, n = now, s = t - t0, swell = .55 + .30 * Math.sin(s * .52) + .15 * Math.sin(s * .83 + 1), calm = 1 - n.rain * .5;
  to(P.lap.g.gain, .115 * swell * calm); to(P.lap.a.frequency, 330 + 130 * swell, .8); to(P.lick.g.gain, .020 * Math.max(0, Math.sin(s * 1.04 + .6)) * swell * calm, .25); const w = clamp(n.wind * (.35 + n.gust)); to(P.air.g.gain, .020 + .16 * w * w, .8); to(P.air.a.frequency, 260 + 620 * w, .8); to(P.leaf.g.gain, .012 * w * w, .6); to(P.rain.g.gain, .075 * n.rain, .8); to(P.pour.g.gain, .10 * n.rain, .8);
  if (n.rain > .3) for (let i = 0; i < 3; i++) note(t + R(.02, .28), R(900, 2600), R(500, 1200), .03, .010 * n.rain * Math.random(), place(R(-.8, .8)));
  if (n.day > .5 && n.rain < .4 && t > nextBird) { nextBird = t + (n.dawn > .3 ? R(1.6, 4.5) : R(5, 13)); const p = place(R(-.8, .8)), f = R(2300, 4300), k = 2 + (Math.random() * 4 | 0), v = R(.005, .016), kind = Math.random(); for (let i = 0; i < k; i++) { const a = t + .05 + i * (kind < .5 ? .13 : .21); if (kind < .5) note(a, f * (1 + .05 * i), f * 1.32, .08, v, p); else { note(a, f, f * .74, .11, v, p); note(a + .07, f * .8, f * .98, .07, v * .7, p); } } }
  if (n.day < .4 && n.rain < .5) nextChirp.forEach((q, i) => { if (t < q) return; nextChirp[i] = t + (i ? .92 : .68) + R(0, .10) + (Math.random() < .12 ? R(1.5, 4) : 0); const p = place(i ? .55 : -.6), f = i ? 4650 : 4150; for (let k = 0; k < 3; k++) note(t + .03 + k * .036, f, f * .985, .030, (i ? .0045 : .006) * (1 - n.day * 2), p, .4); });
}
/* loudness, 0 to 1 */
function volume(v) { v = clamp(v); if (v === vol && ac) return; vol = v; if (!ac) { if (v <= 0) return; start(); if (!ac) return; t0 = ac.currentTime; nextBird = t0 + 1; } clearTimeout(off); if (v > 0) ac.resume().catch(() => {}); else off = setTimeout(() => ac.suspend().catch(() => {}), 2500); to(out.gain, v * v * 2.6, v > 0 ? .8 : .4); }
/* called while the garden is on the screen, with its weather and hour */
let last = 0; function follow(g) { const t = performance.now(); if (t - last < 240) return; last = t; if (ac && vol > 0 && ac.state === 'suspended') ac.resume().catch(() => {}); now = {rain: clamp(g.rain), wind: g.wind, gust: g.gust, day: clamp((g.hour - 5) / 1.2) * clamp((19.3 - g.hour) / 1.2), dawn: clamp((g.hour - 5) / .6) * clamp((9 - g.hour) / 2)}; }
/* something touched the water: where, -1 to 1, and how hard */
function plip(x, s) { if (!ac || ac.state !== 'running' || vol <= 0 || s < .2) return; const t = ac.currentTime + .01, p = place(x), f = R(520, 820) * (s > 1 ? .62 : 1), v = Math.min(.05, .022 * s); note(t, f, f * 2.3, .055, v, p, .15); note(t + .045, f * 1.5, f * 2.9, .05, v * .5, p, .2); }
return {volume, follow, plip};
})();
