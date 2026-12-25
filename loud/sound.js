/* © 2026 Aminur (github.com/aminurar57). All rights reserved. See LICENSE. */
/* sound.js: where the music comes from, and what the visuals hear in it.
   Four sources: the microphone, a browser tab's own sound, a song file, or a tune this page plays itself.
   Nothing is recorded or sent anywhere. The page only looks at the sound as it passes. */
window.SOUND = (() => {
'use strict';
const BINS = 256, WAVE = 512, F0 = 32, F1 = 14000;
let ac = null, an = null, out = null, src = null, stream = null, kind = '', el = null, list = [], li = 0, tune = null, onend = () => {};
let fd, td, map = [], raw = new Float32Array(BINS), prevRaw = new Float32Array(BINS);
const S = {spec: new Float32Array(BINS), wave: new Float32Array(WAVE), bass: 0, mid: 0, high: 0, vol: 0, kick: 0, beats: 0, bpm: 0, conf: 0, quiet: true, gain: 1, since: 9, kind: () => kind, name: ''};
function init() {
  if (!ac) { ac = new (window.AudioContext || window.webkitAudioContext)(); an = ac.createAnalyser(); an.fftSize = 4096; an.smoothingTimeConstant = 0; an.minDecibels = -95; an.maxDecibels = -12; out = ac.createGain(); out.gain.value = .85; out.connect(ac.destination); fd = new Uint8Array(an.frequencyBinCount); td = new Float32Array(an.fftSize);
    const hz = ac.sampleRate / an.fftSize; map = Array.from({length: BINS}, (_, i) => { const a = F0 * (F1 / F0) ** (i / BINS), b = F0 * (F1 / F0) ** ((i + 1) / BINS); return [a / hz, Math.max(b / hz, a / hz + 1)]; }); }
  return ac.resume();
}
function stop() { if (tune) { tune.stop(); tune = null; } if (src) { try { src.disconnect(); } catch (e) {} src = null; } if (stream) { stream.getTracks().forEach(t => t.stop()); stream = null; } if (el) { el.pause(); if (el.url) URL.revokeObjectURL(el.url); el.removeAttribute('src'); el = null; } if (an) { try { an.disconnect(); } catch (e) {} } kind = ''; S.name = ''; peak = .2; hist.length = 0; env.fill(0); ei = 0; S.conf = 0; S.bpm = 0; S.beats = 0; }
/* ---------- the four sources ---------- */
async function mic() { const s = await navigator.mediaDevices.getUserMedia({audio: {echoCancellation: false, noiseSuppression: false, autoGainControl: false}}); await init(); stop(); stream = s; src = ac.createMediaStreamSource(s); src.connect(an); kind = 'mic'; S.name = 'Listening through the microphone'; watch(); }
async function tab() {   // the browser needs a picture to share sound, so the picture is switched off straight away
  const s = await navigator.mediaDevices.getDisplayMedia({video: true, audio: {echoCancellation: false, noiseSuppression: false, autoGainControl: false, suppressLocalAudioPlayback: false}, systemAudio: 'include', selfBrowserSurface: 'exclude', surfaceSwitching: 'include', preferCurrentTab: false});
  if (!s.getAudioTracks().length) { s.getTracks().forEach(t => t.stop()); const e = new Error('nosound'); e.name = 'NoSound'; throw e; }
  await init(); stop(); stream = s; s.getVideoTracks().forEach(t => { t.enabled = false; }); src = ac.createMediaStreamSource(new MediaStream(s.getAudioTracks())); src.connect(an); kind = 'tab'; S.name = 'Listening to shared sound'; watch(); }
function watch() { const t = stream.getAudioTracks()[0], st = stream; t.addEventListener('ended', () => { if (stream === st) { stop(); onend('ended'); } }); }
async function files(fs) { const a = [...fs].filter(f => /^audio|^video/.test(f.type) || /\.(mp3|m4a|aac|wav|ogg|opus|flac|webm|mp4)$/i.test(f.name)); if (!a.length) { const e = new Error('type'); e.name = 'NotAudio'; throw e; } await init(); stop(); list = a; li = 0; await song(); }
async function song() { if (el) { el.pause(); URL.revokeObjectURL(el.url); } if (src) { try { src.disconnect(); } catch (e) {} } const f = list[li]; el = new Audio(); el.url = URL.createObjectURL(f); el.src = el.url; const me = el; src = ac.createMediaElementSource(el); src.connect(an); an.disconnect(); an.connect(out); kind = 'file'; S.name = f.name.replace(/\.[^.]+$/, ''); el.addEventListener('ended', () => { if (el === me) skip(1); }); try { await el.play(); } catch (e) { stop(); e.name = 'NotAudio'; throw e; } }
async function skip(d) { if (kind === 'file') { li = (li + d + list.length) % list.length; await song(); } else if (kind === 'tune') play((tune.i + d + TUNES.length) % TUNES.length); }
async function play(i) { await init(); stop(); an.connect(out); kind = 'tune'; tune = makeTune(i); S.name = TUNES[i].name; }
const paused = () => kind === 'file' ? el.paused : kind === 'tune' ? tune.held : false;
function toggle() { if (kind === 'file') el.paused ? el.play() : el.pause(); else if (kind === 'tune') tune.hold(!tune.held); return paused(); }

/* ---------- three tunes, written for this page and played live ---------- */
const TUNES = [
  {name: 'Built-in tune: Marigold', bpm: 124, ch: [[45, 57, 60, 64, 67], [41, 53, 57, 60, 64], [48, 55, 60, 64, 67], [43, 55, 59, 62, 67]], four: 1, lead: [76, 0, 79, 0, 81, 0, 79, 76, 0, 74, 0, 76, 0, 72, 0, 74]},
  {name: 'Built-in tune: Night bus', bpm: 100, ch: [[38, 57, 62, 65, 69], [34, 53, 58, 62, 65], [41, 53, 57, 60, 65], [36, 55, 60, 64, 67]], four: 0, lead: [81, 0, 0, 77, 0, 0, 76, 0, 77, 0, 0, 74, 0, 72, 0, 0]},
  {name: 'Built-in tune: Pressure cooker', bpm: 140, ch: [[40, 55, 59, 64, 67], [40, 55, 59, 64, 66], [36, 55, 60, 64, 67], [35, 54, 59, 63, 66]], four: 1, hard: 1, lead: [88, 86, 83, 0, 88, 86, 83, 79, 88, 0, 86, 0, 83, 0, 79, 76]}];
function makeTune(i) {
  const t = TUNES[i], g = ac.createGain(), side = ac.createGain(), echo = ac.createDelay(1), fb = ac.createGain(), nz = ac.createBuffer(1, ac.sampleRate, ac.sampleRate), d = nz.getChannelData(0); for (let k = 0; k < d.length; k++) d[k] = Math.random() * 2 - 1; const cp = ac.createDynamicsCompressor(); cp.threshold.value = -14; g.connect(cp).connect(an); side.connect(g); echo.delayTime.value = 45 / t.bpm; fb.gain.value = .36; echo.connect(fb).connect(echo); echo.connect(side); g.gain.value = .8;
  let step = 0, next = ac.currentTime + .1, live = true, id = 0; const hz = m => 440 * 2 ** ((m - 69) / 12), S16 = 15 / t.bpm;
  const tone = (f, a, l, v, ty, to, cut, f2) => { const o = ac.createOscillator(), q = ac.createGain(); let n = o; o.type = ty; o.frequency.setValueAtTime(f, a); if (f2) o.frequency.exponentialRampToValueAtTime(f2, a + l * .7); if (cut) { const b = ac.createBiquadFilter(); b.type = 'lowpass'; b.Q.value = t.hard ? 7 : 3; b.frequency.setValueAtTime(cut, a); b.frequency.exponentialRampToValueAtTime(Math.max(90, cut * .25), a + l); o.connect(b); n = b; } q.gain.setValueAtTime(.0001, a); q.gain.linearRampToValueAtTime(v, a + .006); q.gain.exponentialRampToValueAtTime(.0001, a + l); n.connect(q).connect(to); o.start(a); o.stop(a + l + .02); return q; };
  const hiss = (a, l, f, v, ty = 'highpass') => { const s = ac.createBufferSource(), b = ac.createBiquadFilter(), q = ac.createGain(); s.buffer = nz; b.type = ty; b.frequency.value = f; q.gain.setValueAtTime(v, a); q.gain.exponentialRampToValueAtTime(.0001, a + l); s.connect(b).connect(q).connect(g); s.start(a, Math.random() * .5); s.stop(a + l + .02); };
  const rnd = n => { const s = Math.sin(n * 91.7 + i * 13.1) * 43758.5; return s - Math.floor(s); };
  function sched() { if (!live || me.held) return; if (next < ac.currentTime - .4) next = ac.currentTime + .05; while (next < ac.currentTime + (document.hidden ? 1.5 : .22)) { const s = step % 16, bar = step >> 4, sec = bar % 16, c = t.ch[(bar >> (t.hard ? 1 : 0)) % 4], a = next, brk = sec >= 6 && sec < 8, full = sec >= 8, S = S16;
      const kick = !brk && (t.four ? s % 4 === 0 : [0, 6, 10].includes(s)) || brk && sec === 7 && s >= 8 && s % 2 === 0; if (kick) { tone(150, a, .3, 1, 'sine', g, 0, 42); hiss(a, .012, 2000, .2); side.gain.cancelScheduledValues(a); side.gain.setValueAtTime(.25, a); side.gain.linearRampToValueAtTime(1, a + S * 3); }
      if (!brk && (s === 4 || s === 12)) { hiss(a, .16, 1500, .5, 'bandpass'); hiss(a, .09, 5000, .16); } if (sec >= 2) hiss(a, s % 4 === 2 ? .1 : .035, 8000, s % 4 === 2 ? .2 : .09); if (brk && sec === 7) hiss(a, .06, 1200 + s * 260, .05 + s * .014, 'bandpass');
      if (s === 0) for (const m of c.slice(1)) for (const dt of [-6, 6]) { const q = tone(hz(m), a, S * 16, brk ? .05 : .042, 'sawtooth', side, brk ? 500 + 1500 * (sec - 5) : full ? 2600 : 1300); q.gain.setValueAtTime(brk ? .05 : .042, a + S * 12); }
      if (!brk && (t.hard ? s % 2 === 0 || s % 4 === 3 : [2, 3, 6, 7, 10, 11, 14, 15].includes(s))) tone(hz(c[0] + (t.hard && s % 8 === 6 ? 12 : 0)), a, S * 1.7, .42, 'sawtooth', side, t.hard ? 400 + 1300 * rnd(step) : 700);
      if (sec >= 4 || brk) { const m = c[1 + (s * 3 + bar) % 4] + 12; if (rnd(step) > .25) tone(hz(m), a, S * 2.2, .09, 'square', side, 2600).connect(echo); } if (full && t.lead[s]) tone(hz(t.lead[s] + (bar % 4 === 3 ? -2 : 0)), a, S * 2.6, .12, 'sawtooth', side, 4200).connect(echo); if (s === 0 && (sec === 0 || sec === 8)) hiss(a, 1.4, 4500, .28);
      next += S; step++; } }
  const me = {i, held: false, stop() { live = false; clearInterval(id); try { g.disconnect(); cp.disconnect(); } catch (e) {} }, hold(v) { me.held = v; g.gain.setTargetAtTime(v ? 0 : .8, ac.currentTime, .05); if (!v) next = ac.currentTime + .08; }}; id = setInterval(sched, 60); sched(); return me;
}

/* ---------- listening ----------
   1. The spectrum is grouped into 256 bands, spaced the way we hear pitch.
   2. An automatic volume control keeps a quiet phone and a loud speaker looking alike.
   3. A beat is a sudden jump in low sound, compared with the last second or so.
   4. For the tempo, the last eight seconds are slid over themselves. The shift where they line up best is one beat. */
let peak = .2; const hist = [], EN = 480, env = new Float32Array(EN); let clock = 0, lastBeat = -9, ei = 0, carry = 0, hold = 0, look = 0;
function tempo() {
  let m = 0; for (let i = 0; i < EN; i++) m += env[i]; m /= EN; const x = new Float32Array(EN); let e0 = 1e-6; for (let i = 0; i < EN; i++) { x[i] = Math.min(env[(ei + i) % EN], m * 6) - m; e0 += x[i] * x[i]; } if (ei < 200) return;
  const ac1 = l => { let v = 0; for (let i = l; i < EN; i++) v += x[i] * x[i - l]; return v / e0 * EN / (EN - l); }, c = []; for (let l = 18; l <= 124; l++) c[l] = ac1(l); let best = 0, at = 0; for (let l = 20; l <= 60; l++) { const w = Math.exp(-.5 * (Math.log2(l / 29) / .75) ** 2), v = (c[l] + .6 * Math.max(c[2 * l - 1] || 0, c[2 * l], c[2 * l + 1] || 0)) * w; if (v > best) { best = v; at = l; } }
  if (!at) return; const a = c[at - 1], b = c[at], d = c[at + 1], o = a + d - 2 * b < 0 ? (a - d) / (2 * (a + d - 2 * b)) : 0; let l = at + Math.max(-.5, Math.min(.5, o)); const l2 = Math.round(l * 2); if (c[l2] > .1 && l2 < 124) { const p = c[l2 - 1], q = c[l2], n = c[l2 + 1], z = p + n - 2 * q; if (z < 0) l = (l2 + Math.max(-.5, Math.min(.5, (p - n) / (2 * z)))) / 2; }
  const bpm = 3600 / l; S.conf += (Math.max(0, Math.min(1, b * 1.6)) - S.conf) * .4; if (S.conf > .25) S.bpm = S.bpm && Math.abs(S.bpm - bpm) < 9 ? S.bpm + (bpm - S.bpm) * .3 : bpm;
}
function listen(dt, sense) {
  clock += dt; S.since += dt; S.kick *= Math.exp(-dt * 5.2); const live = an && kind && !paused(); if (live) { an.getByteFrequencyData(fd); an.getFloatTimeDomainData(td); }
  let sum = 0, flux = 0, top = 0; for (let i = 0; i < BINS; i++) { let v = 0; if (live) { const [a, b] = map[i], a0 = Math.floor(a); if (b - a <= 1.01) { const f = a - a0; v = fd[a0] * (1 - f) + fd[a0 + 1] * f; } else { for (let k = a0; k < b; k++) v = Math.max(v, fd[k]); } v = v / 255 * (.78 + .5 * i / BINS); v = Math.max(0, v - .3) / .7; } prevRaw[i] = raw[i]; raw[i] = v; sum += v; top = Math.max(top, v); if (i < 62) flux += Math.max(0, v - prevRaw[i]); }
  peak = Math.max(top, peak + (Math.max(top, .12) - peak) * (1 - Math.exp(-dt * .35))); const g = Math.min(5, 1.06 / Math.max(.16, peak)) * sense; S.gain = g; S.quiet = !live || top < .05;
  const up = 1 - Math.exp(-dt * 38), dn = 1 - Math.exp(-dt * 9); let B = 0, M = 0, H = 0; for (let i = 0; i < BINS; i++) { const v = Math.min(1.15, (raw[i] * g) ** 1.35); S.spec[i] += (v - S.spec[i]) * (v > S.spec[i] ? up : dn); if (i < 62) B += S.spec[i]; else if (i < 165) M += S.spec[i]; else H += S.spec[i]; }
  B = Math.min(1.2, B / 62 * 1.55); M = Math.min(1.2, M / 103 * 1.7); H = Math.min(1.2, H / 91 * 2.1); S.bass = B; S.mid = M; S.high = H; S.vol = (B + M + H) / 3;
  // waveform, starting where the line crosses zero so that it holds still
  if (live) { let z = 0; for (let k = 1; k < 1400; k++) if (td[k - 1] < 0 && td[k] >= 0) { z = k; break; } let mx = .02; for (let k = 0; k < WAVE * 4; k++) mx = Math.max(mx, Math.abs(td[z + k] || 0)); const n = Math.min(12, .8 / mx) * (S.quiet ? 0 : Math.min(1, .35 + S.vol)); for (let k = 0; k < WAVE; k++) S.wave[k] += (td[z + k * 4] * n - S.wave[k]) * .75; } else for (let k = 0; k < WAVE; k++) S.wave[k] *= .9;
  // beats
  hist.push(flux); if (hist.length > 50) hist.shift(); const mean = hist.reduce((a, b) => a + b, 0) / hist.length, dev = Math.sqrt(hist.reduce((a, b) => a + (b - mean) ** 2, 0) / hist.length); S.hit = false;
  hold = Math.max(hold, flux); carry += dt * 60; while (carry >= 1) { env[ei % EN] = hold; ei++; hold = 0; carry -= 1; } look += dt; if (look > .5) { look = 0; if (live && !S.quiet) tempo(); else S.conf *= .7; }
  const gap = S.conf > .4 && S.bpm ? Math.max(.335, 60 / S.bpm * .72) : .335; if (live && !S.quiet && hist.length > 14 && flux > mean + dev * 1.35 + .35 && clock - lastBeat > gap) { lastBeat = clock; S.since = 0; S.kick = 1; S.beats++; S.hit = true; }   // never more than three pulses a second
}
return Object.defineProperties(S, Object.getOwnPropertyDescriptors({BINS, WAVE, TUNES, init, mic, tab, files, play, skip, stop, toggle, listen, isPaused: paused, can: {mic: !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia), tab: !!(navigator.mediaDevices && navigator.mediaDevices.getDisplayMedia) && !matchMedia('(pointer: coarse)').matches}, set onend(f) { onend = f; }, get stream() { return out; }, get ctx() { return ac; }, tap(node) { an.connect(node); }, untap(node) { try { an.disconnect(node); } catch (e) {} }, get tune() { return tune ? tune.i : -1; }}));
})();
