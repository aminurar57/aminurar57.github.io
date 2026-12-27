/* © 2026 Aminur (github.com/aminurar57). All rights reserved. See LICENSE. */
/* loud-engine.js: Loud Colours, made small enough for a car. It uses the same sound.js, scenes.js, moods.js and words.js as the full page
   and draws into its own little canvas, which the dashboard then shows. */
window.LOUDCAR = (() => {
'use strict';
const S = window.SOUND, SC = window.SCENES, MD = window.MOODS, W4 = window.WORDS, GD = window.GARDEN, NI = window.NIGHT, M = SC.heard, TAU = Math.PI * 2, W = 768, H = 432, GW = W >> 2, GH = H >> 2, PIC = SC.list.length - 1, ALL = SC.PALETTES.length;
const MIRRORS = ['Off', 'Left and right', 'Four ways', '6 slices', '8 slices', '12 slices'], FINS = ['Clean', 'Dreamy', 'Old tape', 'Pixels', 'Comic', 'Neon lines', 'Old film'], LAYERS = ['None', 'Beat rings', 'Confetti', 'Snow', 'Hearts', 'Sound frame'], SHOWS = ['Nothing', 'Song name', 'Your words', 'Lyrics', 'Speed'];
/* mood: -3 follows the drive, -2 leaves everything to you, -1 follows the song, 0 and up is one from moods.js */
const O = {scene: 1, pal: 0, mirror: 0, auto: 32, fin: 0, layer: 0, mood: -3, speed: 100, punch: 100, glow: 100, trail: 0, split: 100, show: 0, time: 0, weather: 0, words: '', font: 0, fill: 1, move: 1, calm: false, party: false, dream: false};   // party: false keeps the screen gentle, true lets it dance
const easy = () => O.calm || !O.party;
const inGarden = () => GD.has(SC.list[O.scene].name);   // Bougainvillea has its own sky
const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
let gl, progs = [], post, down, blur, tex = [], fbo = [], gt = [], gf = [], cur = 0, aud, his, wtx, ltx, itx, img = null, imgA = 1, half = true, ok = false;
const adata = new Float32Array(1024), hrow = new Float32Array(64), col = new Float32Array(12), rip = new Float32Array([0, 0, 9, 0, 0, 9, 0, 0, 9, 0, 0, 9]);
let row = 0, tick = 0, time = 0, flow = 0, fade = 1, demo = 0, lastSwap = 0, swapT = 0, hue = 0, first = true, bag = [], pbag = [], dropAt = -9, seen = 0, changed = () => {}, road = () => 'Road trip', speedText = () => '';

function program(fs) { const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, SC.VERT], [gl.FRAGMENT_SHADER, fs]]) { const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); gl.attachShader(p, h); p.sh = h; } gl.bindAttribLocation(p, 0, 'a'); gl.linkProgram(p); return {p, u: null}; }
function use(o) { if (!o.u) { if (!gl.getProgramParameter(o.p, gl.LINK_STATUS) && !gl.isContextLost()) throw new Error('shader ' + gl.getShaderInfoLog(o.p.sh)); o.u = {}; const n = gl.getProgramParameter(o.p, gl.ACTIVE_UNIFORMS) || 0; for (let i = 0; i < n; i++) { const a = gl.getActiveUniform(o.p, i); o.u[a.name.replace('[0]', '')] = gl.getUniformLocation(o.p, a.name); } } gl.useProgram(o.p); return o.u; }
/* a new scene is built in the background and only shown once it is ready, so changing scenes never stops the car */
let par = null, liveS = -1, warmT = 0; const queue = []; function ask(i) { if (!progs[i]) progs[i] = program(SC.list[i].src); const o = progs[i]; if (o.u || !par) return true; return o.done || (o.done = gl.getProgramParameter(o.p, par.COMPLETION_STATUS_KHR)); }
function warm(dt) { if (!gl) start(); if (!ok || gl.isContextLost()) return; warmT -= dt; if (warmT > 0) return; warmT = par ? .7 : 6; if (progs.some(o => o && !o.u && !ask(progs.indexOf(o)))) return; const m = worn(), first = m ? m.scenes.map(n => SC.list.findIndex(s => s.name === n)) : [], i = [...first, ...SC.list.keys()].find(j => j >= 0 && !progs[j]); if (i !== undefined) ask(i); }
function mkTex(w, h, inf, fmt, ty, wrap) { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, inf, w, h, 0, fmt, ty, null); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, wrap || gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, wrap || gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); return t; }
function mkFbo(t) { const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT); return f; }
const pic = (w, h) => half ? mkTex(w, h, gl.RGBA16F, gl.RGBA, gl.HALF_FLOAT) : mkTex(w, h, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE);
function start() {
  gl = cv.getContext('webgl2', {alpha: false, antialias: false, depth: false, preserveDrawingBuffer: true}); if (!gl) return; GD.forget(gl);
  par = gl.getExtension('KHR_parallel_shader_compile'); half = !!(gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float'));
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  progs = []; post = program(SC.POST); down = program(SC.DOWN); blur = program(SC.BLUR); aud = mkTex(512, 2, gl.R16F, gl.RED, gl.FLOAT); his = mkTex(64, 64, gl.R16F, gl.RED, gl.FLOAT, gl.REPEAT); wtx = mkTex(1, 1, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE); itx = mkTex(1, 1, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE); ltx = mkTex(512, 2, gl.RG16F, gl.RG, gl.FLOAT); for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, gl.NEAREST);
  tex = [pic(W, H), pic(W, H)]; fbo = tex.map(mkFbo); gt = [pic(GW, GH), pic(GW, GH)]; gf = gt.map(mkFbo); ok = true; shown = null; if (img) upload(itx, img);
}
const bind = (n, t) => { gl.activeTexture(gl.TEXTURE0 + n); gl.bindTexture(gl.TEXTURE_2D, t); }, tri = (f, w, h) => { gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.viewport(0, 0, w, h); gl.drawArrays(gl.TRIANGLES, 0, 3); };
function upload(t, c) { bind(0, t); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, c); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); }

const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255), hsv = (h, s, v) => [5, 3, 1].map(n => { const k = (n + h * 6) % 6; return v - v * s * Math.max(0, Math.min(k, 4 - k, 1)); });
function colours(dt) { hue = (hue + dt * .035) % 1; const p = SC.PALETTES[O.pal], c = p[1] ? p.slice(1).map(hex) : [hsv(hue, .85, .35), hsv((hue + .12) % 1, .85, 1), hsv((hue + .42) % 1, .75, 1), hsv((hue + .68) % 1, .45, 1)], k = first ? 1 : 1 - Math.exp(-dt * 3); first = false; c.flat().forEach((v, i) => { col[i] += (v - col[i]) * k; }); }
// with no music on, the picture still breathes gently
function pretend(dt) { demo += dt; S.kick *= Math.exp(-dt * 5); S.snare *= Math.exp(-dt * 7); S.hat *= Math.exp(-dt * 12); S.drop *= Math.exp(-dt); S.tense *= Math.exp(-dt); S.since += dt; S.hit = S.down = S.locked = false; const t = demo; for (let i = 0; i < 256; i++) { const x = i / 256; S.spec[i] = Math.max(0, (.6 - x * .4) * (.45 + .55 * Math.sin(x * 21 + t * .9) * Math.sin(x * 47 - t * 1.3))); } for (let i = 0; i < 512; i++) S.wave[i] = .4 * Math.sin(i / 512 * TAU * 3 + t) * Math.sin(i / 512 * TAU * 1.5 - t * .7); S.bass = .3 + .1 * Math.sin(t * .8); S.mid = .35 + .12 * Math.sin(t); S.high = .3 + .12 * Math.sin(t * 1.7); S.vol = .3; }

/* ---------- words ---------- */
let shown = null, wants = '', cards = [], ci = 0, cardBeat = 0, wfade = 0, wn = 1, wl = 1, live = false; const reword = () => { cards = W4.cards(O.words); ci = 0; };
const title = s => { let t = String(s).replace(/^(Built-in tune|Nature sound): /, '').replace(/\s*[([][^)\]]*(official|video|audio|lyric|full song|4k|hd)[^)\]]*[)\]]/gi, '').trim(); if (t.length > 44) t = t.slice(0, 42).replace(/\s\S*$/, '') + '…'; return t; };
function put(text) { const key = text + '|' + O.font; if (!gl || key === shown) return; shown = key; cardBeat = S.beats; W4.load(O.font, text).then(() => { if (shown !== key || !gl || gl.isContextLost()) return; const r = W4.draw(text, O.font); wn = r.n; wl = r.lines; upload(wtx, r.canvas); bind(0, ltx); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, 512, 2, gl.RG, gl.FLOAT, r.strip); live = !!text; }); }
function wordStep(dt) {
  let t = ''; if (O.show === 1) t = S.kind() ? S.artist && Math.floor(S.beats / 16) % 2 ? S.artist : title(S.name) : ''; else if (O.show === 2) { if (cards.length) { if (cards.length > 1 && S.beats - cardBeat >= 8 && S.hit) ci = (ci + 1) % cards.length; t = cards[ci % cards.length]; } } else if (O.show === 3) { const Y = S.lyrics, now = S.time(); if (Y && now != null) { let k = -1; for (let i = 0; i < Y.length && Y[i][0] <= now + .12; i++) k = i; t = k >= 0 ? Y[k][1] : ''; } } else if (O.show === 4) t = speedText();
  wants = t; if (t) put(t); wfade += ((t && live ? 1 : 0) - wfade) * Math.min(1, dt * 9);
}
function wordUniforms(u, k) { const f = (n, v) => { if (u[n]) gl.uniform1f(u[n], v); }, since = S.beats - cardBeat; f('Wo', wfade); f('Wm', O.show === 4 && O.move === 8 ? 1 : O.move); f('Ws', O.fill); f('Wz', 1); f('Wy', .06); f('Wn', Math.max(1, wn)); f('Wk', O.move === 8 ? (since + S.phase) * 3 : S.beats % 2); f('Wt', time % 1000); f('Wg', ((since + S.phase) / 4) % 1); f('WK', O.calm ? k * .5 : k); f('Wl', wl); if (u.X) { bind(4, wtx); gl.uniform1i(u.X, 4); } if (u.Lx) { bind(5, ltx); gl.uniform1i(u.Lx, 5); } if (u.U) { bind(1, aud); gl.uniform1i(u.U, 1); } }

/* ---------- moods ---------- */
let felt = -1, feltT = 9, cand = -1, away = -1;
function feel(dt) { feltT += dt; if (feltT < (O.mood === -3 ? 5 : 3)) return; feltT = 0; const g = O.mood === -3 ? road() : MD.guess(S.feel), n = easy() ? MD.softer(g) : g, i = n ? MD.find(n) : -1; if (i < 0 || i === felt) { cand = -1; return; } if (felt < 0 || cand === i) { felt = i; cand = -1; wear(i, easy() && !!S.kind() && swapT < 60); changed(); } else cand = i; }   // it has to feel that way twice in a row
const worn = () => O.dream ? MD.arts[0] : S.nature && O.mood !== -2 ? MD.list[MD.find('Nature walk')] : MD.list[O.mood >= 0 ? O.mood : O.mood === -2 ? -1 : felt] || null;
function wear(i, stays) { const m = MD.list[i]; if (!m) return; Object.assign(O, {speed: m.speed, punch: m.punch, glow: m.glow, trail: m.trail, split: m.split, fin: m.fin, layer: m.layer}); if (O.auto) O.auto = m.every; bag = []; pbag = []; if (!stays) shuffle(false); }
function vibe(n) { const was = O.dream; O.dream = n === 'dream'; O.party = n === 'party'; if (O.dream) { const m = MD.arts[0]; Object.assign(O, {speed: m.speed, punch: m.punch, glow: m.glow, trail: m.trail, split: m.split, fin: m.fin, layer: m.layer}); bag = []; pbag = []; if (!was) shuffle(false); changed(); } else mood(!O.party && O.mood >= 0 && MD.list[O.mood].party ? -3 : O.mood); }
function mood(i) { O.dream = false; if (i >= 0 && MD.list[i].party) O.party = true; O.mood = i; felt = -1; feltT = 9; cand = -1; if (i >= 0) wear(i); else if (i === -2) Object.assign(O, {speed: 100, punch: 100, glow: 100, trail: 0, split: 100, fin: 0, layer: 0}); if (i === -1) S.feel.age = 0; changed(); }

/* called every frame, even when the screen is out of sight, because the road and the lights listen too */
function step(dt) {
  const on = !!S.kind() && !S.isPaused(); if (on) S.listen(dt, 1); else pretend(dt);
  time += dt; SC.tick(dt, S, easy(), SC.list[O.scene].name, O.dream ? 1 : 0); { const v = .32 + .22 * O.speed / 100; flow += dt * (v + (O.speed / 100 - v) * Math.max(0, M.party)) * (.55 + M.vol * 1.1 + (easy() ? 0 : M.kick * .55 * O.punch / 100)) * (1 - M.tense * .35); } fade = Math.min(1, fade + dt * (easy() ? .3 : 1.1)); colours(dt); if (inGarden()) GD.step(dt, M, O); if (NI.has(SC.list[O.scene].name) && NI.step(dt)) fade = 0; for (let i = 2; i < 12; i += 3) rip[i] += dt;
  if (on && S.drops !== seen) { seen = S.drops; dropAt = time; if (!easy() && O.auto && swapT > 14) shuffle(false); }
  if (on && O.auto && !S.quiet) { swapT += dt; const n = S.beats - lastSwap, stays = O.auto * (easy() ? 3 : 1); if (S.hit && (S.locked ? n >= stays - 2 && S.down : n >= stays) || swapT > stays * 1.5) shuffle(false); }
  if (!O.dream && (O.mood === -3 || O.mood === -1 && on && !S.nature)) feel(dt); wordStep(dt);
}
let rp = 0; function touch(x, y) { rip.set([(x * 2 - 1) * W / H, 1 - y * 2, 0], rp * 3); rp = (rp + 1) % 4; }   // a tap on the glass makes a ripple
function draw() {
  if (!gl) start(); if (!ok || gl.isContextLost()) return; const calm = easy();
  for (let i = 0; i < 512; i++) { const f = i / 2, a = f | 0; adata[i] = M.spec[a] + (M.spec[Math.min(255, a + 1)] - M.spec[a]) * (f - a); adata[512 + i] = M.wave[i] * .5 + .5; }
  bind(1, aud); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, 512, 2, gl.RED, gl.FLOAT, adata);
  const t = Math.floor(flow * 4.4); if (t - tick > 64) tick = t - 64; for (; tick < t; tick++) { row = (row + 1) % 64; for (let i = 0; i < 64; i++) hrow[i] = Math.max(M.spec[i * 4], M.spec[i * 4 + 2]); bind(2, his); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, row, 64, 1, gl.RED, gl.FLOAT, hrow); }
  if (ask(O.scene) || liveS < 0) liveS = O.scene; const k = Math.min(1.35, M.kick * (calm ? Math.min(1, .6 + .4 * O.punch / 100) : O.punch / 100)), u = use(progs[liveS]), nx = 1 - cur;
  bind(0, tex[cur]); bind(1, aud); bind(2, his); bind(3, itx); gl.uniform1i(u.P, 0); gl.uniform1i(u.U, 1); gl.uniform1i(u.Y, 2); if (u.Im) gl.uniform1i(u.Im, 3); gl.uniform2f(u.R, W, H); gl.uniform3fv(u.C, col); const s1 = (n, v) => { if (u[n]) gl.uniform1f(u[n], v); };
  s1('T', time); s1('S', flow); s1('B', M.bass); s1('M', M.mid); s1('H', M.high); s1('V', M.vol); s1('K', k); s1('J', M.snare); s1('Z', M.hat); s1('E', M.drop); s1('Ia', imgA); s1('N', M.beats); s1('A', fade >= 1 ? 1 : calm ? .014 + .3 * fade ** 4 : .04 + .3 * fade * fade); s1('D', O.trail / 100); s1('Yo', (row - tick % 2 + .5) / 64); SC.send(gl, u); GD.dress(gl, u); NI.dress(gl, u); tri(fbo[nx], W, H); cur = nx;
  let v = use(down); bind(0, tex[cur]); gl.uniform1i(v.P, 0); gl.uniform2f(v.R, GW, GH); tri(gf[0], GW, GH); v = use(blur); gl.uniform1i(v.P, 0); gl.uniform2f(v.R, GW, GH);
  for (let i = 0; i < 4; i++) { bind(0, gt[i % 2]); const d = 1 + (i >> 1) * 1.8; gl.uniform2f(v.Di, i % 2 ? 0 : d, i % 2 ? d : 0); tri(gf[1 - i % 2], GW, GH); }
  v = use(post); wordUniforms(v, k); bind(0, tex[cur]); bind(3, gt[0]); gl.uniform1i(v.P, 0); gl.uniform1i(v.G, 3); gl.uniform2f(v.R, W, H); if (v.C) gl.uniform3fv(v.C, col); if (v.Rp) gl.uniform3fv(v.Rp, rip); const p1 = (n, x) => { if (v[n]) gl.uniform1f(v[n], x); };
  p1('T', time % 1000); p1('S', flow); p1('K', k); p1('B', M.bass); p1('V', M.vol); p1('Z', M.hat); p1('J', M.snare); p1('Mi', O.mirror); p1('Nv', GD.has(SC.list[liveS].name) ? .72 : 0); p1('Gl', O.glow / 100 * SC.list[liveS].glow); p1('Ch', calm ? 0 : O.split / 100 * SC.list[liveS].split); p1('Ca', calm ? 1 : 0); p1('Fi', O.fin); p1('La', calm && worn() ? 0 : O.layer); p1('N', M.beats); p1('Ba', calm ? M.beat[0] * 2 : Math.min(9, S.since || 0)); p1('Da', calm ? 9 : time - dropAt); tri(null, W, H);
}
const pick = (n, not) => { let v; do v = Math.floor(Math.random() * n); while (n > 1 && v === not); return v; }, mix = a => a.map(v => [Math.random(), v]).sort((x, y) => x[0] - y[0]).map(x => x[1]);
function scene(i) { const n = SC.list.length; O.scene = ((i % n) + n) % n; if (O.scene === PIC && !img) O.scene = i < 0 || i === PIC && i < O.scene ? PIC - 1 : i === PIC ? 0 : PIC - 1; fade = 0; lastSwap = S.beats; swapT = 0; const h = SC.list[O.scene].home, k = h ? SC.PALETTES.findIndex(p => p[0] === h) : -1; if (k >= 0) { if (away < 0) away = O.pal; O.pal = k; } else if (away >= 0) { if (SC.list.some(s => s.home === SC.PALETTES[O.pal][0])) O.pal = away; away = -1; } changed(); }   // nature scenes wear their own colours
function pal(i) { O.pal = (i + ALL) % ALL; changed(); } function mirror(i) { O.mirror = (i + 6) % 6; changed(); }
function shuffle(all) { const m = all && !easy() ? null : worn() || MD[easy() ? 'views' : 'floor'], names = m ? m.scenes.map(n => SC.list.findIndex(s => s.name === n)).filter(i => i >= 0) : SC.list.map((_, i) => i).filter(i => i !== PIC || img); if (!bag.length) bag = mix(names); let n = bag.pop(); if (n === O.scene) n = bag.length ? bag.pop() : names[pick(names.length, names.indexOf(O.scene))];
  if (m) { if (!pbag.length) pbag = mix(m.colours); const c = SC.PALETTES.findIndex(p => p[0] === pbag[pbag.length - 1]); pbag.pop(); if (c >= 0) O.pal = c; O.mirror = !SC.list[n].place && !easy() && Math.random() < m.mirror ? 1 + pick(5) : 0; } else if (all || Math.random() < .4) O.pal = pick(ALL, O.pal); if (all && !easy()) { O.mirror = Math.random() < .5 ? 0 : 1 + pick(5); O.fin = Math.random() < .6 ? 0 : 1 + pick(5); O.layer = Math.random() < .6 ? 0 : 1 + pick(5); bag = []; } scene(n); }
async function picture(f) { const b = await createImageBitmap(f), m = 1024 / Math.max(b.width, b.height, 1024), c = document.createElement('canvas'); c.width = Math.max(1, Math.round(b.width * m)); c.height = Math.max(1, Math.round(b.height * m)); c.getContext('2d').drawImage(b, 0, 0, c.width, c.height); img = c; imgA = b.width / b.height; if (gl) upload(itx, c); O.auto = 0; O.mood = -2; scene(PIC); }
cv.addEventListener('webglcontextlost', e => { e.preventDefault(); ok = false; }); cv.addEventListener('webglcontextrestored', () => { gl = null; });
return {O, cv, col, step, draw, warm, touch, scene, pal, mirror, shuffle, mood, vibe, reword, picture, title, MIRRORS, FINS, LAYERS, SHOWS, PIC, names: SC.list.map(s => s.name), pals: SC.PALETTES, moods: MD.list.map(m => m.name), get worn() { return worn(); }, get hasPic() { return !!img; }, get ok() { return ok; }, retype() { shown = null; }, set onchange(f) { changed = f; }, set road(f) { road = f; }, set speedText(f) { speedText = f; },
  moodName() { const w = worn(); return O.dream ? 'Dream' : O.mood === -2 ? 'My own' : O.mood >= 0 ? MD.list[O.mood].name : w ? w.name : O.mood === -1 ? 'Listening' : 'The drive'; }};
})();
