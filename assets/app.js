/* app.js — renders the page from content.js and runs the ridgeline demo. You shouldn't need to edit this. */
(() => {
'use strict';
const S = window.SITE || {};
const L = S.links || {};
const $ = id => document.getElementById(id);
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
// Only web, mail, in-page or relative links. Blocks javascript: and friends.
const url = u => { u = String(u || '').trim(); if (!u) return '';
  if (/^(https?:\/\/|mailto:|#)/i.test(u)) return u;
  if (!/^[a-z][a-z0-9+.-]*:/i.test(u) && !u.startsWith('//')) return u; return ''; };
const tgt = u => /^https?:/i.test(u) ? ' target="_blank" rel="noopener noreferrer"' : '';
const btn = (label, u, cls = 'btn') => { u = url(u); return u ? `<a class="${cls}" href="${esc(u)}"${tgt(u)}>${esc(label)}</a>` : ''; };
const MON = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const ym = d => { const m = /^(\d{4})-(\d{2})/.exec(d || ''); return m ? `${MON[+m[2]-1]} ${m[1]}` : esc(d); };
const set = (id, html) => { const el = $(id); if (el) el.innerHTML = html; };
const txt = (id, t) => { const el = $(id); if (el && t) el.textContent = t; };

/* ---------- content ---------- */
txt('headline', S.headline); txt('role', S.role); txt('intro', S.intro);
if (S.name) { txt('me', S.name); }
set('herobtns', `<a class="btn solid" href="#projects">See my projects</a>${btn('LinkedIn', L.linkedin)}${btn('GitHub', L.github)}${btn('Résumé', L.resume)}`);

const STAT = {live:'Live', building:'Building', planned:'Planned', soon:'Coming soon'};
set('proj', (S.projects || []).map(p => {
  const st = STAT[p.status] ? p.status : 'planned';
  const lk = btn('Code', p.repo, 'btn sm') + btn('Live demo', p.demo, 'btn sm') + btn('Write-up', p.post, 'btn sm');
  return `<article class="card ${st === 'soon' ? 'soon' : 'on'}">
    <div class="stage"><span>${esc(p.stage)}</span><span>${esc(STAT[st])}</span></div>
    <h3>${esc(p.name)}</h3><p>${esc(p.what)}</p>
    ${p.learned ? `<p class="lrn">${esc(p.learned)}</p>` : ''}
    ${(p.stack || []).length ? `<ul class="tags">${p.stack.map(t => `<li>${esc(t)}</li>`).join('')}</ul>` : ''}
    ${lk ? `<div class="btns">${lk}</div>` : ''}</article>`; }).join(''));

set('aboutp', (S.about || []).map(p => `<p>${esc(p)}</p>`).join(''));
set('xp', (S.experience || []).map(x => `<div class="xp"><h3>${esc(x.role)}</h3><div class="org">${esc(x.org)}, ${esc(x.when)}</div>
  ${(x.points || []).length ? `<ul>${x.points.map(p => `<li>${esc(p)}</li>`).join('')}</ul>` : ''}</div>`).join(''));
set('kit', (S.toolkit || []).map(t => `<li>${esc(t)}</li>`).join(''));
set('learning', (S.learning || []).map(([t, w]) => `<li><span>${esc(t)}</span><time>${esc(w)}</time></li>`).join(''));
const EDU = S.education || [];
if (EDU.length) set('edu', EDU.map(([q, s, y]) => `<li><span><b>${esc(s)}</b><br>${esc(q)}</span><time>${esc(y)}</time></li>`).join(''));
else { $('eduh').hidden = true; $('edu').hidden = true; }
set('notelist', (S.notes || []).map(n => { const u = url(n.url);
  return `<li><time>${ym(n.date)}</time>${u ? `<a href="${esc(u)}"${tgt(u)}>${esc(n.title)}</a><span class="soon">Read</span>` : `<span>${esc(n.title)}</span><span class="soon">Soon</span>`}</li>`; }).join(''));
set('lifelist', (S.life || []).map(x => `<div><h3>${esc(x.title)}</h3><p>${esc(x.text)}</p></div>`).join(''));
set('contactbtns', `${btn('Connect on LinkedIn', L.linkedin, 'btn solid')}${btn('GitHub', L.github)}${L.email ? btn(L.email, 'mailto:' + L.email) : ''}${btn('Résumé', L.resume)}`);
txt('yr', `© ${new Date().getFullYear()} ${S.name || ''}`);

/* ---------- route timeline ---------- */
(() => { const R = S.roadmap || []; if (!R.length) { $('route').hidden = true; return; }
  const D = t => new Date(t + 'T00:00:00').getTime();
  const a = D(R[0][1]), b = D(R[R.length-1][2]);
  const n = new Date(), today = new Date(n.getFullYear(), n.getMonth(), n.getDate()).getTime();
  const fmt = t => { const d = new Date(t); return `${d.getDate()} ${MON[d.getMonth()]}`; };
  const cols = R.map(([, s, e]) => `${Math.max(1, D(e) - D(s))}fr`).join(' ');
  const bars = R.map(([, s, e]) => { const s1 = D(s), e1 = D(e);
    const c = today >= e1 ? 'done' : today >= s1 ? 'now' : '';
    return `<i class="${c}" data-p="${c === 'now' ? (100 * (today - s1) / (e1 - s1)).toFixed(1) + '%' : ''}"></i>`; }).join('');
  const labels = R.map(([nm, s, e]) => `<div><b>${esc(nm)}</b><small>${fmt(D(s))} to ${fmt(D(e) - 864e5)}</small></div>`).join('');
  const pin = today >= a && today < b ? `<span class="pin" data-l="${(100 * (today - a) / (b - a)).toFixed(2)}">You are here</span>` : '';
  set('tl', `<div class="tl">${pin}<div class="bar">${bars}</div><div class="labels">${labels}</div></div>`);
  for (const el of document.querySelectorAll('.tl .bar,.tl .labels')) el.style.gridTemplateColumns = cols;
  for (const el of document.querySelectorAll('.tl [data-p]')) if (el.dataset.p) el.style.setProperty('--p', el.dataset.p);
  for (const el of document.querySelectorAll('.tl [data-l]')) el.style.left = el.dataset.l + '%';
})();

/* ---------- mountain scene: Aminur and his dog ---------- */
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const svg = $('scene'), box = $('scenebox'), bub = $('bubble');
const NS = 'http://www.w3.org/2000/svg';
const DOG = String(S.dog || 'Sheru');
const QUIPS = (S.quips && S.quips.length ? S.quips : ["Hi! I'm Aminur."]).map(String);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const R2D = 180 / Math.PI;
let W = 0, Hh = 0, sc = 1;
const ground = x => Hh * (0.79 + 0.04 * Math.sin(x / W * Math.PI * 2.2 + 0.4) + 0.022 * Math.sin(x / W * Math.PI * 5.4 + 1.9));

const HIKER = `
<g id="hk-legB"><rect x="-6" y="-34" width="9" height="32" rx="4" fill="#1e333b"/><rect x="-8" y="-6" width="14" height="7" rx="3" fill="#5a3a26"/></g>
<line x1="-15" y1="-48" x2="-22" y2="0" stroke="#9fb3ba" stroke-width="2.5" stroke-linecap="round"/>
<rect x="-25" y="-74" width="16" height="33" rx="6" fill="#7f9ea8"/>
<rect x="-22" y="-80" width="12" height="7" rx="3.5" fill="#2c4650"/>
<g id="hk-legF"><rect x="-3" y="-34" width="9" height="32" rx="4" fill="#16262c"/><rect x="-4" y="-6" width="14" height="7" rx="3" fill="#6b4630"/></g>
<rect x="-11" y="-75" width="24" height="43" rx="10" fill="#e8602c"/>
<rect x="-11" y="-50" width="24" height="4" fill="#b9461a"/>
<g id="hk-head">
  <rect x="-1" y="-81" width="7" height="7" fill="#b37a5b"/>
  <circle cx="2" cy="-89" r="11.5" fill="#c98d6b"/>
  <path d="M-8 -86 q10 14 21 0 l0 4 q-10 12 -21 0z" fill="#3a2a20"/>
  <path d="M-10 -91 a12 12 0 0 1 24 0z" fill="#2c4650"/>
  <rect x="-11" y="-93" width="26" height="5" rx="2.5" fill="#1e333b"/>
  <circle cx="2" cy="-103" r="3.8" fill="#f4f7f8"/>
  <g id="hk-eyes"><circle cx="6.5" cy="-87.5" r="1.8" fill="#16262c"/><circle cx="11.5" cy="-87.5" r="1.8" fill="#16262c"/></g>
  <path id="hk-mouth" d="M7 -81.5 q3 2 6 0" stroke="#16262c" stroke-width="1.4" fill="none" stroke-linecap="round"/>
</g>
<g id="hk-arm"><rect x="-1" y="-71" width="8" height="30" rx="4" fill="#cf5320"/><circle cx="3" cy="-41" r="4.3" fill="#c98d6b"/></g>`;

const DOGSVG = `
<g id="dg-tail"><path d="M-21 -27 c-12 -2 -19 -14 -13 -27 c4 6 11 10 15 19z" fill="#3b2a20"/><path d="M-34 -52 c2 3 5 5 8 6" stroke="#f2ece4" stroke-width="3.2" stroke-linecap="round" fill="none"/></g>
<g id="dg-legB1"><rect x="-19" y="-18" width="7" height="18" rx="3" fill="#2a1d16"/></g>
<g id="dg-legF1"><rect x="11" y="-18" width="7" height="18" rx="3" fill="#2a1d16"/></g>
<ellipse cx="0" cy="-24" rx="25" ry="12.5" fill="#3b2a20"/>
<ellipse cx="1" cy="-15.5" rx="18" ry="4.5" fill="#c98a4a"/>
<ellipse cx="19" cy="-22" rx="7" ry="9" fill="#f2ece4"/>
<g id="dg-legB2"><rect x="-12" y="-16" width="7" height="16" rx="3" fill="#3b2a20"/><rect x="-13" y="-3.5" width="9" height="4.5" rx="2" fill="#c98a4a"/></g>
<g id="dg-legF2"><rect x="17" y="-16" width="7" height="16" rx="3" fill="#3b2a20"/><rect x="16" y="-3.5" width="9" height="4.5" rx="2" fill="#c98a4a"/></g>
<g id="dg-head">
  <circle cx="28" cy="-38" r="11.5" fill="#3b2a20"/>
  <ellipse cx="37" cy="-33" rx="8.5" ry="5.8" fill="#c98a4a"/>
  <ellipse id="dg-tongue" cx="38" cy="-26.5" rx="3" ry="4.2" fill="#e4717a" opacity="0"/>
  <path d="M31 -29.5 q5 3 10 0" stroke="#2a1d16" stroke-width="1.5" fill="none" stroke-linecap="round"/>
  <circle cx="44.5" cy="-35" r="2.8" fill="#141414"/>
  <circle cx="30.5" cy="-45" r="1.9" fill="#c98a4a"/>
  <g id="dg-eye"><circle cx="32.5" cy="-40.5" r="2.1" fill="#141414"/></g>
  <g id="dg-stick" opacity="0"><line x1="27" y1="-30" x2="55" y2="-33" stroke="#8a5a35" stroke-width="4" stroke-linecap="round"/></g>
  <g id="dg-ear"><path d="M20 -47 c-7 2 -9 13 -4 19 c4 -2 7 -9 8 -15z" fill="#2a1d16"/></g>
</g>`;

const mk = (tag, attrs, html) => { const el = document.createElementNS(NS, tag); for (const k in attrs) el.setAttribute(k, attrs[k]); if (html) el.innerHTML = html; return el; };
const gBg = mk('g', {}), gActors = mk('g', {}), gFx = mk('g', {'pointer-events': 'none'});
svg.append(gBg, gActors, gFx);
const stickEl = mk('g', {opacity: 0, 'pointer-events': 'none'}, '<line x1="-14" y1="0" x2="14" y2="0" stroke="#8a5a35" stroke-width="4" stroke-linecap="round"/><line x1="4" y1="0" x2="9" y2="-6" stroke="#8a5a35" stroke-width="2.5" stroke-linecap="round"/>');
const dogEl = mk('g', {class: 'actor', id: 'dg'}, DOGSVG);
const hkEl = mk('g', {class: 'actor', id: 'hk'}, HIKER);
gActors.append(stickEl, dogEl, hkEl);
const q = id => svg.querySelector('#' + id);
const part = {hLegB: q('hk-legB'), hLegF: q('hk-legF'), hArm: q('hk-arm'), hHead: q('hk-head'), hEyes: q('hk-eyes'), hMouth: q('hk-mouth'),
  dTail: q('dg-tail'), dB1: q('dg-legB1'), dB2: q('dg-legB2'), dF1: q('dg-legF1'), dF2: q('dg-legF2'),
  dHead: q('dg-head'), dEye: q('dg-eye'), dEar: q('dg-ear'), dTongue: q('dg-tongue'), dStick: q('dg-stick')};
const rot = (el, a, x, y) => el.setAttribute('transform', `rotate(${a.toFixed(1)} ${x} ${y})`);
const fire = [];

function drawBg() {
  const far = [[0,.52],[.07,.36],[.15,.47],[.24,.2],[.33,.41],[.42,.27],[.5,.43],[.6,.15],[.69,.37],[.78,.25],[.87,.41],[.94,.3],[1,.38]];
  const mid = [[0,.62],[.1,.5],[.19,.59],[.29,.44],[.39,.58],[.49,.48],[.59,.6],[.68,.46],[.79,.59],[.89,.5],[1,.57]];
  const pts = a => a.map(([x, y]) => `${(x*W).toFixed(1)},${(y*Hh).toFixed(1)}`).join(' ');
  let o = `<circle cx="${W*.86}" cy="${Hh*.16}" r="${Math.min(34, W*.03)}" fill="#f7dcc6"/>`;
  o += `<polygon points="0,${Hh} ${pts(far)} ${W},${Hh}" fill="#b9cdd4"/>`;
  for (let i = 1; i < far.length - 1; i++) if (far[i][1] < far[i-1][1] && far[i][1] < far[i+1][1] && far[i][1] < .3) {
    const x = far[i][0]*W, y = far[i][1]*Hh, k = Hh*.06;
    o += `<polygon points="${x - k*.9},${y + k} ${x},${y} ${x + k*.9},${y + k} ${x + k*.35},${y + k*.75} ${x},${y + k*1.05} ${x - k*.4},${y + k*.78}" fill="#f4f7f8"/>`; }
  o += `<polygon points="0,${Hh} ${pts(mid)} ${W},${Hh}" fill="#7f9ea8"/>`;
  let gp = `M0 ${Hh} L0 ${ground(0).toFixed(1)}`; for (let x = 6; x <= W + 6; x += 6) gp += ` L${x} ${ground(x).toFixed(1)}`; gp += ` L${W} ${Hh}Z`;
  o += `<path class="ground" d="${gp}" fill="#2c4650"/>`;
  for (const f of [.03, .07, .11, .55, .58, .96]) { const x = f*W, y = ground(x) + 3, s = (f*97 % 1) * .4 + .8;
    o += `<g pointer-events="none"><rect x="${x-2}" y="${y-10*s}" width="4" height="${10*s}" fill="#1e333b"/><polygon points="${x-14*s},${y-8*s} ${x},${y-40*s} ${x+14*s},${y-8*s}" fill="#203a43"/><polygon points="${x-10*s},${y-24*s} ${x},${y-52*s} ${x+10*s},${y-24*s}" fill="#203a43"/></g>`; }
  const tx = W*.76, ty = ground(tx) + 2;
  o += `<a href="#projects" aria-label="Base camp: see projects"><g><polygon points="${tx-34},${ty} ${tx},${ty-44} ${tx+34},${ty}" fill="#e8602c"/><polygon points="${tx-9},${ty} ${tx},${ty-22} ${tx+9},${ty}" fill="#16262c"/><line x1="${tx}" y1="${ty-44}" x2="${tx}" y2="${ty-66}" stroke="#e9f0f2" stroke-width="2"/><polygon points="${tx},${ty-66} ${tx+22},${ty-60} ${tx},${ty-54}" fill="#f2b33d"/>
    <text x="${tx}" y="${ty+22}" text-anchor="middle" font-family="DM Mono, monospace" font-size="12" fill="#b8c8cd">base camp</text></g></a>`;
  const fx = W*.83, fy = ground(fx) + 2;
  o += `<g pointer-events="none"><line x1="${fx-10}" y1="${fy}" x2="${fx+10}" y2="${fy-5}" stroke="#6b4630" stroke-width="4" stroke-linecap="round"/><line x1="${fx-10}" y1="${fy-5}" x2="${fx+10}" y2="${fy}" stroke="#5a3a26" stroke-width="4" stroke-linecap="round"/>
    <path id="fl1" d="M${fx} ${fy-4} c-8 -6 -6 -16 0 -24 c6 8 8 18 0 24z" fill="#f2b33d"/><path id="fl2" d="M${fx} ${fy-4} c-4 -4 -3 -9 0 -13 c3 4 4 9 0 13z" fill="#e8602c"/></g>`;
  gBg.innerHTML = o;
  fire.length = 0; fire.push([q('fl1'), fx, fy], [q('fl2'), fx, fy]);
}

/* actors */
const mkActor = (el, kind, xf) => ({el, kind, xf, x: 0, y: 0, vx: 0, vy: 0, face: 1, held: false, air: false, target: null, speed: 110, phase: 0, moving: false, t: 0});
const hk = mkActor(hkEl, 'h', .4), dg = mkActor(dogEl, 'd', .34);
let dogMode = 'follow', sleeping = false, petT = 0, heartT = 0, zT = 0, armT = 0, waveT = 0, greetCd = 0, shakeT = 0, happyT = 0, fetched = 0, quipI = 0;
const stick = {state: 'none', x: 0, y: 0, sx: 0, sy: 0, tx: 0, ty: 0, t: 0, dur: 1, rot: 0, fade: 0};
const P = {x: -1e4, y: -1e4, seen: false};
let idle = 0;

function layout() {
  const oldW = W; W = svg.clientWidth; Hh = svg.clientHeight; if (!W || !Hh) return;
  sc = W < 600 ? .95 : W < 1000 ? 1.15 : 1.35;
  for (const a of [hk, dg]) { a.x = oldW ? a.x * W / oldW : a.xf * W; a.x = clamp(a.x, 30, W - 30); if (!a.air && !a.held) a.y = ground(a.x); }
  drawBg();
}

/* speech bubble */
let bubT = 0;
function say(a, text, ms = 2200) {
  bub.textContent = text; bub.hidden = false; bubT = ms / 1000; bub.dataset.who = a.kind;
}
function placeBubble() {
  if (bub.hidden) return; const a = bub.dataset.who === 'h' ? hk : dg;
  const top = a.y - (a.kind === 'h' ? 112 : 58) * sc;
  bub.style.left = clamp(a.x + (a.kind === 'd' ? 22 * a.face * sc : 0), 80, W - 80) + 'px'; bub.style.top = top + 'px';
}

/* particles */
const parts = [];
function puff(kind, x, y) {
  const el = kind === 'heart' ? mk('path', {d: 'M0 4 C-7 -3 -3 -9 0 -4 C3 -9 7 -3 0 4z', fill: '#e8467c'})
    : mk('text', {'font-family': 'DM Mono, monospace', 'font-size': '15', fill: '#e9f0f2'});
  if (kind === 'z') el.textContent = 'z';
  gFx.append(el); parts.push({el, x, y, vx: (Math.random() - .5) * 20, vy: -40 - Math.random() * 20, life: 0, max: 1.4});
}

/* pointer: track everywhere so the eyes follow the cursor around the page */
const toLocal = e => { const r = svg.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
addEventListener('pointermove', e => { [P.x, P.y] = toLocal(e); P.seen = true; idle = 0; if (sleeping) { sleeping = false; say(dg, 'Woof?', 1200); } }, {passive: true});

let drag = null, dragEnd = 0;
function grab(a, e) {
  e.preventDefault(); e.stopPropagation();
  const [px, py] = toLocal(e);
  drag = {a, id: e.pointerId, ox: a.x - px, oy: a.y - py, sx: px, sy: py, moved: false, lx: px, ly: py, lt: performance.now(), vx: 0, vy: 0};
  svg.setPointerCapture(e.pointerId);
}
hkEl.addEventListener('pointerdown', e => grab(hk, e));
dogEl.addEventListener('pointerdown', e => grab(dg, e));
svg.addEventListener('pointermove', e => {
  if (!drag || e.pointerId !== drag.id) return;
  const [px, py] = toLocal(e), a = drag.a, now = performance.now(), dt = Math.max(8, now - drag.lt) / 1000;
  if (!drag.moved && Math.hypot(px - drag.sx, py - drag.sy) > 5) { drag.moved = true; a.held = true; a.target = null; a.el.classList.add('held');
    if (a === hk) say(hk, 'Whoa, easy!', 1400); else { say(dg, 'Wheee!', 1400); sleeping = false; } }
  if (!drag.moved) return;
  drag.vx = drag.vx * .6 + (px - drag.lx) / dt * .4; drag.vy = drag.vy * .6 + (py - drag.ly) / dt * .4;
  drag.lx = px; drag.ly = py; drag.lt = now;
  a.x = clamp(px + drag.ox, 24, W - 24); a.y = Math.min(py + drag.oy, ground(a.x));
});
function release(e) {
  if (!drag || e.pointerId !== drag.id) return;
  const a = drag.a;
  if (drag.moved) { a.held = false; a.el.classList.remove('held'); a.air = true; a.vx = clamp(drag.vx, -1400, 1400); a.vy = clamp(drag.vy, -1400, 1400); }
  else if (a === hk) { say(hk, QUIPS[quipI++ % QUIPS.length]); waveT = 1.2; }
  else { say(dg, 'Woof!', 1200); if (!a.air) { a.air = true; a.vy = -420; } happyT = 1.5; sleeping = false; }
  drag = null; dragEnd = performance.now();
}
svg.addEventListener('pointerup', release); svg.addEventListener('pointercancel', release);
svg.addEventListener('click', e => { if (e.target.closest('.actor, a') || performance.now() - dragEnd < 250) return; const [px] = toLocal(e); throwStick(px); });
$('throwbtn').addEventListener('click', () => throwStick(clamp(hk.x + (hk.x < W / 2 ? 1 : -1) * (160 + Math.random() * 220), 40, W - 40)));

function throwStick(tx) {
  if (stick.state === 'fly' || stick.state === 'carried' || hk.held || hk.air) return;
  tx = clamp(tx, 40, W - 40);
  hk.face = tx >= hk.x ? 1 : -1; armT = .45; hk.target = null;
  Object.assign(stick, {state: 'fly', sx: hk.x + 4 * hk.face * sc, sy: hk.y - 72 * sc, tx, ty: ground(tx) - 2, t: 0, dur: reduce ? .01 : .55 + Math.abs(tx - hk.x) / 1400, fade: 0});
  stickEl.setAttribute('opacity', 1);
  dogMode = 'fetch'; sleeping = false; dg.target = null;
  say(dg, 'Woof!', 900);
}

function land(a, impact) {
  if (a === dg) { shakeT = .6; if (impact > 650) say(dg, 'Again!', 1300); }
  else if (impact > 650) { say(hk, 'I meant to do that.', 1600); }
}

function mouthX() { return dg.x + 44 * dg.face * sc; }

/* main loop */
let last = 0, running = true;
function step(now) {
  const dt = Math.min(.05, (now - (last || now)) / 1000); last = now;
  if (!running) return;
  if (!W) layout();
  idle += dt; greetCd -= dt; bubT -= dt; armT -= dt; waveT -= dt; shakeT -= dt; happyT -= dt;
  if (bubT <= 0 && !bub.hidden) bub.hidden = true;

  /* stick */
  if (stick.state === 'fly') { stick.t += dt / stick.dur; const u = Math.min(1, stick.t);
    stick.x = stick.sx + (stick.tx - stick.sx) * u; stick.y = stick.sy + (stick.ty - stick.sy) * u - Math.sin(Math.PI * u) * Math.min(160, 60 + Math.abs(stick.tx - stick.sx) * .25);
    stick.rot += dt * 720; if (u >= 1) { stick.state = 'ground'; stick.rot = 8; } }
  if (stick.state === 'dropped') { stick.fade += dt; if (stick.fade > 1.6) { stick.state = 'none'; stickEl.setAttribute('opacity', 0); } else stickEl.setAttribute('opacity', (1 - Math.max(0, stick.fade - 1) / .6).toFixed(2)); }
  if (stick.state === 'carried') { part.dStick.setAttribute('opacity', 1); stickEl.setAttribute('opacity', 0); } else part.dStick.setAttribute('opacity', 0);
  if (stick.state === 'fly' || stick.state === 'ground' || stick.state === 'dropped') stickEl.setAttribute('transform', `translate(${stick.x.toFixed(1)} ${stick.y.toFixed(1)}) rotate(${stick.rot.toFixed(0)}) scale(${sc})`);

  /* dog brain */
  if (!dg.held && !dg.air) {
    if (dogMode === 'fetch' && stick.state === 'ground') { const d = stick.x >= dg.x ? 1 : -1; dg.target = stick.x - 44 * d * sc; dg.speed = 300; if (Math.abs(dg.x - dg.target) < 4) { dg.face = d; stick.state = 'carried'; dogMode = 'return'; } }
    else if (dogMode === 'fetch' && stick.state === 'fly') { dg.target = clamp(stick.tx - 44 * (stick.tx >= dg.x ? 1 : -1) * sc, 24, W - 24); dg.speed = 260; }
    else if (dogMode === 'return') { const side = dg.x < hk.x ? -1 : 1; dg.target = hk.x + side * 62 * sc; dg.speed = 240;
      if (!hk.air && !hk.held && Math.abs(dg.x - dg.target) < 4) { dg.face = -side; stick.state = 'dropped'; stick.x = mouthX(); stick.y = ground(stick.x) - 2; stick.rot = 4; stick.fade = 0; stickEl.setAttribute('opacity', 1);
        dogMode = 'follow'; fetched++; happyT = 2.2; $('fetched').textContent = `${DOG} fetched ${fetched} stick${fetched === 1 ? '' : 's'}`;
        say(hk, fetched === 1 ? `Good dog, ${DOG}!` : fetched % 5 === 0 ? `${fetched} sticks. ${DOG} could do this all day.` : 'Good dog!', 1600); hk.face = side; } }
    else if (dogMode === 'follow') { const want = hk.x - 58 * hk.face * sc; dg.speed = 170;
      if (!hk.air && !hk.held && Math.abs(dg.x - want) > 46 && !sleeping) dg.target = clamp(want, 24, W - 24); }
    if (dogMode === 'follow' && !dg.moving && idle > 9 && !sleeping && dg.target === null) sleeping = true;
  }
  hk.speed = 90;

  /* physics + walking */
  for (const a of [hk, dg]) {
    a.moving = false; a.t += dt;
    if (a.held) { a.phase += dt * 22; }
    else if (a.air) { a.vy += 2000 * dt; a.x += a.vx * dt; a.y += a.vy * dt;
      if (a.x < 24 || a.x > W - 24) { a.x = clamp(a.x, 24, W - 24); a.vx *= -.5; }
      const g = ground(a.x); if (a.y >= g) { a.y = g; const imp = a.vy;
        if (imp > 450 && !reduce) { a.vy = -imp * .32; a.vx *= .55; } else { a.air = false; a.vx = 0; a.vy = 0; land(a, imp); } } }
    else {
      if (a.target !== null) { const d = a.target - a.x;
        if (Math.abs(d) < 2 || reduce) { a.x = reduce ? a.target : a.x + d; a.target = null; }
        else { const s = Math.sign(d) * Math.min(Math.abs(d), a.speed * dt); a.x += s; a.face = Math.sign(d); a.moving = true; a.phase += Math.abs(s) * (a.kind === 'd' ? .28 : .16); } }
      else if (P.seen) { if (P.x > a.x + 14) a.face = 1; else if (P.x < a.x - 14) a.face = -1; }
      a.y = ground(a.x);
    }
  }

  /* hiker pose */
  const hHeadX = hk.x + 4 * hk.face * sc, hHeadY = hk.y - 89 * sc;
  const dH = Math.hypot(P.x - hHeadX, P.y - hHeadY);
  if (dH < 150 && !hk.held && !hk.air && !hk.moving) { waveT = Math.max(waveT, .3); if (greetCd <= 0 && bub.hidden) { say(hk, QUIPS[0], 1600); greetCd = 10; } }
  let legA = 0, armA = 12;
  if (hk.held || hk.air) { legA = Math.sin(hk.t * 18) * 30; armA = -120 + Math.sin(hk.t * 16) * 40; }
  else if (hk.moving) { legA = Math.sin(hk.phase) * 26; armA = 12 - Math.sin(hk.phase) * 22; }
  if (armT > 0) armA = armT > .25 ? -165 : 70;
  else if (waveT > 0 && !hk.held && !hk.air) armA = -150 + (reduce ? 0 : Math.sin(hk.t * 12) * 22);
  rot(part.hLegB, -legA, 0, -32); rot(part.hLegF, legA, 2, -32); rot(part.hArm, armA, 3, -68);
  let lx = (P.x - hHeadX) * hk.face, ly = P.y - hHeadY; if (!P.seen) { lx = 60; ly = 0; }
  const hAng = hk.held ? Math.sin(hk.t * 9) * 12 : clamp(Math.atan2(ly, Math.max(lx, 20)) * R2D * .6, -24, 20);
  rot(part.hHead, hAng, 2, -80);
  part.hEyes.setAttribute('transform', `translate(${clamp(lx / 70, -1.4, 1.6).toFixed(2)} ${clamp(ly / 70, -1.3, 1.3).toFixed(2)})`);
  part.hMouth.setAttribute('d', hk.held || hk.air ? 'M8 -82 q2.5 -2 5 0 q-2.5 3 -5 0' : waveT > 0 || happyT > 0 ? 'M7 -82 q3 3.5 6 0' : 'M7 -81.5 q3 2 6 0');
  const bob = hk.moving ? Math.abs(Math.sin(hk.phase)) * -2 : 0;
  hkEl.setAttribute('transform', `translate(${hk.x.toFixed(1)} ${(hk.y + bob).toFixed(1)}) scale(${hk.face * sc} ${sc})`);

  /* dog pose */
  const dHeadX = dg.x + 30 * dg.face * sc, dHeadY = dg.y - 38 * sc;
  const dD = Math.hypot(P.x - dHeadX, P.y - dHeadY);
  if (dD < 75 && !dg.held) { petT += dt; sleeping = false; if (petT > .5) { heartT -= dt; if (heartT <= 0 && !reduce) { puff('heart', dHeadX, dHeadY - 14 * sc); heartT = .28; } if (petT > .5 && petT - dt <= .5) say(dg, `${DOG} likes that.`, 1400); } }
  else petT = 0;
  const happy = petT > .3 || happyT > 0 || dogMode !== 'follow';
  const near = dD < 180;
  let wag = reduce ? 0 : sleeping ? Math.sin(dg.t * 1.5) * 3 : Math.sin(dg.t * (happy ? 26 : near ? 14 : 6)) * (happy ? 26 : near ? 16 : 8);
  let a1 = 0, a2 = 0, sleepY = 0;
  if (dg.held || dg.air) { a1 = Math.sin(dg.t * 26) * 34; a2 = -a1; wag = 35; }
  else if (dg.moving) { a1 = Math.sin(dg.phase) * 30; a2 = -a1; }
  if (sleeping) { sleepY = 9; zT -= dt; if (zT <= 0 && !reduce) { puff('z', dg.x + 30 * dg.face * sc, dg.y - 40 * sc); zT = 1.1; } }
  const legT = (el, a, x) => el.setAttribute('transform', sleeping ? `translate(0 0) matrix(1 0 0 .3 0 0)` : `rotate(${a.toFixed(1)} ${x} -16)`);
  legT(part.dB1, a1, -15); legT(part.dF1, a2, 14); legT(part.dB2, a2, -8); legT(part.dF2, a1, 20);
  rot(part.dTail, dg.held ? 30 : wag, -21, -27);
  let dlx = (P.x - dHeadX) * dg.face, dly = P.y - dHeadY; if (!P.seen) { dlx = 60; dly = 0; }
  const dAng = sleeping ? 22 : dg.held ? -14 : clamp(Math.atan2(dly, Math.max(dlx, 20)) * R2D * .5, -26, 22) + (shakeT > 0 ? Math.sin(shakeT * 60) * 14 : 0);
  rot(part.dHead, dAng, 22, -32);
  part.dEye.setAttribute('transform', sleeping ? 'translate(0 1) scale(1 .2)' : `translate(${clamp(dlx / 80, -1.2, 1.4).toFixed(2)} ${clamp(dly / 80, -1.2, 1.2).toFixed(2)})`);
  rot(part.dEar, near && !sleeping ? -22 + Math.sin(dg.t * 8) * 4 : dg.held || dg.air ? -50 : 0, 20, -46);
  part.dTongue.setAttribute('opacity', happy && !sleeping && stick.state !== 'carried' ? 1 : 0);
  const dbob = dg.moving ? Math.abs(Math.sin(dg.phase)) * -3 : 0;
  dogEl.setAttribute('transform', `translate(${dg.x.toFixed(1)} ${(dg.y + dbob + sleepY * sc).toFixed(1)}) scale(${dg.face * sc} ${sc})`);

  /* campfire + particles */
  if (!reduce) for (const [el, x, y] of fire) { const s = 1 + Math.sin(now / 90 + x) * .12 + Math.sin(now / 37) * .05; el.setAttribute('transform', `translate(${x} ${y}) scale(${(2 - s).toFixed(3)} ${s.toFixed(3)}) translate(${-x} ${-y})`); }
  for (let i = parts.length - 1; i >= 0; i--) { const p = parts[i]; p.life += dt; p.x += p.vx * dt; p.y += p.vy * dt;
    if (p.life > p.max) { p.el.remove(); parts.splice(i, 1); continue; }
    p.el.setAttribute('transform', `translate(${p.x.toFixed(1)} ${p.y.toFixed(1)}) scale(${(1 + p.life * .4).toFixed(2)})`); p.el.setAttribute('opacity', (1 - p.life / p.max).toFixed(2)); }
  placeBubble();
  requestAnimationFrame(step);
}
const ro = new ResizeObserver(() => layout()); ro.observe(svg);
const io = new IntersectionObserver(es => { const v = es[0].isIntersecting; if (v && !running) { running = true; last = 0; requestAnimationFrame(step); } else if (!v) running = false; });
io.observe(box);
layout(); requestAnimationFrame(step);
})();
