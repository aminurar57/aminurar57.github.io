/* © 2026 Aminur (github.com/aminurar57). All rights reserved. See LICENSE. */
/* loud.js: runs the picture. Each frame: listen, draw the scene over the last picture, blur a small copy for the glow, combine. */
(() => {
'use strict';
const $ = id => document.getElementById(id), cv = $('cv'), body = document.body, S = window.SOUND, SC = window.SCENES, G = window.GRUMPY, TAU = Math.PI * 2, reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const MIRRORS = ['Off', 'Left and right', 'Four ways', '6 slices', '8 slices', '12 slices'], AUTOS = [[0, 'Off'], [16, '16 beats'], [32, '32 beats'], [64, '64 beats']];
const O = {scene: 0, pal: 0, mirror: 0, auto: 32, sense: 100, speed: 100, glow: 100, trail: 0, split: 100, words: '', dog: true, calm: reduce};
try { const v = JSON.parse(localStorage.getItem('loud') || '{}'); for (const k in O) if (typeof v[k] === typeof O[k]) O[k] = v[k]; } catch (e) {}
const slugOf = s => s.toLowerCase().replace(/ /g, '-'), LOOK = new URLSearchParams(location.hash.slice(1));   // a shared link opens the same look: #scene=night-drive&colours=neon&mirror=3
{ const i = SC.list.findIndex(s => slugOf(s.name) === LOOK.get('scene')), p = SC.PALETTES.findIndex(x => slugOf(x[0]) === LOOK.get('colours')); if (i >= 0) { O.scene = i; O.pal = Math.max(0, p); O.mirror = +LOOK.get('mirror') || 0; O.auto = 0; } }
O.scene = Math.min(SC.list.length - 1, Math.max(0, O.scene | 0)); O.pal = Math.min(SC.PALETTES.length - 1, Math.max(0, O.pal | 0)); O.mirror = Math.min(5, Math.max(0, O.mirror | 0));
const save = () => { try { localStorage.setItem('loud', JSON.stringify(O)); } catch (e) {} };

/* ---------- graphics card ---------- */
let gl, progs = [], post, down, blur, tex = [], fbo = [], gt = [], gf = [], W = 0, H = 0, GW = 0, GH = 0, cur = 0, aud, his, wtx, half = true, bad = false;
const adata = new Float32Array(1024), hrow = new Float32Array(64); let row = 0, tick = 0;
function program(fs) { const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, SC.VERT], [gl.FRAGMENT_SHADER, fs]]) { const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); gl.attachShader(p, h); p.sh = h; } gl.bindAttribLocation(p, 0, 'a'); gl.linkProgram(p); return {p, fs, u: null}; }
function use(o) { if (!o.u) { if (!gl.getProgramParameter(o.p, gl.LINK_STATUS) && !gl.isContextLost()) throw new Error('shader ' + gl.getShaderInfoLog(o.p.sh)); o.u = {}; const n = gl.getProgramParameter(o.p, gl.ACTIVE_UNIFORMS) || 0; for (let i = 0; i < n; i++) { const a = gl.getActiveUniform(o.p, i); o.u[a.name.replace('[0]', '')] = gl.getUniformLocation(o.p, a.name); } } gl.useProgram(o.p); return o.u; }
function mkTex(w, h, inf, fmt, ty, wrap) { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, inf, w, h, 0, fmt, ty, null); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, wrap || gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, wrap || gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); return t; }
function mkFbo(t) { const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); return f; }
const pic = (w, h) => half ? mkTex(w, h, gl.RGBA16F, gl.RGBA, gl.HALF_FLOAT) : mkTex(w, h, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE);
function start() {
  gl = cv.getContext('webgl2', {alpha: false, antialias: false, depth: false, powerPreference: 'high-performance'}); if (!gl) { bad = true; return; }
  half = !!(gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float')); const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  progs = []; post = program(SC.POST); down = program(SC.DOWN); blur = program(SC.BLUR); progs[O.scene] = program(SC.list[O.scene].src); aud = mkTex(512, 2, gl.R16F, gl.RED, gl.FLOAT); his = mkTex(64, 64, gl.R16F, gl.RED, gl.FLOAT, gl.REPEAT); wtx = null; W = H = 0; tex = []; fbo = []; size(); words();
  let i = 0; const warm = () => { if (i >= SC.list.length || !gl || gl.isContextLost()) return; if (!progs[i]) progs[i] = program(SC.list[i].src); i++; setTimeout(warm, 120); }; setTimeout(warm, 900);   // the others get ready in the background
}
let q = 1; const MAXP = 1.9e6;
function size() {
  const d = Math.min(devicePixelRatio || 1, 2), cw = Math.max(1, innerWidth), ch = Math.max(1, innerHeight), k = Math.min(1, Math.sqrt(MAXP / (cw * ch * d * d))) * q, w = Math.max(160, Math.round(cw * d * k)), h = Math.max(160, Math.round(ch * d * k)); if (w === W && h === H) return;
  cv.width = w; cv.height = h; const ot = tex, of = fbo, ow = W, oh = H; tex = [pic(w, h), pic(w, h)]; fbo = tex.map(mkFbo); for (const f of fbo) { gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT); }
  if (of.length) { gl.bindFramebuffer(gl.READ_FRAMEBUFFER, of[cur]); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, fbo[cur]); gl.blitFramebuffer(0, 0, ow, oh, 0, 0, w, h, gl.COLOR_BUFFER_BIT, gl.LINEAR); of.forEach(f => gl.deleteFramebuffer(f)); ot.forEach(t => gl.deleteTexture(t)); gf.forEach(f => gl.deleteFramebuffer(f)); gt.forEach(t => gl.deleteTexture(t)); }
  W = w; H = h; GW = Math.max(40, w >> 2); GH = Math.max(40, h >> 2); gt = [pic(GW, GH), pic(GW, GH)]; gf = gt.map(mkFbo);
}
const bind = (n, t) => { gl.activeTexture(gl.TEXTURE0 + n); gl.bindTexture(gl.TEXTURE_2D, t); }, tri = (f, w, h) => { gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.viewport(0, 0, w, h); gl.drawArrays(gl.TRIANGLES, 0, 3); };

/* ---------- colours ---------- */
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255), col = new Float32Array(12); let hue = 0, first = true;
const hsv = (h, s, v) => [5, 3, 1].map(n => { const k = (n + h * 6) % 6; return v - v * s * Math.max(0, Math.min(k, 4 - k, 1)); });
function colours(dt) { hue = (hue + dt * .035) % 1; const p = SC.PALETTES[O.pal], c = p[1] ? p.slice(1).map(hex) : [hsv(hue, .85, .35), hsv((hue + .12) % 1, .85, 1), hsv((hue + .42) % 1, .75, 1), hsv((hue + .68) % 1, .45, 1)], k = first ? 1 : 1 - Math.exp(-dt * 3); first = false; c.flat().forEach((v, i) => { col[i] += (v - col[i]) * k; }); }

/* ---------- your own words ---------- */
function words() {
  if (!gl) return; const c = document.createElement('canvas'); c.width = 2048; c.height = 512; const x = c.getContext('2d'), t = O.words.trim(); x.fillStyle = '#000'; x.fillRect(0, 0, 2048, 512);
  if (t) { let L = [t]; if (t.length > 13 && t.includes(' ')) { const w = t.split(' '); let best = 1e9; for (let i = 1; i < w.length; i++) { const a = w.slice(0, i).join(' '), b = w.slice(i).join(' '), m = Math.max(a.length, b.length); if (m < best) { best = m; L = [a, b]; } } } let s = L.length > 1 ? 230 : 360; const f = n => `800 ${n}px Hanken, system-ui, sans-serif`; x.font = f(s); const m = Math.max(...L.map(l => x.measureText(l).width)); s = Math.min(s, s * 1880 / m); x.font = f(s); x.textAlign = 'center'; x.textBaseline = 'middle'; x.globalCompositeOperation = 'lighter'; L.forEach((l, i) => { const y = 262 + (i - (L.length - 1) / 2) * s * .98; x.shadowColor = '#0f0'; x.shadowBlur = 40; x.fillStyle = '#0f0'; x.fillText(l, 1024, y); x.shadowBlur = 0; x.fillStyle = '#f00'; x.fillText(l, 1024, y); }); }
  if (!wtx) wtx = mkTex(1, 1, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, wtx); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, c); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
}

/* ---------- one frame ---------- */
let on = false, time = 0, flow = 0, fade = 1, last = 0, hush = 0, demoB = 0, lastSwap = 0, swapT = 0, slow = 0, fast = 0, warmF = 0;
function pretend(dt) { demoB += dt; const b = 60 / 96, p = demoB % b / b; S.hit = p < dt / b; if (S.hit) { S.kick = 1; S.beats++; } S.kick *= Math.exp(-dt * 5); S.quiet = false; const t = demoB; for (let i = 0; i < 256; i++) { const x = i / 256; S.spec[i] = Math.max(0, (.75 - x * .5) * (.45 + .55 * Math.sin(x * 21 + t * 1.7) * Math.sin(x * 47 - t * 2.3)) + (x < .24 ? S.kick * .4 : 0)); } for (let i = 0; i < 512; i++) S.wave[i] = .5 * Math.sin(i / 512 * TAU * 3 + t) * Math.sin(i / 512 * TAU * 1.5 - t * .7) + .15 * Math.sin(i / 512 * TAU * 11 + t * 5); S.bass = .35 + S.kick * .4; S.mid = .4 + .15 * Math.sin(t); S.high = .35 + .15 * Math.sin(t * 1.7); S.vol = .4; S.bpm = 96; }   // the start screen has no music yet
function step(dt) {
  if (on) S.listen(dt, O.sense / 100); else pretend(dt); time += dt; const calm = O.calm, sp = O.speed / 100 * (calm ? .45 : 1); flow += dt * sp * (.55 + S.vol * 1.1 + S.kick * (calm ? 0 : .7)); colours(dt); fade = Math.min(1, fade + dt * 1.1); hush = on && S.quiet && !S.isPaused() ? hush + dt : 0;
  if (on && O.auto && !S.quiet) { swapT += dt; if (S.beats - lastSwap >= O.auto && S.hit || swapT > O.auto * 1.4) shuffle(false); }
  for (let i = 0; i < 512; i++) { const f = i / 2, a = f | 0; adata[i] = S.spec[a] + ((S.spec[Math.min(255, a + 1)]) - S.spec[a]) * (f - a); adata[512 + i] = S.wave[i] * .5 + .5; }
  gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, aud); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, 512, 2, gl.RED, gl.FLOAT, adata);
  for (let t = Math.floor(flow * 4.4); tick < t; tick++) { row = (row + 1) % 64; for (let i = 0; i < 64; i++) hrow[i] = Math.max(S.spec[i * 4], S.spec[i * 4 + 2]); gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, his); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, row, 64, 1, gl.RED, gl.FLOAT, hrow); if (t - tick > 64) tick = t - 1; }
}
function draw(dt) {
  size(); const calm = O.calm, k = S.kick * (calm ? .22 : 1), pr = progs[O.scene] || (progs[O.scene] = program(SC.list[O.scene].src)), u = use(pr), nx = 1 - cur;
  bind(0, tex[cur]); bind(1, aud); bind(2, his); gl.uniform1i(u.P, 0); gl.uniform1i(u.U, 1); gl.uniform1i(u.Y, 2); gl.uniform2f(u.R, W, H); gl.uniform3fv(u.C, col); const s1 = (n, v) => { if (u[n]) gl.uniform1f(u[n], v); }; s1('T', time); s1('S', flow); s1('B', S.bass); s1('M', S.mid); s1('H', S.high); s1('V', S.vol); s1('K', k); s1('N', S.beats % 4096); s1('A', fade >= 1 ? 1 : .04 + .3 * fade * fade); s1('D', O.trail / 100); s1('Yo', (row - tick % 2 + .5) / 64); tri(fbo[nx], W, H); cur = nx;
  let v = use(down); bind(0, tex[cur]); gl.uniform1i(v.P, 0); gl.uniform2f(v.R, GW, GH); tri(gf[0], GW, GH); v = use(blur); gl.uniform1i(v.P, 0); gl.uniform2f(v.R, GW, GH); for (let i = 0; i < 6; i++) { bind(0, gt[i % 2]); const d = 1 + (i >> 1) * 1.5; gl.uniform2f(v.Di, i % 2 ? 0 : d, i % 2 ? d : 0); tri(gf[1 - i % 2], GW, GH); }
  v = use(post); bind(0, tex[cur]); bind(1, gt[0]); bind(2, wtx); gl.uniform1i(v.P, 0); gl.uniform1i(v.G, 1); gl.uniform1i(v.X, 2); gl.uniform2f(v.R, W, H); if (v.C) gl.uniform3fv(v.C, col); const p1 = (n, x) => { if (v[n]) gl.uniform1f(v[n], x); }; p1('T', time % 1000); p1('K', k); p1('B', S.bass); p1('V', S.vol); p1('Mi', O.mirror); p1('Gl', O.glow / 100); p1('Ch', calm ? 0 : O.split / 100); p1('Wo', on && O.words.trim() ? 1 : 0); p1('Ca', calm ? 1 : 0); p1('Fl', 1); p1('Wa', calm ? 0 : 1); tri(null, W, H);
}
function frame(now) {
  requestAnimationFrame(frame); const raw = (now - last) / 1000; if (raw < 1 / 72) return; last = now; const dt = Math.min(.12, raw); if (!gl || gl.isContextLost()) return;
  step(dt); draw(dt); if (O.dog) G.move(dt, S, O.calm); if (raw < .2) { warmF++; if (warmF > 40) { slow = slow * .96 + (raw > .026 ? .04 : 0); fast = fast * .99 + (raw < .0185 ? .01 : 0); if (slow > .6 && q > .42) { q = Math.max(.42, q * .82); slow = 0; fast = 0; warmF = 0; } else if (fast > .97 && q < 1) { q = Math.min(1, q * 1.08); fast = 0; warmF = 0; } } }   // fewer pixels on slower machines
  if (on) label();
}
let labT = 0; function label() { if (time - labT < .3) return; labT = time; const t = S.isPaused() ? 'Paused' : hush > 2.500 ? S.kind() === 'mic' ? 'Waiting for some music. Turn it up a little.' : S.kind() === 'tab' ? 'No sound yet. Press play in the other tab.' : 'Quiet part' : S.conf > .3 && S.bpm ? Math.round(S.bpm) + ' beats a minute' : 'Finding the beat'; if ($('bpm').textContent !== t) $('bpm').textContent = t; if ($('name').textContent !== S.name) $('name').textContent = S.name; }

/* ---------- choosing things ---------- */
let bag = []; const pick = (n, not) => { let v; do v = Math.floor(Math.random() * n); while (n > 1 && v === not); return v; };
function scene(i, keep) { O.scene = (i + SC.list.length) % SC.list.length; fade = 0; lastSwap = S.beats; swapT = 0; $('scene').textContent = SC.list[O.scene].name; press('scenes', O.scene); if (!keep) save(); }
function shuffle(all) { if (!bag.length) bag = SC.list.map((_, i) => i).sort(() => Math.random() - .5); let n = bag.pop(); if (n === O.scene) n = bag.length ? bag.pop() : pick(SC.list.length, O.scene); if (all || Math.random() < .5) pal(pick(SC.PALETTES.length, O.pal)); if (all) mirror(Math.random() < .5 ? 0 : 1 + pick(5)); scene(n); }
const pal = i => { O.pal = i; press('pals', i); save(); }, mirror = i => { O.mirror = i; press('mirrors', i); save(); };
function press(id, i) { [...$(id).children].forEach((b, k) => b.setAttribute('aria-pressed', k === i)); }
function chips(id, names, fn) { names.forEach((n, i) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = n; b.addEventListener('click', () => fn(i)); $(id).append(b); }); }
chips('scenes', SC.list.map(s => s.name), i => scene(i)); chips('mirrors', MIRRORS, mirror); chips('autos', AUTOS.map(a => a[1]), i => { O.auto = AUTOS[i][0]; lastSwap = S.beats; swapT = 0; press('autos', i); save(); });
SC.PALETTES.forEach((p, i) => { const b = document.createElement('button'), s = document.createElement('i'); b.type = 'button'; s.style.background = p[1] ? `linear-gradient(90deg,${p.slice(1).join(',')})` : 'linear-gradient(90deg,#ff4040,#ffd040,#40e060,#40c0ff,#a060ff,#ff40a0)'; b.append(s, p[0]); b.addEventListener('click', () => pal(i)); $('pals').append(b); });
for (const k of ['sense', 'speed', 'glow', 'trail', 'split']) { const r = $('s-' + k); r.value = O[k]; r.addEventListener('input', () => { O[k] = +r.value; save(); }); r.addEventListener('dblclick', () => { O[k] = k === 'trail' ? 0 : 100; r.value = O[k]; save(); }); }
$('words').value = O.words = ''; let wt = 0; $('words').addEventListener('input', e => { O.words = e.target.value; clearTimeout(wt); wt = setTimeout(words, 120); }); if (document.fonts) document.fonts.load('800 40px Hanken').then(words, () => {});
const dog = v => { O.dog = v; $('c-dog').checked = v; $('dog').classList.toggle('off', !v); save(); }, calm = v => { O.calm = v; $('c-calm').checked = $('calm0').checked = v; save(); };
$('c-dog').addEventListener('change', e => dog(e.target.checked)); for (const id of ['c-calm', 'calm0']) $(id).addEventListener('change', e => calm(e.target.checked));

/* ---------- where the music comes from ---------- */
const WHY = {NotAllowedError: k => k === 'tab' ? 'Nothing was shared, so there is nothing to listen to yet. Try again and pick a tab.' : 'The microphone is blocked for this site. Allow it from the icon beside the address, then try again.', NotFoundError: () => 'No microphone was found on this device.', NoSound: () => 'That was shared without its sound. Try again and turn on "Also share tab audio".', NotAudio: () => 'That file would not play here. An MP3, M4A or WAV should work.', NotReadableError: k => k === 'tab' ? 'The browser could not pass on that sound. Try sharing a different tab.' : 'Another app is using the microphone. Close it and try again.'};
async function go(k, a) { $('err').textContent = $('msg').textContent = ''; try { if (k === 'tune') await S.play(a); else if (k === 'mic') await S.mic(); else if (k === 'tab') await S.tab(); else await S.files(a); begin(); } catch (e) { const t = (WHY[e.name] || (() => 'That did not work here. Try another way to play music.'))(k); $('err').textContent = t; $('msg').textContent = t; if (on && !S.kind()) quit(t); } }
function begin() { on = true; body.classList.remove('pre'); $('start').hidden = true; $('top').hidden = $('dock').hidden = false; const c = S.kind() === 'file' || S.kind() === 'tune'; $('play').hidden = $('skip').hidden = !c; held(false); press('src', S.kind() === 'tune' ? S.tune : S.kind() === 'file' ? 3 : S.kind() === 'mic' ? 4 : 5); lastSwap = 0; swapT = 0; labT = -9; wake(); awake(); }
function quit(t) { stopRec(); S.stop(); on = false; hush = 0; body.classList.add('pre'); body.classList.remove('idle'); sheet(false); $('start').hidden = false; $('top').hidden = $('dock').hidden = true; $('err').textContent = t || ''; if (document.fullscreenElement) document.exitFullscreen(); if (lock) { lock.release().catch(() => {}); lock = null; } }
S.onend = () => quit('The shared sound stopped. Pick a source to carry on.');
$('wtune').addEventListener('click', () => go('tune', 0)); $('wfile').addEventListener('click', () => $('file').click()); $('wmic').addEventListener('click', () => go('mic')); $('wtab').addEventListener('click', () => go('tab')); $('wtab').hidden = !S.can.tab; $('wmic').hidden = !S.can.mic;
$('file').addEventListener('change', e => { if (e.target.files.length) go('file', [...e.target.files]); e.target.value = ''; });
chips('src', [...S.TUNES.map(t => t.name.replace('Built-in tune: ', '')), 'Open a song', 'Microphone', 'Browser tab'], i => i < 3 ? go('tune', i) : i === 3 ? $('file').click() : go(i === 4 ? 'mic' : 'tab')); $('src').children[4].hidden = !S.can.mic; $('src').children[5].hidden = !S.can.tab;
let dragN = 0; addEventListener('dragenter', e => { e.preventDefault(); dragN++; $('drop').hidden = false; }); addEventListener('dragover', e => e.preventDefault()); addEventListener('dragleave', () => { if (--dragN <= 0) { dragN = 0; $('drop').hidden = true; } }); addEventListener('drop', e => { e.preventDefault(); dragN = 0; $('drop').hidden = true; if (e.dataTransfer.files.length) go('file', [...e.dataTransfer.files]); });

/* ---------- buttons, keys and hiding ---------- */
const held = v => { $('play').classList.toggle('held', v); $('play').setAttribute('aria-label', v ? 'Play' : 'Pause'); }, pause = () => { if (on && (S.kind() === 'file' || S.kind() === 'tune')) held(S.toggle()); }, skip = () => S.skip(1).then(() => { held(false); if (S.kind() === 'tune') press('src', S.tune); }, () => quit('That file would not play here. An MP3, M4A or WAV should work.'));
function sheet(v) { $('sheet').hidden = !v; $('opt').setAttribute('aria-expanded', v); body.classList.toggle('open', v); awake(); }
const full = () => { const d = document, e = d.documentElement; if (d.fullscreenElement) d.exitFullscreen(); else if (e.requestFullscreen) e.requestFullscreen().catch(() => {}); }; if (!document.documentElement.requestFullscreen) $('full').hidden = true;
let idleT = 0; function awake() { body.classList.remove('idle'); clearTimeout(idleT); if (on) idleT = setTimeout(() => { if (on && $('sheet').hidden && !document.querySelector('.ui :focus-visible')) body.classList.add('idle'); }, 3200); }
let lock = null; async function wake() { try { if (navigator.wakeLock && !lock) { lock = await navigator.wakeLock.request('screen'); lock.addEventListener('release', () => { lock = null; }); } } catch (e) {} } document.addEventListener('visibilitychange', () => { if (!document.hidden && on) wake(); });
$('prev').addEventListener('click', () => scene(O.scene - 1)); $('next').addEventListener('click', () => scene(O.scene + 1)); $('mix').addEventListener('click', () => shuffle(true)); $('opt').addEventListener('click', () => sheet($('sheet').hidden)); $('shut').addEventListener('click', () => { sheet(false); $('opt').focus({focusVisible: false}); }); $('full').addEventListener('click', full); $('quit').addEventListener('click', () => quit()); $('play').addEventListener('click', pause); $('skip').addEventListener('click', skip);
for (const e of ['pointermove', 'pointerdown', 'keydown']) addEventListener(e, awake, {passive: true});
let px = 0, py = 0, was = false; cv.addEventListener('pointerdown', e => { px = e.clientX; py = e.clientY; was = body.classList.contains('open'); }); cv.addEventListener('pointerup', e => { const dx = e.clientX - px, dy = e.clientY - py; if (was) return sheet(false); if (on && Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5) scene(O.scene + (dx < 0 ? 1 : -1)); }); cv.addEventListener('dblclick', () => { if (on) full(); });
addEventListener('keydown', e => { if (!on || e.ctrlKey || e.metaKey || e.altKey || /^(text|range)$/.test(e.target.type || '')) return; const b = e.target.closest && e.target.closest('button,input'), k = e.key.toLowerCase(); if (k === ' ' && !b) { e.preventDefault(); pause(); } else if (k === 'arrowright') scene(O.scene + 1); else if (k === 'arrowleft') scene(O.scene - 1); else if (k === 'r') shuffle(true); else if (k === 'c') pal((O.pal + 1) % SC.PALETTES.length); else if (k === 'm') mirror((O.mirror + 1) % 6); else if (k === 'g') dog(!O.dog); else if (k === 'p') shot(); else if (k === 'f') full(); else if (k === 'o') sheet($('sheet').hidden); else if (k === 'escape') sheet(false); });

/* ---------- keeping a picture or a clip ---------- */
const give = (blob, name) => { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 20000); }, slug = () => 'loud-colours-' + SC.list[O.scene].name.toLowerCase().replace(/ /g, '-');
function shot() { draw(0); cv.toBlob(b => { if (b) { give(b, slug() + '.png'); $('msg').textContent = 'Picture saved to your downloads.'; } }, 'image/png'); }
let rec = null, recT = 0, dest = null, sayR = 0; function stopRec() { if (rec && rec.state !== 'inactive') rec.stop(); }
function record() {
  if (rec) return stopRec(); const ty = window.MediaRecorder && cv.captureStream ? ['video/mp4;codecs=avc1.640028,mp4a.40.2', 'video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm', 'video/mp4'].find(t => MediaRecorder.isTypeSupported(t)) : ''; if (!ty) { $('msg').textContent = 'This browser cannot record the picture.'; return; }
  const st = cv.captureStream(30), snd = S.kind() !== 'mic'; if (snd) { dest = S.ctx.createMediaStreamDestination(); S.tap(dest); dest.stream.getAudioTracks().forEach(t => st.addTrack(t)); } const parts = [], name = slug(); try { rec = new MediaRecorder(st, {mimeType: ty, videoBitsPerSecond: 12e6}); } catch (e) { $('msg').textContent = 'This browser cannot record the picture.'; return; }
  rec.ondataavailable = e => { if (e.data.size) parts.push(e.data); }; rec.onstop = () => { clearInterval(sayR); clearTimeout(recT); if (dest) { S.untap(dest); dest = null; } st.getTracks().forEach(t => t.stop()); rec = null; $('rec').textContent = 'Record 15 seconds'; $('rec').classList.remove('live'); give(new Blob(parts, {type: ty.split(';')[0]}), name + (ty.includes('mp4') ? '.mp4' : '.webm')); $('msg').textContent = snd ? 'Clip saved to your downloads.' : 'Clip saved, without sound, since the room is private.'; };
  rec.start(1000); let n = 15; $('rec').classList.add('live'); $('rec').textContent = 'Stop, 15 left'; sayR = setInterval(() => { n--; if (n > 0) $('rec').textContent = `Stop, ${n} left`; }, 1000); recT = setTimeout(stopRec, 15000);
}
async function share() { const u = `${location.origin}${location.pathname}#scene=${slugOf(SC.list[O.scene].name)}&colours=${slugOf(SC.PALETTES[O.pal][0])}${O.mirror ? '&mirror=' + O.mirror : ''}`, say = t => { $('msg').textContent = t; };
  if (matchMedia('(pointer: coarse)').matches && navigator.share) { try { await navigator.share({title: 'Loud Colours', url: u}); return; } catch (e) { if (e.name === 'AbortError') return; } } try { await navigator.clipboard.writeText(u); say('Link copied. It opens this scene, with these colours and mirrors.'); } catch (e) { say(u); } }
$('share').addEventListener('click', share); $('shot').addEventListener('click', shot); $('rec').addEventListener('click', record);

/* ---------- go ---------- */
body.classList.add('pre'); dog(O.dog); calm(O.calm); pal(O.pal); mirror(O.mirror); press('autos', Math.max(0, AUTOS.findIndex(a => a[0] === O.auto))); scene(O.scene); fade = 1;
cv.addEventListener('webglcontextlost', e => e.preventDefault()); cv.addEventListener('webglcontextrestored', () => { try { start(); } catch (e) {} });
try { start(); } catch (e) { bad = true; console.error(e.message); } if (bad) { $('err').textContent = 'This needs WebGL 2, which is off or missing in this browser. A recent Chrome, Edge, Firefox or Safari should do it.'; gl = null; for (const b of document.querySelectorAll('.way')) b.disabled = true; }
window.LOUD = {O, S, scene, step, draw, shuffle, mirror, pal, words, hold(v) { if (v) last = Infinity; }, get size() { return [W, H, q]; }}; requestAnimationFrame(t => { last = t; frame(t); });
})();
