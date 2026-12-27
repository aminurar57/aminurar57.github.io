/* © 2026 Aminur (github.com/aminurar57). All rights reserved. See LICENSE. */
/* explorer.js: draws the bubbles. Data comes from data.js, which model/4_export.py writes. */
(() => {
'use strict';
const D = window.FX, $ = id => document.getElementById(id);
if (!D) { $('panel').textContent = "The film data didn't load. Refresh the page to try again."; return; }
const TITLE = 0, YEAR = 1, KIND = 2, GROUP = 3, RATE = 4, SRC = 5, FAME = 6, X = 7, Y = 8, ABOUT = 9, WIKI = 10, GEN = 11, ID = 12;
const T = D.t, N = T.length, COL = ['#ffd166','#ff5d6c','#27d3e6','#52dba4','#6ea8ff','#ff8c4a','#c5ee6a','#ff9bd0','#bd9bff','#cfc4dd'];
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, k) => a + (b - a) * k;
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
const fold = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/&/g, 'and').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
const KEY = T.map(t => fold(t[TITLE]));
const kindName = t => t[KIND] ? 'series' : 'film';

/* Ratings mostly sit between 5 and 8, so the scale is stretched: a 9 should look clearly bigger than a 6. */
const weight = t => t[RATE] != null ? Math.pow(clamp((t[RATE] - 3.5) / 5.5, 0, 1), 1.7) : .08 + .34 * Math.pow(t[FAME] / 100, 1.5);
const WT = T.map(weight);

let mode = 'near', kind = 'both', focus = 0, only = -1, hover = -1, W = 0, H = 0, dpr = 1;
const fits = i => (kind === 'both' || (kind === 'series') === !!T[i][KIND]);

/* The matches come in parts of 230 titles, and each part loads when it's first needed. */
const PART = D.part, NEAR = {}, asked = {}, VER = ((document.currentScript || {}).src || '').split('?')[1], lists = i => { const p = NEAR[Math.floor(i / PART)]; return p && p[0][i % PART]; };
let failed = false, soon = 0;
window.FXN = (k, p) => { NEAR[k] = p; clearTimeout(soon); soon = setTimeout(arrived, 0); };
function need(ids) { let all = true; for (const i of ids) { const k = Math.floor(i / PART); if (NEAR[k]) continue; all = false; if (asked[k]) continue; asked[k] = 1; const s = document.createElement('script'); s.src = `near/${k}.js${VER ? '?' + VER : ''}`; s.onerror = () => { asked[k] = 0; failed = true; window.SHELL?.ready(); if (mode !== 'map') panel(); }; document.head.append(s); } return all; }
function arrived() { failed = false; if (mode === 'fav' ? need([...STARS, ...HEARTS]) : need([focus])) { if (fresh) { fresh = false; layout(); panel(true); } window.SHELL?.ready(); } }
let fresh = false;
function neighbours(i, k = 14) {
  const both = lists(i); if (!both) { fresh = true; need([i]); return []; }
  const W2 = NEAR[Math.floor(i / PART)][1], pack = a => { const o = []; for (let j = 0; j < a.length; j += 3) o.push({i: a[j], s: a[j+1], w: W2[a[j+2]]}); return o; };
  const f = pack(both[0]), s = pack(both[1]);
  if (kind === 'film') return f; if (kind === 'series') return s;
  // "Both" always keeps a few of the other kind, or series would rarely appear next to a film
  const own = T[i][KIND] ? s : f, other = T[i][KIND] ? f : s;
  return own.slice(0, k - 5).concat(other.slice(0, 5)).sort((a, b) => b.s - a.s);
}

/* ---------- canvas ---------- */
const cv = $('cv'), g = cv.getContext('2d'), box = cv.parentElement, tip = $('tip');
/* favourites: Aminur's come from content.js, a visitor's stay in their own browser */
const S = window.SITE || {}, STARS = new Set(), HEARTS = new Set();
for (const f of S.favourites || []) { const m = /^(.*?)\s*\((\d{4})\)$/.exec(f), k = fold(m ? m[1] : f); const c = T.map((t, i) => i).filter(i => KEY[i] === k && (!m || T[i][YEAR] === +m[2])).sort((a, b) => T[b][FAME] - T[a][FAME]); if (c.length) STARS.add(c[0]); else console.info('Not in the explorer yet:', f); }
const TOP = T.map((t, i) => i).filter(i => S.bubbles && T[i][TITLE] === S.bubbles.top && STARS.has(i))[0];
try { for (const id of (localStorage.getItem('favs') || '').split(',')) { const i = T.findIndex(t => t[ID] === id); if (i >= 0) HEARTS.add(i); } } catch (e) {}
const heart = i => { HEARTS.has(i) ? HEARTS.delete(i) : HEARTS.add(i); try { localStorage.setItem('favs', [...HEARTS].map(k => T[k][ID]).join(',')); } catch (e) {} };
const CODES = {Q79784: 'PIVOT', Q23572: 'WINTER', Q8539: 'BAZINGA', Q229633: 'AAL IZ WELL', Q3438002: 'ROCKSTAR', Q13417189: 'GRAVITY'};   // cheats for the camp on the front page
const FONT = '"Hanken",system-ui,sans-serif';
let near = new Map(), links = [], cam = {x: 0, y: 0, z: .3}, goal = null, raf = 0, visible = true, idle = 0;
const mapR = new Float32Array(N).fill(1);

function wrap(text, r, size) {            // break a title into lines that fit inside a circle
  g.font = `700 ${size}px ${FONT}`; const max = r * 1.62, out = []; let line = '';
  for (const w of text.split(/\s+/)) { const t = line ? line + ' ' + w : w; if (g.measureText(t).width <= max || !line) line = t; else { out.push(line); line = w; } }
  out.push(line); const h = size * 1.08, m = (out.length - 1) / 2;
  return out.every((l, k) => { const y = (Math.abs(k - m) + .5) * h; return y < r * .92 && g.measureText(l).width / 2 <= Math.sqrt(r * r * .86 - y * y); }) ? out : null;
}
function badge(k, x, y, s) { g.beginPath(); if (k) { g.moveTo(x, y + s * .85); g.bezierCurveTo(x - s * 1.7, y - s * .3, x - s * .7, y - s * 1.25, x, y - s * .4); g.bezierCurveTo(x + s * .7, y - s * 1.25, x + s * 1.7, y - s * .3, x, y + s * .85); g.fillStyle = '#ff6b9c'; } else { for (let i = 0; i < 10; i++) { const a = -1.5708 + i * .62832, q = i % 2 ? s * .45 : s; g[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * q, y + Math.sin(a) * q); } g.closePath(); g.fillStyle = '#ffd166'; } g.fill(); }
const cache = new Map();
function label(i, r) {
  const q = Math.floor(r / 3) * 3, k = i * 1000 + q; if (cache.has(k)) return cache.get(k);
  let res = null; for (let s = Math.min(24, q * .38); s >= 11; s -= 1) { const l = wrap(T[i][TITLE], q, s); if (l) { res = {l, s}; break; } }
  if (cache.size > 6000) cache.clear(); cache.set(k, res); return res;
}
function bubble(i, x, y, r, a, big) {
  const t = T[i], c = COL[t[GROUP]], rated = t[RATE] != null;
  g.globalAlpha = a; g.beginPath(); g.arc(x, y, r, 0, 6.2832);
  if (rated) { g.fillStyle = c; g.fill(); }
  else { g.fillStyle = '#2b1f50'; g.fill(); g.strokeStyle = c; g.lineWidth = clamp(r * .07, 1, 3.5); if (r > 7) g.setLineDash([r * .22, r * .14]); g.beginPath(); g.arc(x, y, r - g.lineWidth / 2, 0, 6.2832); g.stroke(); g.setLineDash([]); }
  if (r > 9) { const m = [STARS.has(i) && 0, HEARTS.has(i) && 1].filter(v => v !== false); m.forEach((k, n) => { const q = clamp(r * .3, 6.5, 15), an = -.8 + n * .75, bx = x + Math.cos(an) * r * 1.02, by = y + Math.sin(an) * r * 1.02; g.beginPath(); g.arc(bx, by, q, 0, 6.2832); g.fillStyle = '#170d2b'; g.fill(); badge(k, bx, by, q * .72); }); }
  if (r < 17 && !big) { g.globalAlpha = 1; return; }
  const L = label(i, r); g.fillStyle = rated ? '#170d2b' : '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle';
  if (L) { const extra = r > 46 ? L.s * .5 : 0; g.font = `700 ${L.s}px ${FONT}`; L.l.forEach((s, k) => g.fillText(s, x, y - extra + (k - (L.l.length - 1) / 2) * L.s * 1.08));
    if (extra) { g.font = `500 ${Math.max(12, L.s * .72)}px ${FONT}`; g.fillText(rated ? t[RATE].toFixed(1) : t[YEAR], x, y - extra + (L.l.length / 2) * L.s * 1.08 + L.s * .55); } }
  else if (big) under(i, x, y, r);
  g.globalAlpha = 1;
}
function under(i, x, y, r) {              // too small for a name inside, so write it below
  let s = T[i][TITLE]; if (s.length > 22) s = s.slice(0, 20).trimEnd() + '…'; g.font = `700 13px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'top';
  g.lineJoin = 'round'; g.lineWidth = 4; g.strokeStyle = '#1f1646'; g.strokeText(s, x, y + r + 5); g.fillStyle = '#fff'; g.fillText(s, x, y + r + 5);
}
const unit = () => clamp(Math.min(W * .78, H) / 620, .56, 1.25);
const baseR = i => (21 + 50 * WT[i]) * unit();

/* Close-up: the chosen title in the middle, the closest ones nearest to it. */
function layout() {
  if (!W) { links = neighbours(focus); return; }
  if (mode === 'fav') return layoutFav();
  const ns = neighbours(focus), keep = new Set([focus, ...ns.map(n => n.i)]), u = unit(), asp = clamp(W / H, .62, 1.75);
  for (const [i, b] of near) if (!keep.has(i)) b.out = true;
  const from = near.get(focus), ox = from ? from.x : W / 2, oy = from ? from.y : H / 2;
  const put = (i, tx, ty, r) => { let b = near.get(i); if (!b) { b = {i, x: ox + (tx - W/2) * .15, y: oy + (ty - H/2) * .15, vx: 0, vy: 0, r: 2, a: 0}; near.set(i, b); } Object.assign(b, {tx, ty, R: r, out: false}); return b; };
  put(focus, W / 2, H / 2, Math.max(baseR(focus) * 1.18, 58 * u));
  const top = ns.length ? ns[0].s : 1, low = ns.length ? ns[ns.length - 1].s : 0;
  ns.forEach((n, k) => { const far = ns.length > 1 ? .55 * (k / (ns.length - 1)) + .45 * (top - n.s) / Math.max(1, top - low) : 0;
    const ang = -1.35 + k * 2.39996, d = (150 + 150 * far) * u; put(n.i, W/2 + Math.cos(ang) * d * Math.sqrt(asp) * 1.06, H/2 + Math.sin(ang) * d / Math.sqrt(asp) * 1.02, baseR(n.i)); });
  links = ns; wake(260);
}
/* Favourites: everyone's picks in one cluster, best rated towards the middle */
let taste = [];
function layoutFav() {
  const all = [...new Set([...STARS, ...HEARTS])].filter(fits).sort((a, b) => WT[b] - WT[a]), keep = new Set(all), raw = i => 34 + 30 * WT[i], u = clamp(Math.sqrt(.5 * W * H / Math.max(1, all.reduce((s, i) => s + 3.1416 * raw(i) ** 2, 0))), .5, Math.min(W, H) * .2 / 64), asp = clamp(W / H, .7, 1.9);
  for (const [i, b] of near) if (!keep.has(i)) b.out = true;
  all.forEach((i, k) => { const a = k * 2.39996, d = 78 * u * Math.sqrt(k), tx = W / 2 + Math.cos(a) * d * Math.sqrt(asp), ty = H / 2 + Math.sin(a) * d / Math.sqrt(asp); let b = near.get(i); if (!b) { b = {i, x: W / 2 + (tx - W / 2) * .2, y: H / 2 + (ty - H / 2) * .2, vx: 0, vy: 0, r: 2, a: 0}; near.set(i, b); } Object.assign(b, {tx, ty, R: raw(i) * u, out: false}); });
  links = []; const src = HEARTS.size ? HEARTS : STARS, sum = new Map(); if (!need([...STARS, ...HEARTS])) fresh = true; for (const i of src) for (const a of lists(i) || []) for (let j = 0; j < a.length; j += 3) if (!STARS.has(a[j]) && !HEARTS.has(a[j]) && fits(a[j])) { const o = sum.get(a[j]) || {i: a[j], s: 0, from: [i, 0]}; o.s += a[j+1] + 6; if (a[j+1] > o.from[1]) o.from = [i, a[j+1]]; sum.set(a[j], o); }
  taste = [...sum.values()].sort((a, b) => b.s - a.s).slice(0, 10); wake(260);
}
function stepNear() {
  const L = [...near.values()], K = reduce ? 1 : .14; let busy = false;
  for (const b of L) { const c = mode !== 'fav' && b.i === focus, h = b.i === hover;
    const want = b.out ? 0 : b.R * (h ? (c ? 1.1 : 1.42) : hover >= 0 && !c ? .93 : 1); b.r += (want - b.r) * (reduce ? 1 : .17); b.a += ((b.out ? 0 : 1) - b.a) * (reduce ? 1 : .16);
    if (Math.abs(want - b.r) > .15) busy = true;
    if (b.out) { if (b.a < .03) near.delete(b.i); continue; }
    b.vx = (b.vx + (b.tx - b.x) * (c ? .1 : .028)) * .74; b.vy = (b.vy + (b.ty - b.y) * (c ? .1 : .028)) * .74; }
  for (let it = 0; it < (reduce ? 60 : 5); it++) for (let p = 0; p < L.length; p++) for (let s = p + 1; s < L.length; s++) { const a = L[p], b = L[s]; if (a.out || b.out) continue;
    let ex = b.x - a.x, ey = b.y - a.y, d = Math.hypot(ex, ey) || 1; const o = a.r + b.r + (mode === 'fav' ? 11 : 7) - d; if (o <= 0) continue; ex /= d; ey /= d;
    const ha = a.i === focus || a.i === hover ? .12 : 1, hb = b.i === focus || b.i === hover ? .12 : 1, m = o * .5 / (ha + hb); a.x -= ex * m * ha; a.y -= ey * m * ha; b.x += ex * m * hb; b.y += ey * m * hb; }
  for (const b of L) { if (b.out) continue; if (reduce && !b.set) { b.x = b.tx; b.y = b.ty; b.set = 1; } b.x += b.vx * K * 7; b.y += b.vy * K * 7; const m = b.r + 5; b.x = clamp(b.x, m, W - m); b.y = clamp(b.y, m, H - m); if (Math.abs(b.x - b.wx) + Math.abs(b.y - b.wy) > .05 || b.wx === undefined) busy = true; b.wx = b.x; b.wy = b.y; }   /* neighbours can lean on each other for ever, so what counts is whether anything still moves on the screen */
  return busy;
}
function drawNear() {
  if (mode === 'fav') { const L = [...near.values()].sort((a, b) => (a.i === hover) - (b.i === hover)); for (const b of L) bubble(b.i, b.x, b.y, Math.max(1, b.r), b.a * (only >= 0 && T[b.i][GROUP] !== only ? .2 : 1), true); return; }
  const c = near.get(focus); if (!c) return; g.lineCap = 'round';
  for (const n of links) { const b = near.get(n.i); if (!b || b.out) continue; const on = hover === n.i; g.globalAlpha = b.a * (on ? .95 : .3); g.strokeStyle = on ? '#fff4e2' : COL[T[n.i][GROUP]]; g.lineWidth = on ? 4 : 1 + n.s / 14; g.beginPath(); g.moveTo(c.x, c.y); g.lineTo(b.x, b.y); g.stroke(); }
  g.globalAlpha = 1;
  const L = [...near.values()].sort((a, b) => (a.i === hover) - (b.i === hover));
  for (const b of L) bubble(b.i, b.x, b.y, Math.max(1, b.r), b.a * (only >= 0 && T[b.i][GROUP] !== only && b.i !== focus ? .25 : 1), true);
  g.strokeStyle = '#fff4e2'; g.lineWidth = 4; g.beginPath(); g.arc(c.x, c.y, c.r + 5, 0, 6.2832); g.stroke();
}

/* Full map: every title at once. The pointer works like a lens and gently pushes neighbours aside. */
const mr = i => 8 + 26 * WT[i];
let lens = null, lk = 0;
function stepMap() {
  let busy = false;
  if (goal) { const k = reduce ? 1 : .11; cam.x = lerp(cam.x, goal.x, k); cam.y = lerp(cam.y, goal.y, k); cam.z = Math.exp(lerp(Math.log(cam.z), Math.log(goal.z), k)); if (Math.hypot(cam.x - goal.x, cam.y - goal.y) * cam.z < .4 && Math.abs(cam.z / goal.z - 1) < .004) goal = null; else busy = true; }
  const lt = lens ? 1 : 0; lk += (lt - lk) * (reduce ? 1 : .15); if (Math.abs(lt - lk) > .01) busy = true; return busy;
}
let shown = [];
function drawMap() {
  shown = []; const z = cam.z, R = Math.min(W, H) * .24, m = 60;
  for (let i = 0; i < N; i++) { let x = (T[i][X] - cam.x) * z + W / 2, y = (T[i][Y] - cam.y) * z + H / 2; if (x < -m || y < -m || x > W + m || y > H + m) continue;
    let r = Math.max(1.3, mr(i) * z), gone = !fits(i) || (only >= 0 && T[i][GROUP] !== only);
    if (lens && lk > .01) { const ex = x - lens.x, ey = y - lens.y, d = Math.hypot(ex, ey); if (d < R) { const f = 1 - d / R, grow = 1 + lk * 2.1 * f * f * clamp(1.1 - z * .55, .1, 1), nd = lerp(d, R * Math.pow(d / R, .62), lk * clamp(1.1 - z * .55, .1, 1)); if (d > .01) { x = lens.x + ex / d * nd; y = lens.y + ey / d * nd; } r *= grow; } }
    const target = i === hover ? Math.max(r * 1.35, 34) : 0; mapR[i] += (target - mapR[i]) * (reduce ? 1 : .25); if (mapR[i] > r) r = mapR[i];
    shown.push([i, x, y, r, gone]); }
  for (const s of shown) if (s[4]) bubble(s[0], s[1], s[2], Math.min(s[3], 9), .13);
  let top = null; for (const s of shown) if (!s[4]) { if (s[0] === hover) top = s; else bubble(s[0], s[1], s[2], s[3], .96); }
  const f = shown.find(s => s[0] === focus); if (f) { if (!label(focus, f[3]) || f[3] < 17) under(focus, f[1], f[2], f[3] + 4); g.strokeStyle = '#fff4e2'; g.lineWidth = 3; g.beginPath(); g.arc(f[1], f[2], f[3] + 4, 0, 6.2832); g.stroke(); }
  if (top) { bubble(top[0], top[1], top[2], top[3], 1, true); g.strokeStyle = '#fff4e2'; g.lineWidth = 3; g.beginPath(); g.arc(top[1], top[2], top[3] + 2, 0, 6.2832); g.stroke(); }
}
function frame() {
  raf = 0; g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H);
  const busy = mode !== 'map' ? stepNear() : stepMap(); mode !== 'map' ? drawNear() : drawMap(); placeTip();
  if (busy) idle = Math.max(idle, 24); if (idle-- > 0 && visible) raf = requestAnimationFrame(frame);
}
function wake(n = 40) { idle = Math.max(idle, n); if (!raf) raf = requestAnimationFrame(frame); }
new IntersectionObserver(e => { visible = e[0].isIntersecting; if (visible) wake(); }).observe(box);
new ResizeObserver(() => { const w = box.clientWidth, h = box.clientHeight; if (!w || !h) return; dpr = Math.min(2, devicePixelRatio || 1); const first = !W; W = w; H = h; cv.width = w * dpr; cv.height = h * dpr; cache.clear(); if (first) home(); layout(); }).observe(box);
if (document.fonts) document.fonts.ready.then(() => { cache.clear(); wake(); });

/* ---------- pointer ---------- */
function hit(x, y) {
  let best = -1, bd = 1e9;
  if (mode !== 'map') { for (const b of near.values()) { const d = Math.hypot(b.x - x, b.y - y) - b.r; if (!b.out && d < 2 && d < bd) { bd = d; best = b.i; } } }
  else for (const s of shown) { if (s[4]) continue; const d = Math.hypot(s[1] - x, s[2] - y) - s[3]; if (d < 4 && d < bd) { bd = d; best = s[0]; } }
  return best;
}
function setHover(i) { if (i === hover) return; hover = i; cv.classList.toggle('hit', i >= 0); document.querySelectorAll('.nb button').forEach(b => b.classList.toggle('on', +b.dataset.i === i)); fillTip(); wake(50); }
function fillTip() {
  tip.hidden = hover < 0 || (hover === focus && mode === 'near'); if (tip.hidden) return; const t = T[hover], n = links.find(k => k.i === hover);
  tip.replaceChildren(el('b', '', t[TITLE]), el('span', '', `${t[YEAR]} ${kindName(t)}${t[RATE] != null ? `, rated ${t[RATE].toFixed(1)}` : ', no open rating'}`));
  if (STARS.has(hover)) tip.append(el('span', 'fv', hover === TOP ? "Aminur's all-time favourite" : "One of Aminur's favourites")); if (HEARTS.has(hover)) tip.append(el('span', 'fv', 'In your favourites'));
  if (n && mode === 'near') tip.append(el('span', '', n.w)); else if (t[GEN].length) tip.append(el('span', '', t[GEN].join(', ')));
}
function placeTip() {
  if (tip.hidden) return; let x, y, r; if (mode !== 'map') { const b = near.get(hover); if (!b) return; ({x, y, r} = b); } else { const s = shown.find(k => k[0] === hover); if (!s) return; [, x, y, r] = s; }
  const w = tip.offsetWidth, h = tip.offsetHeight, fitsR = x + r + 12 + w < W - 8, fitsL = x - r - 12 - w > 8, right = fitsR && !(mode === 'near' && x < W / 2 && fitsL); let tx = right ? x + r + 12 : x - r - 12 - w, ty = y - h / 2;
  if (tx < 8 || (mode === 'near' && right && x < W / 2)) { tx = clamp(x - w / 2, 8, W - w - 8); ty = y - r - h - 10 > 8 ? y - r - h - 10 : y + r + 10; }
  tip.style.transform = `translate(${tx}px,${clamp(ty, 8, Math.max(8, H - h - 8))}px)`;
}
const pts = new Map(); let moved = 0, pinch = 0, downHit = -1;
const at = e => { const r = cv.getBoundingClientRect(); return {x: e.clientX - r.left, y: e.clientY - r.top}; };
cv.addEventListener('pointerdown', e => { const p = at(e); pts.set(e.pointerId, p); moved = 0; downHit = hit(p.x, p.y); if (mode === 'map') { cv.setPointerCapture(e.pointerId); goal = null; if (e.pointerType !== 'mouse') lens = null; } if (pts.size === 2) { const [a, b] = [...pts.values()]; pinch = Math.hypot(a.x - b.x, a.y - b.y); } });
cv.addEventListener('pointermove', e => { const p = at(e), o = pts.get(e.pointerId);
  if (o) { moved += Math.hypot(p.x - o.x, p.y - o.y); pts.set(e.pointerId, p);
    if (mode === 'map') { if (pts.size === 2) { const [a, b] = [...pts.values()], d = Math.hypot(a.x - b.x, a.y - b.y); if (pinch) zoomAt((a.x + b.x) / 2, (a.y + b.y) / 2, d / pinch); pinch = d; }
      else if (moved > 5) { cam.x -= (p.x - o.x) / cam.z; cam.y -= (p.y - o.y) / cam.z; lens = null; cv.classList.add('drag'); setHover(-1); wake(); } return; } }
  if (e.pointerType === 'mouse') { if (mode === 'map') { lens = p; wake(); } setHover(hit(p.x, p.y)); } });
const up = e => { const had = pts.delete(e.pointerId); pinch = 0; cv.classList.remove('drag'); if (!had || e.type !== 'pointerup' || moved > 8 || downHit < 0) { if (had && moved <= 8 && e.type === 'pointerup') setHover(-1); return; }
  if (e.pointerType !== 'mouse' && hover !== downHit && downHit !== focus) { setHover(downHit); return; }   // touch: first tap shows, second tap opens
  open(downHit); };
cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
cv.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') { lens = null; setHover(-1); wake(); } });
const fitZ = () => Math.min(W, H * 1.15) / 5200;
function home() { cam = {x: 0, y: 0, z: fitZ()}; }
function zoomAt(x, y, k) { const z = clamp(cam.z * k, fitZ() * .8, 3.2); cam.x += (x - W/2) * (1 / cam.z - 1 / z); cam.y += (y - H/2) * (1 / cam.z - 1 / z); cam.z = z; goal = null; wake(); }
cv.addEventListener('wheel', e => { if (mode !== 'map') return; e.preventDefault(); const p = at(e); lens = p; zoomAt(p.x, p.y, Math.exp(-clamp(e.deltaY, -120, 120) * .0024)); }, {passive: false});
$('zoom').addEventListener('click', e => { const z = e.target.dataset.z; if (z == null) return; if (z === '0') goal = {x: 0, y: 0, z: fitZ()}; else goal = {x: cam.x, y: cam.y, z: clamp((goal ? goal.z : cam.z) * (z === '1' ? 1.8 : 1 / 1.8), fitZ() * .8, 3.2)}; wake(80); });

/* ---------- panel ---------- */
function row(i, note, cls) { const x = T[i], li = el('li'), q = el('button'); q.type = 'button'; q.dataset.i = i; q.append(el('i', 'g' + x[GROUP]), el('b', '', x[TITLE]), el('em', x[RATE] == null ? 'no' : '', x[RATE] == null ? String(x[YEAR]) : x[RATE].toFixed(1))); if (note) q.append(el('small', '', note));
  q.addEventListener('mouseenter', () => { if (near.has(i) && mode !== 'map') setHover(i); }); q.addEventListener('mouseleave', () => setHover(-1)); q.addEventListener('click', () => { view('near', i); }); li.append(q); return li; }
function panelFav() {
  const p = $('panel'), out = [el('h2', '', 'Favourites')], mine = [...STARS].filter(fits), yours = [...HEARTS].filter(fits), list = (h, a, f) => { out.push(el('h3', '', h)); const ul = el('ol', 'nb'); a.forEach(x => ul.append(f(x))); out.push(ul); };
  out.push(el('p', '', yours.length ? 'Gold stars are mine, hearts are yours.' : 'Gold stars are mine. Open any title and press the heart to add yours. They stay in this browser.'));
  if (yours.length) list('Yours', yours, i => row(i, STARS.has(i) ? 'We both like this one' : ''));
  if (taste.length) list(HEARTS.size ? 'You might like' : 'If you like mine, try', taste, t => row(t.i, `Because of ${T[t.from[0]][TITLE]}`));
  if (mine.length) list("Aminur's", mine, i => row(i, ''));
  p.replaceChildren(...out); p.scrollTop = 0;
}
function panel(keep) {
  if (mode === 'fav') { panelFav(); return; }
  const t = T[focus], p = $('panel'), top = el('h2', '', t[TITLE]), out = [top, el('p', '', t[ABOUT] ? t[ABOUT][0].toUpperCase() + t[ABOUT].slice(1) : `${t[YEAR]} ${kindName(t)}`)];
  const s = el('div', 'score'); if (t[RATE] != null) s.append(el('b', '', t[RATE].toFixed(1)), el('span', '', 'out of 10. From ' + D.sources[t[SRC]])); else s.append(el('span', '', `No openly licensed rating, so its bubble shows how widely known it is: more than ${t[FAME]}% of the ${t[KIND] ? 'series' : 'films'} here.`)); out.push(s);
  if (t[GEN].length) out.push(el('p', '', t[GEN].join(', ')));
  const hb = el('button', 'heart'); hb.type = 'button'; const ht = () => { const on = HEARTS.has(focus); hb.textContent = on ? '♥ In your favourites' : '♡ Add to my favourites'; hb.setAttribute('aria-pressed', String(on)); }; ht(); hb.addEventListener('click', () => { heart(focus); ht(); wake(); }); out.push(hb);
  if (STARS.has(focus)) out.push(el('p', 'starline', focus === TOP ? "★ Aminur's all-time favourite" : "★ One of Aminur's favourites")); if (CODES[t[ID]]) out.push(el('p', 'code', `Psst. Camp cheat: ${CODES[t[ID]]}`));
  const l = el('div', 'links'); if (t[WIKI]) { const a = el('a', '', 'Read on Wikipedia'); a.href = 'https://en.wikipedia.org/wiki/' + t[WIKI]; a.target = '_blank'; a.rel = 'noopener noreferrer'; l.append(a); }
  const b = el('button', '', mode === 'near' ? 'Find it on the map' : 'See it close up'); b.type = 'button'; b.addEventListener('click', () => view(mode === 'near' ? 'map' : 'near')); l.append(b); out.push(l);
  out.push(el('h3', '', kind === 'series' ? 'Closest series' : kind === 'film' ? 'Closest films' : 'Closest films and series'));
  const ul = el('ol', 'nb'); for (const n of links) { const x = T[n.i], li = el('li'), q = el('button'); q.type = 'button'; q.dataset.i = n.i; q.append(el('i', 'g' + x[GROUP]), el('b', '', x[TITLE]), el('em', x[RATE] == null ? 'no' : '', x[RATE] == null ? String(x[YEAR]) : x[RATE].toFixed(1)), el('small', '', `${STARS.has(n.i) ? '★ ' : ''}${HEARTS.has(n.i) ? '♥ ' : ''}${kind === 'both' ? (x[KIND] ? 'Series. ' : 'Film. ') : ''}${n.w}`));
    q.addEventListener('mouseenter', () => { if (mode === 'near') setHover(n.i); }); q.addEventListener('mouseleave', () => setHover(-1)); q.addEventListener('focus', () => { if (mode === 'near') setHover(n.i); }); q.addEventListener('blur', () => setHover(-1)); q.addEventListener('click', () => open(n.i)); li.append(q); ul.append(li); }
  if (!lists(focus)) out.push(el('p', '', failed ? "The matches didn't load. Check your connection and try again." : 'Finding the closest matches…')); out.push(ul); const kf = p.contains(document.activeElement); p.replaceChildren(...out); if (!keep) p.scrollTop = 0; if (kf) p.focus({preventScroll: true});
}
function open(i, push = true) {
  if (mode === 'fav') { view('near', i, push); return; }
  focus = i; hover = -1; tip.hidden = true; cv.classList.remove('hit'); layout(); panel();
  if (mode === 'map') fly();
  document.title = `${T[i][TITLE]}: similar films and series`; if (push && location.hash !== '#' + T[i][ID]) history.pushState(null, '', '#' + T[i][ID]);
}
const fly = () => { lens = null; goal = {x: T[focus][X], y: T[focus][Y], z: Math.max(cam.z, W < 600 ? 1.35 : 1.6)}; wake(120); };
function press(sel, attr, v) { document.querySelectorAll(sel).forEach(b => b.setAttribute('aria-pressed', String(b.dataset[attr] === v))); }
function view(v, i, push = true) { const was = mode; mode = v; if (v === 'fav') { document.title = 'Favourites: film and series explorer'; if (push && location.hash !== '#favourites') history.pushState(null, '', '#favourites'); } box.classList.toggle('mapping', v === 'map'); $('zoom').hidden = v !== 'map'; press('[data-v]', 'v', v); setHover(-1); lens = null; if (v === 'map' && was !== 'map') { home(); layout(); fly(); } else layout(); note(); if (i != null || (was === 'fav' && v !== 'fav')) open(i ?? focus, push); else panel(); }
function setKind(k) { kind = k; press('[data-k]', 'k', k); layout(); panel(); wake(); }
document.querySelectorAll('[data-v]').forEach(b => b.addEventListener('click', () => view(b.dataset.v)));
document.querySelectorAll('[data-k]').forEach(b => b.addEventListener('click', () => setKind(b.dataset.k)));
const good = T.map((t, i) => i).filter(i => T[i][RATE] >= 7 && T[i][FAME] > 35 || T[i][KIND] && T[i][FAME] > 60);
$('dice').addEventListener('click', () => { const c = good.filter(i => fits(i) && i !== focus); open(c[Math.floor(Math.random() * c.length)]); });

/* ---------- search ---------- */
const q = $('q'), hits = $('hits'); let found = [], sel = 0;
function search() {
  const s = fold(q.value); if (!s) { hits.hidden = true; q.setAttribute('aria-expanded', 'false'); q.removeAttribute('aria-activedescendant'); return; }
  const r = []; for (let i = 0; i < N; i++) { const k = KEY[i], p = k.indexOf(s); let v = p < 0 ? -1 : k === s ? 400 : p === 0 ? 250 : k[p-1] === ' ' ? 150 : s.length > 2 ? 40 : -1;
    if (v < 0 && s.length > 3 && s.split(' ').every(w => k.includes(w))) v = 60; if (v < 0 && s.length > 4 && near1(s, k)) v = 30; if (v >= 0) r.push([v + T[i][FAME] + (fits(i) ? 40 : 0), i]); }
  found = r.sort((a, b) => b[0] - a[0]).slice(0, 8).map(x => x[1]); sel = 0;
  hits.replaceChildren(...(found.length ? found.map((i, k) => { const li = el('li', '', T[i][TITLE]); li.id = 'h' + k; li.setAttribute('role', 'option'); li.append(el('small', '', `${T[i][YEAR]} ${kindName(T[i])}`)); li.addEventListener('pointerdown', e => e.preventDefault()); li.addEventListener('click', () => choose(k)); return li; }) : [el('li', 'none', `No match among these ${N.toLocaleString('en')} titles. Try another spelling or a better known title.`)]));
  hits.hidden = false; q.setAttribute('aria-expanded', 'true'); mark();
}
function near1(a, b) {                    // forgives one wrong, missing or extra letter
  b = b.slice(0, a.length + 1); let i = 0; while (i < a.length && a[i] === b[i]) i++;
  return a.slice(i + 1) === b.slice(i + 1, a.length) || a.slice(i + 1) === b.slice(i, a.length - 1) || a.slice(i) === b.slice(i + 1);
}
const mark = () => { [...hits.children].forEach((l, k) => l.setAttribute && found.length && l.setAttribute('aria-selected', String(k === sel))); if (found.length) { q.setAttribute('aria-activedescendant', 'h' + sel); hits.children[sel].scrollIntoView({block: 'nearest'}); } };
function choose(k) { const i = found[k]; if (i == null) return; if (!fits(i) && kind !== 'both') setKind('both'); q.value = ''; hits.hidden = true; q.setAttribute('aria-expanded', 'false'); if (matchMedia('(pointer: coarse)').matches) q.blur(); open(i); }
q.addEventListener('input', search); q.addEventListener('focus', search);
q.addEventListener('blur', () => { hits.hidden = true; q.setAttribute('aria-expanded', 'false'); });
q.addEventListener('keydown', e => { if (hits.hidden) return; if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); if (found.length) { sel = (sel + (e.key === 'ArrowDown' ? 1 : found.length - 1)) % found.length; mark(); } } else if (e.key === 'Enter') { e.preventDefault(); choose(sel); } else if (e.key === 'Escape') { hits.hidden = true; q.setAttribute('aria-expanded', 'false'); } });

/* ---------- legend, write-up ---------- */
$('legend').append(...D.groups.map((n, k) => { const li = el('li'), b = el('button'); b.type = 'button'; b.setAttribute('aria-pressed', 'false'); b.append(el('i', 'g' + k), n); b.addEventListener('click', () => { only = only === k ? -1 : k; [...$('legend').children].forEach((l, j) => l.firstChild.setAttribute('aria-pressed', String(j === only))); wake(); }); li.append(b); return li; }));
const note = () => { $('keytext').textContent = (mode === 'fav' ? 'Gold star: my favourite. Heart: yours. ' : mode === 'map' ? 'Drag to move and scroll to zoom. ' : 'Closer means more alike. Click a bubble to make it the centre. ') + 'Filled bubbles are sized by rating. Dashed ones have no openly licensed rating, so they are sized by how widely known the title is.'; };
note();
const nf = T.filter(t => !t[KIND]).length, ns = N - nf, rf = T.filter(t => !t[KIND] && t[RATE] != null).length, rs = T.filter(t => t[KIND] && t[RATE] != null).length, E = D.results, P = x => Math.round(100 * x);
$('cnt').textContent = `${nf.toLocaleString('en')} films and ${ns.toLocaleString('en')} series from Wikidata.`;
$('evaltext').textContent = `I tested it on ${E.tested} films the tuning never saw, using ratings from 610 MovieLens users. If someone liked the first film, were they also likely to like the ${E.k} suggestions?`;
$('evaltable').tBodies[0].append(...E.table.map((r, k) => { const tr = el('tr', k === E.table.length - 1 ? 'win' : ''); tr.append(el('td', '', r.name), el('td', '', r.lift.toFixed(2) + '×'), el('td', '', r.hits.toFixed(1) + '%')); return tr; }));
$('evalnote').textContent = `1.00× is no better than random picks. The site shows at most four titles by one director or from one franchise. That costs a little accuracy and gives a more interesting list. The last column counts suggestions that are among the 50 films most often liked by the same people. Without being told about franchises, it still finds a sequel or spin-off in the first ${E.k} for ${E.franchise.film.found}% of the films that have one.`;
$('limits').append(...[`Ratings are uneven: ${P(rf / nf)}% of films have an open one, but only ${P(rs / ns)}% of series.`, 'The test covers films only, because MovieLens has almost no series. Series matches are less proven.', 'It compares what titles are about, not your taste, and it can miss tone. A parody can land next to what it mocks.', 'Titles with short Wikipedia articles get weaker matches.', 'New releases appear only when I rerun the data step.'].map(s => el('li', '', s)));

/* ---------- start ---------- */
const byHash = () => { const i = T.findIndex(t => '#' + t[ID] === location.hash); return i; };
addEventListener('popstate', () => { if (location.hash === '#favourites') { view('fav', null, false); return; } const i = byHash(); if (i >= 0) open(i, false); else if (!location.hash) open(first, false); });
const first = Math.max(0, T.findIndex(t => t[TITLE] === 'Interstellar'));
open(byHash() >= 0 ? byHash() : first, false); if (location.hash === '#favourites') view('fav', null, false);
/* once the first picture is up, fetch the rest quietly so every tap is instant */
if (!(navigator.connection && navigator.connection.saveData)) { let k = 0; const next = () => { if (k * PART < N) { need([k++ * PART]); setTimeout(next, 260); } }; addEventListener('load', () => setTimeout(next, 2500)); }
window.__fx = {get near() { return near; }, get shown() { return shown; }, get state() { return {mode, kind, focus, hover, title: T[focus][TITLE]}; }};
})();
