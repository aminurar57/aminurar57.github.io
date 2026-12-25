/* © 2026 Aminur (github.com/aminurar57). All rights reserved. See LICENSE. */
/* party.js: what happens when someone finishes every mission. A short show, then a badge with their name on it.
   The words are in content.js, under "surprise". Nothing they type leaves their browser unless they send it. */
(() => {
'use strict';
const C = window.CAMP, R = window.CREW, S = C && C.site, W0 = S && S.surprise; if (!C || !R || !W0) return;
const {HIK, DOG, BIKE, play, joint, calm} = R, PUP = C.name, L = S.links || {}, $ = id => document.getElementById(id), box = $('party'), cv = $('pcv'), g = cv.getContext('2d'), bd = $('pbadge');
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), rnd = (a, b) => a + Math.random() * (b - a), TAU = Math.PI * 2, ease = u => u * u * (3 - 2 * u), fill = s => String(s).replaceAll('{dog}', PUP);
let on = false, t = 0, last = 0, raf = 0, W = 0, H = 0, bits = [], fly = [], boom = 0, back = null, FONT = 'sans-serif', shown = false, ac = null;
const COL = ['#ffd166', '#ff4f8b', '#22e0d6', '#fff4e2', '#ff8a1f', '#b9a8ff'];

/* ---------- the cast, on a flat road ---------- */
function flower(c, r, a) { c.save(); c.rotate(a); c.fillStyle = '#ff8a1f'; c.beginPath(); for (let i = 0; i < 8; i++) { const q = i / 8 * TAU; c.moveTo(0, 0); c.arc(Math.cos(q) * r * .62, Math.sin(q) * r * .62, r * .38, 0, TAU); } c.fill(); c.fillStyle = '#ffd166'; c.beginPath(); c.arc(0, 0, r * .52, 0, TAU); c.fill(); c.restore(); }
function dog(c, T, o = {}) { const p = {}; joint(p, 'dL1', 21, -25, 0, 13, 0); joint(p, 'dL3', 26, -25, 4, 13, 0); joint(p, 'dL2', -23, -25, 0, 13, 0); joint(p, 'dL4', -17, -25, 5, 13, 0); p.dT = {m: [['t', -28, -37], ['r', Math.sin(T * 18) * 22]]}; p.dH = {m: [['r', o.head || Math.sin(T * 3) * 5, 27, -46]]}; p.dR = {m: [['t', 28, -64], ['r', (o.wind || 0) + Math.sin(T * 11) * 6]]}; p.dS = {o: 1}; p.dK = {o: 0}; p.dG = {o: 1}; p.dE = {o: 0}; play(c, DOG, p); }
function parade(x, y, k, T) {
  g.save(); g.translate(x, y); g.scale(k, k); const spin = T * 620, bob = Math.sin(T * 26) * .8;
  // banner
  g.font = `800 34px ${FONT}`; const s = fill(W0.banner), w = g.measureText(s).width + 64, x1 = -176, wave = u => Math.sin(T * 7 - u * 9) * 7 * u; g.strokeStyle = '#c9bfe0'; g.lineWidth = 2; for (const q of [-1, 1]) { g.beginPath(); g.moveTo(-146, -40); g.lineTo(x1, -58 + q * 30); g.stroke(); }
  for (const [d, c] of [[0, '#ff4f8b']]) { g.fillStyle = c; g.beginPath(); for (let i = 0; i <= 24; i++) { const u = i / 24; g.lineTo(x1 - u * w, -88 + wave(u) + d); } g.lineTo(x1 - w + 24, -58 + wave(1)); for (let i = 24; i >= 0; i--) { const u = i / 24; g.lineTo(x1 - u * w, -28 + wave(u) + d); } g.fill(); }
  g.fillStyle = '#fff'; g.textAlign = 'left'; let X = x1 - w + 38; for (const ch of s) { const u = (x1 - X) / w; g.fillText(ch, X, -46 + wave(u)); X += g.measureText(ch).width; }
  // trailer
  g.save(); g.translate(-112, bob); g.strokeStyle = '#c9bfe0'; g.lineWidth = 3; g.beginPath(); g.moveTo(24, -16); g.lineTo(80, -15); g.stroke(); g.save(); g.translate(-3, -15); g.scale(.86, .86); dog(g, T, {wind: 38}); g.restore(); g.fillStyle = '#8a4630'; g.beginPath(); g.roundRect(-36, -40, 66, 28, 4); g.fill(); g.fillStyle = '#b5683f'; g.beginPath(); g.roundRect(-38, -43, 70, 6, 3); g.fill(); g.font = `800 12px ${FONT}`; g.textAlign = 'center'; g.fillStyle = '#ffe9a8'; g.fillText(PUP, -3, -26, 58); g.translate(-4, -11); g.rotate(spin / 57); g.fillStyle = '#120b20'; g.beginPath(); g.arc(0, 0, 12, 0, TAU); g.fill(); g.strokeStyle = '#c9bfe0'; g.lineWidth = 1.500; g.beginPath(); g.moveTo(0, -8); g.lineTo(0, 8); g.moveTo(-8, 0); g.lineTo(8, 0); g.stroke(); g.restore();
  // bike and rider, one arm up
  play(g, BIKE, {w1: {m: [['t', -29, -14], ['r', spin]]}, w2: {m: [['t', 29, -14], ['r', spin]]}}); const h = {}, tr = ['r', 5, 0, -58]; joint(h, 'hL1', -3, -58, -80, 28, 100); joint(h, 'hL2', 4, -58, -76, 28, 98); joint(h, 'hA1', -3, -93, -148 + Math.sin(T * 9) * 16, 20, -18); joint(h, 'hA2', 6, -93, -52, 20, -14); h.hT = {m: [tr]}; h.hH = {m: [tr]}; for (const a of ['hA1', 'hA2']) h[a].m = [tr, ...h[a].m]; h.hS = {m: [['t', 1.500, 4]]}; g.translate(-14, 18 + bob); play(g, HIK, h); g.restore();
}
/* ---------- the show ---------- */
function burst(x, y, big) { const c = COL[Math.random() * COL.length | 0], c2 = COL[Math.random() * COL.length | 0], n = big ? 70 : 44, v = rnd(190, 300) * (big ? 1.35 : 1); for (let i = 0; i < n; i++) { const a = i / n * TAU + rnd(-.05, .05), q = v * (i % 3 ? 1 : .55); bits.push({x, y, px: x, py: y, vx: Math.cos(a) * q, vy: Math.sin(a) * q, t: 0, d: rnd(.9, 1.5), c: i % 3 ? c : c2}); } pop(big); }
function step(dt) {
  t += dt; if ((boom -= dt) < 0) { boom = t < 5 ? rnd(.22, .5) : rnd(1.1, 2.2); burst(rnd(.12, .88) * W, rnd(.1, .48) * H, t < 5 && Math.random() < .3); }
  for (const b of bits) { b.t += dt; b.px = b.x; b.py = b.y; b.vx *= 1 - dt * 1.5; b.vy = b.vy * (1 - dt * 1.5) + 95 * dt; b.x += b.vx * dt; b.y += b.vy * dt; } bits = bits.filter(b => b.t < b.d);
  for (const f of fly) { f.y += f.v * dt; f.x += Math.sin(t * f.w + f.s) * 22 * dt; f.a += f.r * dt; if (f.k && f.y < -60) { f.y = H + rnd(40, 200); f.x = rnd(0, W); } if (!f.k && f.y > H + 30) { f.y = -30; f.x = rnd(0, W); } }
}
function draw() {
  g.setTransform(cv.width / W, 0, 0, cv.height / H, 0, 0); g.clearRect(0, 0, W, H); const a = clamp(t / .5, 0, 1), q = g.createLinearGradient(0, 0, 0, H); q.addColorStop(0, `rgba(16,9,44,${a})`); q.addColorStop(.6, `rgba(58,26,92,${a})`); q.addColorStop(1, `rgba(168,52,120,${a})`); g.fillStyle = q; g.fillRect(0, 0, W, H);
  for (const f of fly) { if (!f.k) continue; g.globalAlpha = a * f.z; const s = f.z * 1.3, r = 70 * s; g.globalCompositeOperation = 'lighter'; const o = g.createRadialGradient(f.x, f.y, 0, f.x, f.y, r); o.addColorStop(0, 'rgba(255,170,70,.55)'); o.addColorStop(1, 'rgba(255,170,70,0)'); g.fillStyle = o; g.fillRect(f.x - r, f.y - r, r * 2, r * 2); g.globalCompositeOperation = 'source-over'; g.fillStyle = '#ffc873'; g.beginPath(); g.moveTo(f.x - 12 * s, f.y - 19 * s); g.lineTo(f.x + 12 * s, f.y - 19 * s); g.lineTo(f.x + 17 * s, f.y + 14 * s); g.lineTo(f.x - 17 * s, f.y + 14 * s); g.fill(); } g.globalAlpha = 1;
  g.globalCompositeOperation = 'lighter'; g.lineCap = 'round'; for (const b of bits) { g.globalAlpha = clamp((1 - b.t / b.d) * 1.6, 0, 1); g.strokeStyle = b.c; g.lineWidth = 3.200; g.beginPath(); g.moveTo(b.x - b.vx * .035, b.y - b.vy * .035); g.lineTo(b.x, b.y); g.stroke(); } g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  const k = clamp(Math.min(W / 620, H / 520), .62, 1.7), y = H * .86; g.fillStyle = '#1b1040'; g.beginPath(); g.moveTo(0, H); for (let x = 0; x <= W + 20; x += 20) g.lineTo(x, y + 6 + Math.sin(x * .006) * 5); g.lineTo(W, H); g.fill();
  const u = (t - .5) / 5.2; if (u > 0 && u < 1.15) parade(-60 + (W + 760 * k) * u, y + 5, k, t);
  for (const f of fly) if (!f.k) { g.globalAlpha = a; g.save(); g.translate(f.x, f.y); if (f.m) flower(g, 11 * f.z, f.a); else { g.rotate(f.a); g.scale(1, Math.cos(t * f.w * 3 + f.s)); g.fillStyle = f.c; g.fillRect(-6, -4, 12, 8); } g.restore(); } g.globalAlpha = 1;
  if (t > .3 && t < 4.3) { const s = fill(W0.shout), p = clamp((t - .3) / .35, 0, 1), z = 1 + 1.7 * (p - 1) ** 3 + .7 * (p - 1) ** 2; g.save(); g.globalAlpha = Math.min(p * 2, clamp((4.3 - t) * 3, 0, 1)); g.translate(W / 2, H * .3); let fs = Math.min(120, W * .15); g.font = `800 ${fs}px ${FONT}`; const mw = g.measureText(s).width; if (mw > W * .9) { fs *= W * .9 / mw; g.font = `800 ${fs}px ${FONT}`; } g.scale(z, z); g.rotate(Math.sin(t * 3) * .015); g.textAlign = 'center'; g.lineJoin = 'round'; g.lineWidth = fs * .2; g.strokeStyle = '#1e1636'; g.strokeText(s, 0, 0); g.fillStyle = '#ffd166'; g.fillText(s, 0, 0); g.restore(); }
}
function frame(now) { if (!on) return; raf = requestAnimationFrame(frame); const dt = Math.min(.04, (now - (last || now)) / 1000); last = now; try { step(dt); draw(); } catch (e) { console.error(e); on = false; } if (!shown && t > 4.1) reveal(); }
function size() { W = box.clientWidth; H = box.clientHeight; const d = Math.min(devicePixelRatio || 1, 2, Math.sqrt(2.4e6 / (W * H))); cv.width = W * d; cv.height = H * d; FONT = getComputedStyle(document.body).fontFamily; }

/* ---------- a little fanfare ---------- */
const quiet = () => { try { return localStorage.getItem('muted') === '1'; } catch (e) { return false; } };
function note(f, a, d, v, ty = 'triangle', f2) { const o = ac.createOscillator(), q = ac.createGain(); o.type = ty; o.frequency.setValueAtTime(f, a); if (f2) o.frequency.exponentialRampToValueAtTime(f2, a + d); q.gain.setValueAtTime(.0001, a); q.gain.linearRampToValueAtTime(v, a + .01); q.gain.exponentialRampToValueAtTime(.0001, a + d); o.connect(q).connect(ac.out); o.start(a); o.stop(a + d + .03); }
function pop(big) { if (!ac || ac.state !== 'running') return; const a = ac.currentTime, s = ac.createBufferSource(), f = ac.createBiquadFilter(), q = ac.createGain(); s.buffer = ac.nz; f.type = 'lowpass'; f.frequency.setValueAtTime(big ? 1500 : 2600, a); f.frequency.exponentialRampToValueAtTime(200, a + .5); q.gain.setValueAtTime(shown ? .05 : .16, a); q.gain.exponentialRampToValueAtTime(.0001, a + .55); s.connect(f).connect(q).connect(ac.out); s.start(a, Math.random() * .4); s.stop(a + .6); }
function fanfare() { if (quiet()) return; try { if (!ac) { ac = new (window.AudioContext || window.webkitAudioContext)(); ac.out = ac.createGain(); ac.out.gain.value = .7; const c = ac.createDynamicsCompressor(); ac.out.connect(c).connect(ac.destination); ac.nz = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = ac.nz.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; } ac.resume(); const a = ac.currentTime + .12, hz = m => 440 * 2 ** ((m - 69) / 12), B = .16; [[62, 0, 1], [66, 1, 1], [69, 2, 1], [74, 3, 3], [69, 6, 1], [74, 7, 5], [71, 13, 1], [74, 14, 1], [78, 15, 3], [76, 18, 1], [74, 19, 1], [81, 20, 7]].forEach(([m, s, l]) => { note(hz(m), a + s * B, l * B + .18, .16, 'sawtooth'); note(hz(m), a + s * B, l * B + .2, .14); note(hz(m - 12), a + s * B, l * B + .15, .1, 'square'); }); for (const [r, s] of [[38, 0], [38, 3], [45, 7], [43, 13], [38, 15], [45, 18], [38, 20]]) { note(hz(r), a + s * B, .5, .3); note(130, a + s * B, .16, .4, 'sine', 45); } for (let i = 0; i < 8; i++) note(hz(86 + [0, 4, 7, 12][i % 4]), a + 20 * B + i * .07, .4, .05, 'sine'); } catch (e) {} }

/* ---------- the badge ---------- */
const today = () => new Date().toLocaleDateString('en-GB', {day: 'numeric', month: 'long', year: 'numeric'});
function badge() {
  const c = bd.getContext('2d'), N = 1080; bd.width = bd.height = N; const who = $('pname').value.trim(), F = getComputedStyle(document.body).fontFamily, q = c.createLinearGradient(0, 0, 0, N); q.addColorStop(0, '#24124f'); q.addColorStop(.45, '#8a2f86'); q.addColorStop(.72, '#ff7a6b'); q.addColorStop(1, '#ffb46b'); c.fillStyle = q; c.fillRect(0, 0, N, N);
  c.fillStyle = '#fff'; for (let i = 0; i < 60; i++) { c.globalAlpha = .3 + (i * 37 % 60) / 100; c.fillRect((i * 197) % N, (i * 89) % 420, 4, 4); } c.globalAlpha = 1; c.fillStyle = '#ffe9a8'; c.beginPath(); c.arc(790, 640, 105, 0, TAU); c.fill();
  for (const [k, b, h, f] of [[0, 800, 330, '#7b3c94'], [1, 860, 240, '#4a2672']]) { const r = R.RIDGE[k].a; c.fillStyle = f; c.beginPath(); c.moveTo(0, N); r.forEach((v, i) => c.lineTo(i / (r.length - 1) * N, b - v * h)); c.lineTo(N, N); c.fill(); }
  c.fillStyle = '#1b1040'; c.beginPath(); c.moveTo(0, N); for (let x = 0; x <= N; x += 20) c.lineTo(x, 880 - Math.sin(x / N * Math.PI) * 40); c.lineTo(N, N); c.fill();
  c.save(); c.translate(545, 850); c.scale(4.1, 4.1); dog(c, .35, {head: -4}); c.fillStyle = '#ff4f8b'; c.beginPath(); c.moveTo(20, -44); c.lineTo(25, -30); c.lineTo(30, -44); c.lineTo(27, -45); c.lineTo(25, -38); c.lineTo(23, -45); c.fill(); c.fillStyle = '#ffd166'; c.beginPath(); c.arc(25, -26, 7, 0, TAU); c.fill(); c.strokeStyle = '#c98a1f'; c.lineWidth = 1.300; c.stroke(); c.fillStyle = '#b3265e'; c.textAlign = 'center'; c.font = `800 7px ${F}`; c.fillText('10', 25, -23.500); c.restore();
  const put = (s, y, z, col, w = 940) => { let f = z; c.font = `800 ${f}px ${F}`; const m = c.measureText(s).width; if (m > w) { f *= w / m; c.font = `800 ${f}px ${F}`; } c.lineJoin = 'round'; c.lineWidth = f * .17; c.strokeStyle = '#1e1636'; c.textAlign = 'center'; c.strokeText(s, N / 2, y); c.fillStyle = col; c.fillText(s, N / 2, y); };
  put(fill(W0.badge), 170, 124, '#ffd166'); if (who) put(who, 285, 84, '#fff'); let gm = 0; try { gm = (localStorage.getItem('gems') || '').split(',').filter(Boolean).length; } catch (e) {}
  c.textAlign = 'center'; c.fillStyle = '#fff4e2'; c.font = `700 40px ${F}`; c.fillText(`10 of 10 missions${gm ? `, ${gm} hidden ${gm === 1 ? 'gem' : 'gems'}` : ''}`, N / 2, 958); c.font = `500 32px ${F}`; c.fillStyle = '#d9c8ee'; c.fillText(`${today()}   aminurar57.github.io`, N / 2, 1012); links();
}
const message = () => { const n = $('pname').value.trim(); return fill(W0.message).replace('{name}', n ? `${n} here. ` : ''); };
function links() { $('pwa').hidden = !L.whatsapp; if (L.whatsapp) $('pwa').href = `https://wa.me/${encodeURIComponent(L.whatsapp)}?text=${encodeURIComponent(message())}`; $('pli').hidden = !L.linkedin; if (L.linkedin) $('pli').href = L.linkedin; }
const note2 = s => { $('pnote').textContent = s; };
async function copy() { try { await navigator.clipboard.writeText(message()); note2('Your message is copied. Just paste it in the chat.'); } catch (e) { note2(`Say: "${message()}"`); } }
$('pli').addEventListener('click', copy); $('pname').addEventListener('input', badge);
$('psave').addEventListener('click', () => bd.toBlob(async b => { const f = new File([b], 'camp-badge.png', {type: 'image/png'}); try { if (matchMedia('(pointer: coarse)').matches && navigator.canShare && navigator.canShare({files: [f]})) { await navigator.share({files: [f], text: message()}); return; } } catch (e) { if (e.name === 'AbortError') return; } const a = document.createElement('a'), u = URL.createObjectURL(b); a.href = u; a.download = 'camp-badge.png'; a.click(); setTimeout(() => URL.revokeObjectURL(u), 4000); note2('Badge saved. Attach it to your message if you like.'); }, 'image/png'));

/* ---------- open and close ---------- */
function reveal() { shown = true; $('pcard').hidden = false; badge(); $('pclose').focus({preventScroll: true}); }
function open() {
  if (on || !box.hidden) return; back = document.activeElement; box.hidden = false; $('pcard').hidden = true; shown = false; document.documentElement.classList.add('cosying'); C.pause(true); $('ptitle').textContent = fill(W0.title); $('ptext').textContent = fill(W0.text); note2(''); size(); t = 0; last = 0; bits = []; boom = .5; fly = [];
  if (calm) { on = false; t = 9; draw(); reveal(); return; }
  for (let i = 0; i < 12; i++) fly.push({k: 1, x: rnd(0, W), y: H * rnd(.7, 2), v: -rnd(26, 60), z: rnd(.45, 1), w: rnd(.4, 1), s: rnd(0, 6), a: 0, r: 0}); for (let i = 0; i < 70; i++) fly.push({x: rnd(0, W), y: -rnd(10, H * 1.3), v: rnd(70, 160), z: rnd(.6, 1.2), w: rnd(.8, 2), s: rnd(0, 6), a: rnd(0, 6), r: rnd(-3, 3), m: i % 3 === 0, c: COL[i % COL.length]});
  on = true; fanfare(); raf = requestAnimationFrame(frame);
}
function close() { on = false; cancelAnimationFrame(raf); box.hidden = true; document.documentElement.classList.remove('cosying'); C.pause(false); if (ac) ac.suspend(); if (location.hash === '#bravo') history.replaceState(null, '', location.pathname); if (back && back.focus) back.focus({preventScroll: true}); }
$('pclose').addEventListener('click', close); cv.addEventListener('click', () => { if (shown) close(); else t = Math.max(t, 4.1); });
box.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Tab') { const f = [...$('pcard').querySelectorAll('button,a[href],input')].filter(x => !x.hidden), i = f.indexOf(document.activeElement); if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); } else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); } } });
addEventListener('keydown', e => { if (e.key === 'Escape' && !box.hidden) close(); }, true); new ResizeObserver(() => { if (!box.hidden) { size(); if (!on) draw(); } }).observe(box);
window.PARTY = {open, close, get state() { return {on, t, shown}; }}; if (location.hash === '#bravo') open();
})();
