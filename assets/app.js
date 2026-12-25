/* © 2026 Aminur (github.com/aminurar57). All rights reserved. See LICENSE. */
/* app.js — renders the page from content.js and runs the camp. You shouldn't need to edit this. */
(() => {
'use strict';
if (!window.SITE) {   // content.js has a typing mistake, so say hello anyway
  document.getElementById('main').innerHTML = '<section class="light"><div class="in"><h1>Aminur</h1><p class="sub">The camp is being tidied up. It should be back shortly.</p><p><a class="btn solid" href="https://www.linkedin.com/in/aminurar57/">LinkedIn</a> <a class="btn" href="explorer/">Film and Series Explorer</a> <a class="btn" href="loud/">Loud Colours</a> <a class="btn" href="drive/">Loud Miles</a></p></div></section>'; document.getElementById('nav').hidden = true;
  console.error('content.js did not load. The line above this one shows where the mistake is: usually a missing comma or quote.'); return;
}
const S = window.SITE;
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
$('headline').replaceChildren(...String(S.headline || '').split('|').flatMap((t, i) => i ? [' ', document.createElement('br'), t.trim()] : [t.trim()])); txt('role', S.role); txt('intro', S.intro); txt('me', S.name);
set('herobtns', `<a class="btn solid" href="#projects">See my projects</a>${btn('LinkedIn', L.linkedin)}${btn('GitHub', L.github)}`);

const STAT = {live:'Live', building:'Building', planned:'Planned', soon:'Coming soon'};
const links = p => { const h = btn('Try it', p.demo, 'btn go') + btn('How it works', p.post) + btn('Code', p.repo); return h ? `<div class="btns">${h}</div>` : ''; };
const tags = p => (p.stack || []).length ? `<ul class="tags">${p.stack.map(t => `<li>${esc(t)}</li>`).join('')}</ul>` : '';
const PV = window.PREVIEW;
const PR = S.projects || [], main = PR.find(p => p.status !== 'soon');
const lines = (n, k) => { const o = []; for (const w of n.split(' ')) { const l = o.length - 1; if (l >= 0 && (o[l] + ' ' + w).length * 7.9 < k * 1.8) o[l] += ' ' + w; else o.push(w); } return o; };
const hasMini = main && main.mini === 'bubbles' && PV;
const stage = p => { const s = STAT[p.status] ? p.status : 'planned'; return `<div class="stage"><b class="${s}">${STAT[s]}</b>${esc(p.stage)}</div>`; };
set('proj', (main ? `<article class="feat${hasMini ? '' : ' solo'}"><div class="ftext">${stage(main)}<h3>${esc(main.name)}</h3><p>${esc(main.what)}</p>
    ${main.learned ? `<p><strong>What I'm learning:</strong> ${esc(main.learned)}</p>` : ''}${tags(main)}${links(main)}</div>
    ${hasMini ? `<div class="mini"><svg viewBox="0 0 ${PV.w} ${PV.h}" role="group" aria-label="A few titles from the explorer">${PV.b.map(([n, id, g, r, x, y, k, f]) => { const w = lines(n, f ? k : k - 5), top = f === 2, q = k * .72; return `<a href="explorer/#${id}" aria-label="${esc(n)}${top ? '' : '.'} ${top ? 'My all-time favourite' : f ? 'One of my favourites' : 'Try next'}"><g class="pb g${g}${top ? ' top' : ''}">${top ? `<circle class="halo" cx="${x}" cy="${y}" r="${k + 5}"/>` : f ? '' : `<circle class="ring" cx="${x}" cy="${y}" r="${k}"/>`}<circle class="fill" cx="${x}" cy="${y}" r="${f ? k : k - 5}"/>${top ? `<text class="big" x="${x}" y="${y + 1}">${esc(n)} </text><text class="all" x="${x}" y="${y + 21}">My all-time </text><text class="all" x="${x}" y="${y + 38}">favourite</text>` : w.map((s, i) => `<text x="${x}" y="${y + (i - (w.length - 1) / 2) * 16 + 5}">${esc(s)} </text>`).join('')}${f ? `<g transform="translate(${top ? x : x + q} ${top ? y - 34 : y - q}) scale(${top ? 1.5 : 1})">${top ? '' : '<circle r="11" fill="#170d2b"/>'}<path class="st" d="M0-7.500 2.200-2.600 7.500-2.100 3.500 1.400 4.700 6.600 0 3.800-4.700 6.600-3.500 1.400-7.500-2.100-2.200-2.600z"/></g>` : ''}</g></a>`; }).join('')}</svg>
      <p class="how"><span><svg class="k" viewBox="-9 -9 18 18" aria-hidden="true"><path class="st" d="M0-7.500 2.200-2.600 7.500-2.100 3.500 1.400 4.700 6.600 0 3.800-4.700 6.600-3.500 1.400-7.500-2.100-2.200-2.600z"/></svg>My favourites</span> <span><svg class="k" viewBox="-9 -9 18 18" aria-hidden="true"><circle class="ring" r="6"/></svg>What the explorer and I would try next</span></p></div>` : ''}</article>` : '') +
  `<div class="more">${PR.filter(p => p !== main).map(p => p.status === 'soon'
    ? `<article class="pcard soon"><div class="stage">${esc(p.stage)}</div><h3>${esc(p.name)}</h3><p>${esc(p.what)}</p></article>`
    : `<article class="pcard">${p.img ? `<a class="pimg" href="${url(p.demo)}" tabindex="-1" aria-hidden="true"><img src="${url(p.img)}" alt="" loading="lazy" width="1000" height="460"></a>` : ''}${stage(p)}<h3>${esc(p.name)}</h3><p>${esc(p.what)}</p>${tags(p)}${links(p)}</article>`).join('')}</div>`);
set('aboutp', (S.about || []).map(p => `<p>${esc(p)}</p>`).join(''));
// results such as 20%, 200+ and 150,000+ are emphasised automatically
const nums = s => esc(s).replace(/\d[\d,]*(?:%|\+)/g, '<b>$&</b>');
set('xp', (S.experience || []).map(x => `<li class="x"><div><h3>${esc(x.role)}</h3><div class="org">${esc(x.org)}</div><div class="when">${esc(x.when)}</div></div>
  ${(x.points || []).length ? `<ul>${x.points.map(p => `<li>${nums(p)}</li>`).join('')}</ul>` : ''}</li>`).join(''));
set('kit', (S.toolkit || []).map(t => `<li>${esc(t)}</li>`).join(''));
set('edu', (S.education || []).map(([q, s, y]) => `<li><b>${esc(s)}</b><time>${esc(y)}</time><span>${esc(q)}</span></li>`).join(''));
if (!(S.education || []).length) $('edubox').hidden = true;

const NT = S.notes || [], out = NT.filter(n => url(n.url)), wip = NT.filter(n => !url(n.url));
if (!NT.length) $('notes').hidden = true;
set('notelist', (out.length ? `<div class="posts">${out.map(n => `<a href="${esc(url(n.url))}"${tgt(url(n.url))}><time>${ym(n.date)}</time><span>${esc(n.title)}</span><em>Read</em></a>`).join('')}</div>` : '') +
  (wip.length ? `<p class="sub">${out.length ? 'In the works:' : "In the works. I'll link each one here when it's published."}</p><ul class="drafts">${wip.map(n => `<li>${esc(n.title)}</li>`).join('')}</ul>` : ''));

const ART = {
  mountains: '<rect width="160" height="100" fill="#f4d9c0"/><circle cx="118" cy="30" r="12" fill="#e8602c"/><path d="M0 100V70L42 26 74 62 98 40 160 86V100z" fill="#7f9ea8"/><path d="M42 26 29 40l8 2 6-4 6 6 6-3z" fill="#fff"/><path d="M0 100V84L50 66 96 90 160 74V100z" fill="#2c4650"/>',
  riding: '<rect width="160" height="100" fill="#c9d9c4"/><path d="M0 84H160V100H0z" fill="#2c4650"/><g fill="none" stroke="#16262c" stroke-width="5"><circle cx="50" cy="70" r="15"/><circle cx="114" cy="70" r="15"/></g><path d="M114 70 101 36H92M50 70 66 56 88 72 104 48" fill="none" stroke="#16262c" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><path d="M70 60h20l3 13H72z" fill="#55686f"/><path d="M72 50q14-12 32-3l-5 9H76z" fill="#e8602c"/><path d="M42 50q14-5 32 0l-3 7H50z" fill="#3a2a20"/><circle cx="106" cy="44" r="5" fill="#f2b33d"/><path d="M34 77h34" stroke="#8a9aa0" stroke-width="4" stroke-linecap="round"/>',
  games: '<rect width="160" height="100" fill="#bfd3e0"/><path d="M50 32h60c16 0 24 14 27 32 2 13-11 18-19 9l-8-9H50l-8 9c-8 9-21 4-19-9 3-18 11-32 27-32z" fill="#16262c"/><path d="M52 41v16M44 49h16" stroke="#e9f0f2" stroke-width="5" stroke-linecap="round"/><circle cx="104" cy="54" r="4.500" fill="#e8602c"/><circle cx="114" cy="45" r="4.500" fill="#f2b33d"/><path d="M75 47h10" stroke="#7f9ea8" stroke-width="4" stroke-linecap="round"/>',
  f1: '<rect width="160" height="100" fill="#3b2a6b"/><path d="M0 74H160V100H0z" fill="#1a1030"/><g fill="#fff"><path d="M0 74h16v6H0zM32 74h16v6H32zM64 74h16v6H64zM96 74h16v6H96zM128 74h16v6h-16z"/></g><g transform="translate(80 73)"><path d="M-54-6h20l8-9h18l6-7h10l4 8 28 5 16 4v4h-110z" fill="#ff4f8b"/><path d="M-56-22h16v5h-9l3 12h-7zM50-3h16v-4H48z" fill="#22e0d6"/><path d="M-6-20q6-7 12 0z" fill="#ffd166"/><circle cx="-34" cy="-4" r="9.500" fill="#0c0716"/><circle cx="36" cy="-4" r="9.500" fill="#0c0716"/><circle cx="-34" cy="-4" r="3.500" fill="#ffd166"/><circle cx="36" cy="-4" r="3.500" fill="#ffd166"/></g><g fill="#ff2a3c"><circle cx="48" cy="22" r="6"/><circle cx="64" cy="22" r="6"/><circle cx="80" cy="22" r="6"/><circle cx="96" cy="22" r="6"/><circle cx="112" cy="22" r="6"/></g>',
  films: '<rect width="160" height="100" fill="#5a2b62"/><circle cx="52" cy="54" r="25" fill="#ffd166"/><circle cx="96" cy="36" r="18" fill="#22e0d6"/><circle cx="110" cy="70" r="21" fill="#ff4f8b"/><circle cx="136" cy="42" r="11" fill="#c5ee6a"/><circle cx="22" cy="26" r="12" fill="#bd9bff"/><path d="M52 66l-10-10a6 6 0 0 1 10-7 6 6 0 0 1 10 7z" fill="#3a1f33"/>',
  reading: '<rect width="160" height="100" fill="#3b2a5e"/><circle cx="122" cy="26" r="13" fill="#ffe9a8"/><path d="M80 44c-14-9-32-9-46-4v42c14-5 32-5 46 4 14-9 32-9 46-4V40c-14-5-32-5-46 4z" fill="#fff4e2"/><path d="M80 44v42" stroke="#c98d6b" stroke-width="3"/><path d="M43 51c9-2 18-1 27 2M43 61c9-2 18-1 27 2M43 71c9-2 18-1 27 2" stroke="#a894c9" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M107 66l13 14" stroke="#ff4f8b" stroke-width="6" stroke-linecap="round"/><circle cx="98" cy="56" r="12.500" fill="#bfeef0" stroke="#ff4f8b" stroke-width="4.500"/><path d="M91 54c1-4 4-6 7-6" stroke="#fff" stroke-width="2.500" fill="none" stroke-linecap="round"/>'};
set('lifelist', (S.life || []).map(x => `<div>${ART[x.icon] ? `<svg viewBox="0 0 160 100" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${ART[x.icon]}</svg>` : ''}<h3>${esc(x.title)}</h3><p>${esc(x.text)}${url(x.link) ? ` <a href="${esc(url(x.link))}">${esc(x.linkText || 'Take a look')}</a>` : ''}</p></div>`).join(''));
set('contactbtns', `${btn('Connect on LinkedIn', L.linkedin, 'btn solid')}${btn('GitHub', L.github)}${L.email ? btn(L.email, 'mailto:' + L.email) : ''}`);
txt('yr', `© ${new Date().getFullYear()} ${S.name || ''}. All rights reserved.`);

/* ---------- the route: stages, skills and today's position on one climb ---------- */
let climb = null;
(() => { const R = S.roadmap || []; if (!R.length) { $('route').hidden = true; return; }
  const D = t => new Date(t + 'T00:00:00').getTime(), day = 864e5;
  const n = new Date(), today = new Date(n.getFullYear(), n.getMonth(), n.getDate()).getTime();
  const fmt = t => { const d = new Date(t); return `${d.getDate()} ${MON[d.getMonth()]}`; };
  const st = R.map(([name, s, e]) => ({name, s: D(s), e: D(e), skills: []}));
  for (const [skill, when] of S.learning || []) { const m = /([A-Za-z]{3})[a-z]*\s+(\d{4})/.exec(when || ''); const mi = m ? MON.indexOf(m[1]) : -1;
    const t = mi < 0 ? null : new Date(+m[2], mi, 15).getTime();
    (t === null ? st[st.length-1] : st.find(x => t < x.e) || st[st.length-1]).skills.push(skill); }
  let pos = 0; st.forEach((x, i) => { x.c = today >= x.e ? 'done' : today >= x.s ? 'now' : ''; if (x.c === 'done') pos = i + 1; if (x.c === 'now') pos = i + (today - x.s) / (x.e - x.s); });
  const a = st[0].s, b = st[st.length-1].e; climb = {st, pos: today < a ? 0 : pos, live: today >= a, when: x => `${fmt(x.s)} to ${fmt(x.e - day)}`};
  txt('routesub', today < a ? `The climb starts on ${fmt(a)}.` : today >= b ? 'Plan complete. Next route coming up.' : `What I'm exploring in my own time, and roughly when.`);
  set('stages', st.map(x => `<li class="${x.c}"${x.c === 'now' ? ' aria-current="step"' : ''}><h3>${esc(x.name)}</h3><div class="when">${fmt(x.s)} to ${fmt(x.e - day)}</div>${x.skills.length ? `<ul>${x.skills.map(k => `<li>${esc(k)}</li>`).join('')}</ul>` : ''}</li>`).join(''));
  const sv = $('trail'), N = st.length;
  const draw = () => { const W = sv.clientWidth, H = sv.clientHeight; if (!W || !H) return;
    const X = u => 10 + (W - 34) * u, Y = u => H - 22 - (H - 92) * Math.pow(u, 1.15) - Math.sin(u * Math.PI * N) * H * .045;
    const line = (u0, u1) => { let o = ''; const k = Math.max(2, Math.ceil((u1 - u0) * 120)); for (let i = 0; i <= k; i++) { const u = u0 + (u1 - u0) * i / k; o += `${i ? 'L' : 'M'}${X(u).toFixed(1)} ${Y(u).toFixed(1)}`; } return o; };
    const p = pos / N, px = X(p), py = Y(p);
    let o = `<path class="t-hill" d="${line(0, 1)}L${X(1)} ${H}L${X(0)} ${H}Z"/><path class="t-path" d="${line(p, 1)}"/>${p > 0 ? `<path class="t-done" d="${line(0, p)}"/>` : ''}`;
    for (let i = 0; i < N; i++) o += `<circle class="t-camp${pos >= i && today >= a ? ' ok' : ''}" cx="${X(i/N)}" cy="${Y(i/N)}" r="7"/>`;
    const fx = X(1), fy = Y(1); o += `<path class="t-pole" d="M${fx} ${fy}V${fy-44}"/><path d="M${fx} ${fy-44}l-28 9 28 9z" fill="#ff4f8b"/>`;
    if (today >= a && today < b) { const left = px > W - 130;
      o += `<circle cx="${px}" cy="${py}" r="15" fill="#ff4f8b" fill-opacity=".25"/><circle cx="${px}" cy="${py}" r="8" fill="#ff4f8b" stroke="#fff" stroke-width="3"/><path class="t-pole" d="M${px} ${py-16}V${py-40}"/><text class="t-here" x="${left ? px + 6 : Math.max(0, px - 6)}" y="${py-50}" text-anchor="${left ? 'end' : 'start'}">You are here</text>`; }
    sv.innerHTML = o; };
  const tro = new ResizeObserver(draw); tro.observe(sv);
})();

/* ---------- navigation: menu, current section, progress, day and night ---------- */
const root = document.documentElement, nav = $('nav'), burger = $('burger');
const openMenu = v => { nav.classList.toggle('open', v); burger.setAttribute('aria-expanded', String(v)); };
burger.addEventListener('click', () => openMenu(burger.getAttribute('aria-expanded') !== 'true'));
$('menu').addEventListener('click', e => { if (e.target.closest('a')) openMenu(false); });
document.addEventListener('click', e => { if (!nav.contains(e.target)) openMenu(false); });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && nav.classList.contains('open')) { openMenu(false); burger.focus(); } });
const items = [...document.querySelectorAll('#menu a')].map(a => [a, $(a.getAttribute('href').slice(1))]);
for (const [a, s] of items) if (s.hidden) a.parentElement.hidden = true;
let tick = false;
const onScroll = () => { tick = false; nav.classList.toggle('solid', scrollY > 12); const max = root.scrollHeight - innerHeight, y = scrollY;
  $('prog').style.transform = `scaleX(${max > 0 ? Math.min(1, y / max) : 0})`;
  let cur = null; for (const it of items) if (!it[1].hidden && it[1].getBoundingClientRect().top < innerHeight * .4) cur = it; if (max > 0 && y >= max - 4) cur = items[items.length-1];
  for (const it of items) it === cur ? it[0].setAttribute('aria-current', 'true') : it[0].removeAttribute('aria-current'); };
addEventListener('scroll', () => { if (!tick) { tick = true; requestAnimationFrame(onScroll); } }, {passive: true});
addEventListener('resize', onScroll); onScroll();
const meta = document.querySelector('meta[name=theme-color]');
const setTheme = (t, save) => { root.dataset.theme = t; $('theme').setAttribute('aria-label', t === 'dark' ? 'Switch to day' : 'Switch to night'); if (save) { try { localStorage.setItem('theme', t); } catch (e) {} } };
setTheme(root.dataset.theme === 'dark' ? 'dark' : 'light');
const flip = () => { const t = root.dataset.theme === 'dark' ? 'light' : 'dark'; try { localStorage.setItem('theme', t); } catch (e) {} timeTo(t === 'dark' ? NIGHT : SUNSET); say(hk, line(t === 'dark' ? 'night' : 'day')); };
$('theme').addEventListener('click', flip);

/* ---------- the playable scene: Aminur, his dog, the camp and the fire ---------- */
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches, coarse = matchMedia('(pointer: coarse)').matches;
const svg = $('scene'), box = $('scenebox'), bub = $('bubble'), act = $('act');
const NS = 'http://www.w3.org/2000/svg';
const DOG = String(S.dog || 'Grumpy');
const QUIPS = (S.quips && S.quips.length ? S.quips : ["Hi! I'm Aminur."]).map(String);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, k) => a + (b - a) * k;
const R2D = 180 / Math.PI, rad = a => a / R2D;
let W = 0, Hh = 0, sc = 1;
let base = .79; const ground = x => Hh * (base + 0.04 * Math.sin(x / W * Math.PI * 2.2 + 0.4) + 0.022 * Math.sin(x / W * Math.PI * 5.4 + 1.9));
const mk = (tag, attrs, html) => { const el = document.createElementNS(NS, tag); for (const k in attrs) el.setAttribute(k, attrs[k]); if (html) el.innerHTML = html; return el; };

const D0 = new Date(), MD = (D0.getMonth() + 1) * 100 + D0.getDate(), WINTER = MD >= 1215 || MD <= 105;

/* limbs are drawn hanging from their joint, so each one only needs an angle */
const leg = (id, a, b) => `<g id="${id}"><path d="M-7.500-3C-8 10-6.500 20-5.500 29H5.500C7.500 19 8.500 8 7.500-3z" fill="${a}"/><g id="${id}k"><path d="M-5.500-3C-6.500 8-4.500 16-4.500 21H4.500C5.500 14 6.500 6 5.500-3z" fill="${a}"/><path d="M-5.500 15H5.500V20C8 22 13 22.500 14 26.500V28H-6z" fill="${b}"/><path d="M-6 27.500H14.500V30.500H-6z" fill="#f6ead9"/><path d="M-5.500 15H5.500V18H-5.500z" fill="#f6ead9" opacity=".85"/></g></g>`;
const arm = (id, a, b) => `<g id="${id}"><path d="M-5.500-3C-6.500 6-5.500 14-4.500 21H4.500C6 14 6.500 5 5.500-3z" fill="${a}"/><g id="${id}k"><path d="M-4.500-2C-5 6-4.500 11-3.800 15H3.800C5 10 5 4 4.500-2z" fill="${a}"/><path d="M-4.200 13.500H4.200V17H-4.200z" fill="${b}"/><path d="M-3.600 16.500C-4.500 22-2.500 25 .5 25S5 21 3.600 16.500z" fill="#c98a66"/></g></g>`;
const HIKER = `<g id="hB">
  ${arm('hA2', '#0b7f86', '#08656b')}${leg('hL2', '#2d2450', '#6d3524')}
  <g id="hT">
    <path d="M-13-98C-26-99-30-90-30-78V-66C-30-60-25-57-13-58z" fill="#ffb22e"/><path d="M-30-80C-30-90-25-99-13-98V-88C-20-88-28-86-30-80z" fill="#ff8c2e"/><path d="M-27-74H-15V-62H-24C-26-62-27-64-27-66z" fill="#e58a14"/><path d="M-32-101C-32-105-28-106-20-106S-9-105-9-101-13-96-20-96-32-97-32-101z" fill="#ff4f8b"/><path d="M-26-106V-96M-14-106V-96" stroke="#b31e5a" stroke-width="2"/>
    <path d="M-12-98C-6-103 7-103 12-97 15-86 14-70 14-56 5-52-6-52-13-56-14-70-15-86-12-98z" fill="#12a7a9"/><path d="M2-101C9-101 12-99 12-97 15-86 14-70 14-56 11-55 8-54 5-53 7-68 7-86 2-101z" fill="#fff4e2"/><path d="M8-100C11-99 12-98 12-97 15-86 14-70 14-56L10-54.500C12-68 12-86 8-100z" fill="#0d8a90"/>
    <path d="M-13-61C-5-57 6-57 14-61V-55C5-51-6-51-13-55z" fill="#0b7f86"/><path d="M-10-99C-6-90-6-76-9-60" stroke="#e58a14" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M-1-78H4" stroke="#ff4f8b" stroke-width="3" stroke-linecap="round"/>
  </g>
  <g id="hH">
    <path d="M-4-106H7V-95C4-92-2-92-4-96z" fill="#a96f4e"/>
    <path d="M-10-118C-10-130-3-134 4-134 12-134 15-127 15-120L18-115C18.500-113.500 17-113 15.500-113L15-107C14-102 9-101 4-101-5-101-10-108-10-118z" fill="#cf9069"/>
    <path d="M-10-117C-8-108-5-108-2-111L1-115C3-109 9-109 15.500-110L15-106C13-99 7-98.500 3-99-6-100-10-108-10-117z" fill="#38241d"/>
    <path id="hM" d="M9-106.500Q12-105 14.500-107" stroke="#f4d5bf" stroke-width="1.700" fill="none" stroke-linecap="round"/>
    <path d="M-4-118C-7-120-9-116-6-113-4-111-2-113-2-115z" fill="#bd7c57"/>
    <g id="hE"><ellipse cx="6.500" cy="-117.500" rx="2.600" ry="3" fill="#fff"/><ellipse cx="13" cy="-117.500" rx="2" ry="3" fill="#fff"/><g id="hP"><circle cx="7" cy="-117.300" r="1.600" fill="#1d1230"/><circle cx="13.300" cy="-117.300" r="1.500" fill="#1d1230"/></g></g>
    <path id="hW" d="M3.500-122.500Q6.500-124.500 9-122.500M11.500-122.500Q13.500-124 15.500-122.500" stroke="#38241d" stroke-width="1.900" fill="none" stroke-linecap="round"/>
    <path d="M-12-121C-13-136-6-143 4-143S18-136 17-122C8-126-3-126-12-121z" fill="#ff4f8b"/><path d="M-13-119C-13-124-12-126-10-126.500 0-131 9-130.500 17-127.500 19-126.500 19-122 18-121 8-125-3-124-12-118z" fill="#d42e6c"/><circle cx="3" cy="-145" r="4.600" fill="#fff4e2"/>
    <g id="hS"><path d="M-9-119L3-120.500" stroke="#140c26" stroke-width="2"/><path d="M2-122H10.500L10-116.500C9-113.500 4-113.500 3-116.500zM11.500-122H18.500L18-116.500C17-114 13-114 12-116.500z" fill="#140c26"/><path d="M3.500-121H7L4.500-117zM13-121H15.500L13.500-117.500z" fill="#ff8ab4" opacity=".85"/></g>
  </g>
  ${leg('hL1', '#3d3166', '#8a4630')}${arm('hA1', '#17bcbb', '#0b7f86')}
</g>`;

const dleg = (id, c, p) => `<g id="${id}"><path d="M-6-4C-7 4-5 10-4 14H4C6 9 7 3 6-4z" fill="${c}"/><g id="${id}k"><path d="M-3.800-2L-3.200 9H3.500L4-2z" fill="${c}"/><path d="M-3.800 6.500H3.600C6.500 7.500 7.500 9.500 7.300 12H-4z" fill="${p}"/></g></g>`;
const DOGSVG = `<g id="dB">
  <g id="dT"><path d="M2 3C-10 2-22-6-24-19-25-29-18-37-9-37-14-32-13-26-7-21-2-17 4-10 5-3z" fill="#3b2437"/><path d="M-24-19C-25-29-18-37-9-37-14-32-13-27-9-23-14-24-20-23-24-19z" fill="#fbeedd"/><path d="M-20-12C-14-10-8-5-4 0" stroke="#563650" stroke-width="2" fill="none" stroke-linecap="round"/></g>
  ${dleg('dL3', '#2a1829', '#a8683a')}${dleg('dL4', '#2a1829', '#a8683a')}
  <path d="M-31-36C-29-47-12-48 2-46 14-46 24-50 31-42 35-33 29-21 18-19 6-15-10-17-20-19-31-20-34-27-31-36z" fill="#3b2437"/><path d="M-26-42C-16-47-4-46 6-45 0-42-14-41-26-42z" fill="#563650"/><path d="M-18-19C-6-23 8-22 18-19 6-14-8-15-18-19z" fill="#c98148"/>
  ${dleg('dL1', '#3b2437', '#d9925a')}${dleg('dL2', '#3b2437', '#d9925a')}
  <path d="M20-47C30-50 38-44 37-35 36-27 32-23 27-20 26-23 24-23 22-20 20-28 18-38 20-47z" fill="#fbeedd"/>
  <g id="dH">
    <path d="M19-50C20-63 29-70 40-68 46-67 50-63 51-58L60-54C63-52 62-47 58-46L48-44C42-40 30-38 24-42 20-44 19-47 19-50z" fill="#3b2437"/><path d="M42-59C46-60 50-59 52-57.500L60-54C63-52 62-47 58-46L48-44C43-42 38-43 37-47 36-52 38-57 42-59z" fill="#d9925a"/><path d="M39-68C42-63 45-60 50-59L46-57C40-58 37-62 36-68z" fill="#fbeedd"/>
    <path id="dG" d="M46-45C46-38 48-35 51-35S55-38 54-46z" fill="#ff6f91"/>
    <path d="M44-46.500C49-44 55-45 59-47.500" stroke="#2a1829" stroke-width="1.600" fill="none" stroke-linecap="round"/><path d="M57-55.500C60-56.500 63.500-55 63-52 62.500-50 59-50 57.500-51.500 56-53 56-55 57-55.500z" fill="#160d1f"/>
    <g id="dE"><ellipse cx="41" cy="-58" rx="3" ry="3.300" fill="#fff"/><g id="dP"><circle cx="41.500" cy="-57.800" r="2.200" fill="#1d1230"/><circle cx="42.300" cy="-58.700" r=".7" fill="#fff"/></g></g><path d="M37.500-63.500Q40.500-65 43-63.500" stroke="#d9925a" stroke-width="2.600" fill="none" stroke-linecap="round"/>
    <g id="dS"><path d="M24-60L37-60" stroke="#140c26" stroke-width="2"/><path d="M36-62.500H47L46-56C45-53 39-53 37.500-56zM48.500-62H53L52-57C51-55.500 49.500-56 49-57z" fill="#140c26"/><path d="M38-61.500H42L39.500-57z" fill="#ff8ab4" opacity=".85"/></g>
    <g id="dK"><path d="M36-51L68-55" stroke="#8a4b2f" stroke-width="5" stroke-linecap="round"/><path d="M60-54L64-60" stroke="#8a4b2f" stroke-width="3" stroke-linecap="round"/></g>
    <g id="dR"><path d="M2-3C-7-3-12 6-10 17-9 22-4 22-1 18 4 12 8 5 7 0z" fill="#25131f"/></g>
  </g>
  <g id="dX" opacity="0"><path d="M27-65C28-76 36-82 46-84 44-78 45-72 45-67z" fill="#ff3b52" transform="rotate(-8 36 -68)"/><path d="M25-64Q35-71 47-67" stroke="#fff" stroke-width="5" stroke-linecap="round" fill="none"/><circle cx="46" cy="-82" r="4" fill="#fff"/></g>
  <path d="M18-46C24-41 32-40 39-42L36-36C30-34 24-35 19-39z" fill="#12b8b5"/><path d="M27-38L36-37 33-25z" fill="#12b8b5"/><circle cx="31" cy="-34" r="1.500" fill="#fff"/>
</g>`;

/* a small touring bike, drawn facing right, standing on the ground */
const wheel = id => `<g id="${id}"><circle r="14" fill="none" stroke="#120b20" stroke-width="5.500"/><circle r="10.500" fill="none" stroke="#c9bfe0" stroke-width="1.400"/><path d="M0-10V10M-10 0H10M-7-7L7 7M7-7L-7 7" stroke="#c9bfe0" stroke-width="1.100"/><circle r="3" fill="#c9bfe0"/></g>`;
const BIKESVG = `<g class="nightonly beam" pointer-events="none"><path d="M40-37L190-62V8L40-31z" fill="url(#hl)"/></g>${wheel('w1')}${wheel('w2')}
  <path d="M-29-14L-4-13 10-16M29-14L19-44" stroke="#c9bfe0" stroke-width="4" stroke-linecap="round" fill="none"/><path d="M-12-12L-38-9" stroke="#d99a66" stroke-width="5" stroke-linecap="round"/>
  <path d="M-11-26H10L13-10H-9z" fill="#4a3d6e"/><path d="M-9-22H11M-8-18H12M-8-14H12" stroke="#c9bfe0" stroke-width="1.300"/><path d="M-43-24C-42-36-20-36-16-25L-19-24C-23-30-36-30-40-23z" fill="#d42e6c"/><path d="M15-22C17-33 40-33 43-21L40-20C36-27 22-28 18-21z" fill="#d42e6c"/>
  <path d="M-8-38C-4-46 16-47 21-37 20-30 2-28-7-30z" fill="#ff4f8b"/><path d="M-4-39C2-44 12-44 17-39 10-38 2-37-4-39z" fill="#ff9dbf"/><path d="M-36-36C-28-41-14-41-6-36L-8-30C-18-31-28-31-35-32z" fill="#38241d"/>
  <path d="M19-44L12-53H5" stroke="#c9bfe0" stroke-width="3" stroke-linecap="round" fill="none"/><circle cx="25" cy="-39" r="6" fill="#c9bfe0"/><circle cx="27" cy="-39" r="4" fill="#ffe9a8"/>`;

/* warm light from the sun side: a thin lit edge on everything that stands in the scene */
const defs = mk('defs', {}, `<filter id="rim" x="-15%" y="-15%" width="130%" height="130%"><feOffset in="SourceAlpha" dx="-2.200" dy="1.600" result="o"/><feComposite in="SourceAlpha" in2="o" operator="out" result="e"/><feFlood class="s-rim"/><feComposite in2="e" operator="in" result="r"/><feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="r"/></feMerge></filter>
  <filter id="nb" x="-30%" y="-80%" width="160%" height="260%"><feGaussianBlur stdDeviation="3.200"/></filter><radialGradient id="fg"><stop offset="0" stop-color="#ffb84d" stop-opacity=".75"/><stop offset=".45" stop-color="#ff5d5d" stop-opacity=".28"/><stop offset="1" stop-color="#ff4f8b" stop-opacity="0"/></radialGradient>
  <linearGradient id="tg" x1="0" x2="1"><stop offset="0" stop-color="#ff7a45"/><stop offset="1" stop-color="#ff4f6d"/></linearGradient><linearGradient id="deep" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#05030f" stop-opacity="0"/><stop offset="1" stop-color="#05030f" stop-opacity=".42"/></linearGradient><linearGradient id="hl"><stop offset="0" stop-color="#ffe9a8" stop-opacity=".6"/><stop offset="1" stop-color="#ffe9a8" stop-opacity="0"/></linearGradient><radialGradient id="tl" cy=".9"><stop offset="0" stop-color="#fff0b0"/><stop offset=".6" stop-color="#ffb23e"/><stop offset="1" stop-color="#a83a4a"/></radialGradient>`);
const gBg = mk('g', {}), gCamp = mk('g', {}), gActors = mk('g', {}), gFx = mk('g', {'pointer-events': 'none'}), gNear = mk('g', {'pointer-events': 'none'});
svg.append(defs, gBg, gCamp, gActors, gFx, gNear);
const markEl = mk('ellipse', {rx: 0, ry: 0, fill: 'none', stroke: '#ff8ab4', 'stroke-width': 3, opacity: 0, 'pointer-events': 'none'});
const stickEl = mk('g', {opacity: 0, 'pointer-events': 'none'}, '<path d="M-16 0H16M5 0L10-7" stroke="#a65c38" stroke-width="5" stroke-linecap="round" fill="none"/>');
const lit = (cls, html) => { const o = mk('g', {class: cls}); o.innerHTML = `<ellipse class="sh" rx="30" ry="5"/><g filter="url(#rim)"><g class="b">${html}</g></g>`; return o; };
const dogEl = lit('actor', DOGSVG), hkEl = lit('actor', HIKER); dogEl.id = 'dg'; hkEl.id = 'hk';
const ringEl = mk('ellipse', {fill: 'none', stroke: '#22e0d6', 'stroke-width': 3.500, opacity: 0, 'pointer-events': 'none'}); const bikeEl = lit('hot', BIKESVG); bikeEl.id = 'bike'; const marshEl = mk('g', {opacity: 0, 'pointer-events': 'none'}, '<path stroke="#a65c38" stroke-width="3.500" stroke-linecap="round"/><rect x="-6" y="-5" width="12" height="10" rx="3.500"/>');
gActors.append(markEl, ringEl, stickEl, bikeEl, dogEl, hkEl, marshEl);
const q = id => svg.querySelector('#' + id), E = {};
for (const id of 'hB hA1 hA1k hA2 hA2k hL1 hL1k hL2 hL2k hT hH hM hE hP hW hS dB dT dL1 dL1k dL2 dL2k dL3 dL3k dL4 dL4k dH dG dE dP dS dK dR dX w1 w2'.split(' ')) E[id] = q(id);
const tr = (el, s) => el.setAttribute('transform', s), f1 = v => v.toFixed(1);
const joint = (id, x, y, a, len, b) => { tr(E[id], `translate(${x} ${y}) rotate(${f1(a)})`); tr(E[id + 'k'], `translate(0 ${len}) rotate(${f1(b)})`); };

/* ---------- the valley and its light ----------
   valley.js paints the mountains, lake and sky behind everything. Here: what time it is, where the sun
   stands, and the colours the camp borrows from it. Without WebGL the camp gets flat hills instead. */
const hero = $('top'), sun = $('sun'), camps = $('camps'), SUNSET = 17.5, NIGHT = 26.6;
const air = {t: root.dataset.theme === 'dark' ? NIGHT : SUNSET, from: 0, to: null, k: 0, dur: 1, mist: 1, due: 0, drag: null, l: null, shown: false};
const hour = t => ((t % 24) + 24) % 24, dark = t => { const h = hour(t); return h < 5.4 || h > 19.3; }, css = c => `rgb(${c.map(v => Math.round(v * 255))})`;
let V = null, view = {top: 0, w: 1, h: 1, shore: 1}, ratio = 1; try { V = window.VALLEY && window.VALLEY.make($('sky'), innerWidth < 700 || (navigator.hardwareConcurrency || 8) < 5); } catch (e) { console.warn(e); V = null; }
if (!V) hero.classList.add('flat');
if (V) { V.onready = () => { TIP[0] = V.tip[0]; TIP[1] = V.tip[1] - .002; fit(); hide(); air.due = 0; hero.classList.add('lit'); }; V.onlost = () => { V = null; hero.classList.remove('lit'); hero.classList.add('flat'); if (W) drawBg(); }; }
/* the sun rises behind the right shoulder, passes over the summit and sets on the left of it. At night the moon takes the same road. */
function orbAt(t) { const h = hour(t), day = h >= 5.2 && h < 19.4, k = day ? (h - 5.2) / 14.2 : ((h < 5.2 ? h + 24 : h) - 19.4) / 9.8, g = view.arc, up = Math.pow(Math.sin(Math.PI * clamp(k, 0, 1)), .62); return {x: g.r + (g.l - g.r) * k, y: g.low - (g.low - g.top) * up, day, k}; }
function paintAir() {
  const l = air.l = window.VALLEY.light(air.t), c = l.c, st = root.style, d = dark(air.t) ? 'dark' : 'light'; if (root.dataset.theme !== d) setTheme(d);
  ['--air', '--s1', '--s2', '--s3', '--s4'].forEach((n, i) => st.setProperty(n, css(c[i]))); ['--ground', '--edge', '--rim', '--tree', '--treel'].forEach((n, i) => st.setProperty(n, css(c[11 + i]))); st.setProperty('--orb', css(c[5])); st.setProperty('--lamp', (.25 + l.lamp * .75).toFixed(2));
  if (meta && air.to === null && !air.drag) meta.content = '#' + c[0].map(v => Math.round(v * 255).toString(16).padStart(2, '0')).join('');
  const o = air.o = orbAt(air.t), r = view.r, h = hour(air.t), hh = Math.floor(h), up = o.y < view.shore - r * .5; sun.style.transform = `translate(${f1(o.x)}px,${f1(o.y)}px)`; sun.style.pointerEvents = up || air.drag ? 'auto' : 'none'; sun.classList.toggle('moon', !o.day);
  sun.setAttribute('aria-valuenow', h.toFixed(1)); sun.setAttribute('aria-valuetext', `${h < 4.5 || h > 20.5 ? 'Night' : h < 7 ? 'Sunrise' : h < 12 ? 'Morning' : h < 16.3 ? 'Afternoon' : h < 18.6 ? 'Sunset' : 'Dusk'}, ${hh % 12 || 12}:${String(Math.floor((h - hh) * 60)).padStart(2, '0')} ${hh < 12 ? 'am' : 'pm'}`);
}
function timeTo(t) { while (t <= air.t + .01) t += 24; if (reduce) { air.t = hour(t); air.due = 0; paintAir(); return; } air.from = air.t; air.to = t; air.k = 0; air.dur = still ? .9 : 1.5 + (t - air.t) * .13; }
function fit() {
  if (!W || !Hh) return; const HW = hero.clientWidth, HH = hero.clientHeight, top = box.offsetTop, phone = HW < 700 || HH > HW * 1.1, bare = root.classList.contains('play'), grid = hero.querySelector('.herogrid'), words = bare ? 0 : grid.offsetTop + grid.offsetHeight;
  let g = 1e9; for (let i = 0; i <= 20; i++) g = Math.min(g, ground(W * i / 20)); const shore = top + g - clamp(66 * sc, 44, 124), tip = bare ? Math.max(84, HH * .13) : phone ? words + 30 : 64 + (shore - 64) * .075;
  const f = (shore - tip) / (TIP[1] + .0652), sx = HW * (phone ? .72 : .765); let cx = sx - TIP[0] * f; cx = Math.min(cx, f * 1.16);
  const r = phone ? 23 : clamp(HH * .05, 34, 66); view = {top, w: HW, h: HH, shore, f, cx, px: cx + TIP[0] * f, squash: phone ? 4.2 : 3.6, tx: phone ? HW * 1.7 : HW * .60, ty: words + 70, r, shade: bare ? 0 : 1, arc: {r: HW * (phone ? 1 : .975), l: phone ? HW * .26 : HW * .545, top: bare ? Math.max(r + 24, tip * .8) : phone ? words + r + 62 : Math.max(64 + r * .7, tip - r), low: shore + r * .4}};
  sun.style.setProperty('--r', f1(r) + 'px'); paintAir(); if (V) { V.size(view, ratio); brush(performance.now()); } drawClimb(); }
/* resizing wipes the picture, so it is always repainted in the same breath */
const brush = now => V.draw({l: air.l, ox: air.o.x, oy: air.o.y, or: view.r, moon: air.o.day ? 0 : 1, par: still ? 0 : par * 30, t: still ? 40 : now / 1000 % 4000 + 40, mist: air.mist * air.mist, shade: view.shade});
let TIP = [.2235, .418];   // the summit, on the land's own picture
/* the four stages of the route are four camps on the mountain */
let STOPS = [[.018, .085], [.100, .168], [.163, .262], [.196, .345]], WAY = [[-.030, -.046], [-.050, -.020], [-.022, .006], [-.034, .042], [.018, .085], [.062, .092], [.058, .128], [.100, .168], [.140, .172], [.134, .21], [.163, .262], [.188, .272], [.180, .31], [.196, .345], [.214, .362], [.212, .392], TIP], AT = [0, 4, 7, 10, 13, 16];
const spot = (x, y) => [view.cx + x * view.f, view.shore - view.f * .0652 - y * view.f - view.top];
function drawClimb() {
  if (!climb || climb.st.length !== 4) { camps.hidden = true; return; } const {st, pos, live} = climb, P2 = WAY.map(p => spot(...p)), path = (a, b) => { let d = '', n = P2.length - 1, m = 60; for (let i = Math.round(a * m); i <= Math.round(b * m); i++) { const u = i / m * n, k = Math.min(n - 1, Math.floor(u)), t = u - k, p = [k - 1, k, k + 1, k + 2].map(j => P2[clamp(j, 0, n)]), q = [0, 1].map(e => .5 * (2 * p[1][e] + (p[2][e] - p[0][e]) * t + (2 * p[0][e] - 5 * p[1][e] + 4 * p[2][e] - p[3][e]) * t * t + (3 * p[1][e] - p[0][e] - 3 * p[2][e] + p[3][e]) * t * t * t)); d += `${d ? 'L' : 'M'}${f1(q[0])} ${f1(q[1])}`; } return d; };
  const i0 = Math.min(3, Math.floor(pos)), here = live ? lerp(AT[i0], AT[i0 + 1], pos >= 4 ? 1 : pos - i0) / 16 : 0; $('way').innerHTML = `<path class="w0" d="${path(here, 1)}"/>${here > 0 ? `<path class="w1" d="${path(0, here)}"/>` : ''}`;
  const last = spot(...TIP); if (!camps.children.length) { camps.innerHTML = st.map((x, i) => `<a href="#route" class="stop ${live && i <= pos && pos < i + 1 ? 'here' : live && pos >= i + 1 ? 'done' : ''}"><svg viewBox="-14 -20 28 24" aria-hidden="true"><path class="st1" d="M-11 0 0-16 11 0z"/><path class="st2" d="M0-16 11 0H4z"/><path class="st3" d="M-3 0 0-8 3 0z"/></svg><span><b>Camp ${i + 1}: ${esc(x.name)}</b><i>${climb.when(x)}</i></span></a>`).join('') + '<svg class="summit" viewBox="-4 -34 34 38" aria-hidden="true"><path d="M0 2V-31" /><path class="fl" d="M0-31Q7-35 13-31T26-31V-17Q19-13 13-17T0-17z"/></svg>'; }
  [...camps.children].forEach((el, i) => { const [x, y] = i < 4 ? spot(...STOPS[i]) : last; el.style.left = f1(x) + 'px'; el.style.top = f1(y) + 'px'; });
}
/* the yeti hides behind the real skyline */
function hide() { const c = q('peek'); if (!c || !V || !V.line) return; const yx = W * (W < 600 ? .16 : .575); let d = `${f1(yx - 90)},-900`; for (let x = -90; x <= 90; x += 4) d += ` ${f1(yx + x)},${f1(V.top(yx + x) - view.top)}`; c.setAttribute('points', d + ` ${f1(yx + 90)},-900`); yeti.x = yx; yeti.y = V.top(yx) - view.top; }

/* drag the sun to change the time of day. A click still swaps day and night. */
sun.addEventListener('pointerdown', e => { if (e.button) return; e.preventDefault(); const o = orbAt(air.t); air.drag = {id: e.pointerId, x: e.clientX, off: e.clientX - o.x, day: o.day, moved: false}; try { sun.setPointerCapture(e.pointerId); } catch (x) {} });
sun.addEventListener('pointermove', e => { const d = air.drag; if (!d || e.pointerId !== d.id) return; if (!d.moved && Math.abs(e.clientX - d.x) < 5) return; if (!d.moved) { d.moved = true; air.to = null; root.classList.add('pulling'); } const g = view.arc, k = clamp((e.clientX - d.off - g.r) / (g.l - g.r), -.05, 1.06); air.t = d.day ? 5.2 + 14.2 * k : 19.4 + 9.8 * k; air.t = hour(air.t); air.due = 0; paintAir(); wake(); });
const letGo = e => { const d = air.drag; if (!d || e.pointerId !== d.id) return; air.drag = null; root.classList.remove('pulling'); if (!d.moved) { if (e.type === 'pointerup') tapSun(); return; } dragEnd = performance.now(); try { localStorage.setItem('theme', dark(air.t) ? 'dark' : 'light'); } catch (x) {} const o = orbAt(air.t); if (o.y > view.shore - view.r * 1.2 || o.day !== d.day) timeTo(d.day ? (hour(air.t) < 7 ? 8.6 : NIGHT) : (hour(air.t) > 18 && hour(air.t) < 21 ? NIGHT : 8.6)); if (!air.told) { air.told = true; say(hk, line('sky')); } };
sun.addEventListener('pointerup', letGo); sun.addEventListener('pointercancel', letGo); sun.addEventListener('click', e => { e.stopPropagation(); if (e.detail === 0) tapSun(); });
function tapSun() { flip(); if (++orbN === 3) gem('sun'); shades(); }
const shades = () => sun.classList.toggle('cool', gems.includes('sun'));
sun.addEventListener('keydown', e => { const s = {ArrowRight: .5, ArrowUp: .5, ArrowLeft: -.5, ArrowDown: -.5}[e.key]; if (!s) return; e.preventDefault(); e.stopPropagation(); air.to = null; air.t = hour(air.t + s); air.due = 0; paintAir(); try { localStorage.setItem('theme', dark(air.t) ? 'dark' : 'light'); } catch (x) {} });
let slowT = 0, fast = 0, ease = 0, still = reduce || !!(V && V.soft);   // still: the valley is a painting, repainted only when the light changes
function skyStep(raw, now) {
  if (air.to !== null) { air.k = Math.min(1, air.k + raw / air.dur); const e = air.k < .5 ? 2 * air.k * air.k : 1 - Math.pow(-2 * air.k + 2, 2) / 2; air.t = lerp(air.from, air.to, e); if (air.k >= 1) { air.t = hour(air.to); air.to = null; } air.due = 0; paintAir(); }
  if (!V || !V.ready) return; if (air.mist > 0) { air.mist = still ? 0 : Math.max(0, air.mist - raw / 2.6); air.due = 0; }
  const calm = air.to === null && !air.drag && air.mist <= 0; if ((air.due -= raw) > 0) return; air.due = still && calm ? 1e9 : calm ? (ease > 1 ? .066 : .031) : 0;
  brush(now);
  camps.style.transform = `translateX(${(still ? 0 : par * -10.5).toFixed(2)}px)`;
  // if this device struggles: fewer pixels, then fewer frames for the water, then a still painting at full sharpness
  if (!still && now > 5000) { slowT = slowT * .96 + raw * .04; if (slowT > .027 && now - fast > 3000) { fast = now; ease++; if (ease === 1) ratio *= .75; if (ease === 3) { still = true; ratio /= .75; } if (ease !== 2) { V.size(view, ratio); brush(now); } } }
}

/* ---------- scenery near the camp ---------- */
let gWish, gBirds, gFar, gMid, par = 0, camp = {};
let rs = 7; const rn = () => (rs = rs * 16807 % 2147483647) / 2147483647 - .5;
/* one pine: boughs that droop, and a side that catches the light */
function pine(h, w) {
  const T = 7, R = [], Lf = []; let L = `M0 ${-h}`, lit = `M0 ${-h}`;
  for (const s of [1, -1]) { const o = s > 0 ? R : Lf; for (let i = 0; i < T; i++) { const u = (i + 1) / T, y = -h + h * .93 * Math.pow(u, .96), st = h / T, x = s * w * (.12 + .88 * Math.pow(u, .92)) * (1 + rn() * .22); o.push([x, y + rn() * st * .2, st]); } }
  let p = [0, -h]; for (const [x, y, st] of R) { const a = `Q${f1(p[0] * .6 + x * .25)} ${f1(y - st * .28)} ${f1(x)} ${f1(y)}Q${f1(x * .62)} ${f1(y - st * .02)} ${f1(x * .44)} ${f1(y - st * .16)}`; L += a; lit += a; p = [x * .44, y - st * .16]; }
  let back = ''; for (let i = T - 1; i >= 0; i--) { const [x, y, st] = R[i]; back += `L${f1(x * .20)} ${f1(y - st * .1)}L${f1(x * .06)} ${f1(y - st * .5)}`; } lit += back + 'z'; L += `L${f1(w * .3)} ${f1(-h * .045)}L${f1(-w * .3)} ${f1(-h * .045)}`;
  for (let i = T - 1; i >= 0; i--) { const [x, y, st] = Lf[i], q0 = i ? Lf[i - 1] : [0, -h, st]; L += `L${f1(x * .44)} ${f1(y - st * .16)}Q${f1(x * .62)} ${f1(y - st * .02)} ${f1(x)} ${f1(y)}Q${f1(q0[0] * .28 + x * .25)} ${f1(y - st * .28)} ${f1(q0[0] * .44)} ${f1(q0[1] - (i ? q0[2] * .16 : 0))}`; }
  return `<path class="c-trunk" d="M-3.500 1 -2.500 ${f1(-h * .1)}H2.500L3.500 1z"/><path class="c-tree" d="${L}z"/><path class="c-treel" d="${lit}"/>`; }
function drawBg() {
  rs = 7; const PX = x => -24 + x * (W + 48), phone = W < 600;
  const rough = (a, amp) => { let p = a.map(([x, y]) => [PX(x), y * Hh]); for (let k = 0; k < 4; k++) { const n = [p[0]]; for (let i = 1; i < p.length; i++) { const [ax, ay] = p[i-1], [cx, cy] = p[i]; n.push([(ax + cx) / 2 + rn() * (cx - ax) * .3, (ay + cy) / 2 + rn() * amp * Hh / Math.pow(1.75, k)], [cx, cy]); } p = n; } return p.map(v => f1(v[0]) + ',' + f1(v[1])).join(' '); };
  let o = '';
  if (!V) { const at = (x, y) => { const p = spot(x, y); return [clamp((p[0] + 24) / (W + 48), 0, 1), p[1] / Hh]; }, far = [[0, .34], [.06, .22], [.14, .3], [.22, .2], [.33, .33], at(-.13, .04), at(-.05, .11), at(.02, .2), at(.09, .29), at(.15, .34), at(TIP[0], TIP[1]), at(.28, .33), at(.33, .24), at(.40, .26), [1, .02]].filter((p, i, a) => !i || p[0] > a[i - 1][0]), lake = view.shore - view.top, mid = [[0,.66],[.1,.52],[.18,.6],[.26,.69],[.36,.52],[.44,.56],[.52,.5],[.6,.61],[.68,.57],[.76,.66],[.86,.55],[.94,.65],[1,.63]];
    o += '<defs>' + [['gf','f1','f2'],['gm','m1','m2']].map(([id, a, b]) => `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop class="s-${a}" offset="0"/><stop class="s-${b}" offset=".85"/></linearGradient>`).join('') + `</defs><g id="far"><polygon fill="url(#gf)" points="-24,${Hh} ${rough(far, .055)} ${W+24},${Hh}"/></g><g id="mid"><polygon fill="url(#gm)" points="-24,${Hh} ${rough(mid.map(([x, y]) => [x, lake / Hh - (.72 - y) * .7]), .03)} ${W+24},${Hh}"/></g><rect class="c-lake" x="-6" y="${f1(lake)}" width="${W + 12}" height="${f1(Hh - lake)}"/>`; }
  o += '<g id="wish" class="wish nightonly" opacity="0"><path d="M0 0L-74-24" stroke="#fff4e2" stroke-width="3" stroke-linecap="round"/><circle r="4.500" fill="#fff"/><circle r="11" fill="#ffe9a8" opacity=".35"/><circle cx="-20" cy="-6" r="44" fill="transparent"/></g><g id="birds" class="dayonly" fill="none" stroke="#2b1b50" stroke-width="2.200" stroke-linecap="round" pointer-events="none">' + '<path/>'.repeat(5) + '</g>';
  o += `<clipPath id="ridge"><polygon id="peek" points="-9,-900 ${W + 9},-900 ${W + 9},${f1(Hh * .42)} -9,${f1(Hh * .42)}"/></clipPath><g clip-path="url(#ridge)"><g id="yeti" class="hot" opacity="0"><path d="M-17 40V8C-17-10-9-18 0-18S17-10 17 8V40z" fill="#e9f3ff"/><path d="M-9-2C-9-9 9-9 9-2 9 6-9 6-9-2z" fill="#9fc0e8"/><circle cx="-4" cy="-3" r="1.800" fill="#1d1230"/><circle cx="4" cy="-3" r="1.800" fill="#1d1230"/><path d="M-3 2Q0 4 3 2" stroke="#1d1230" stroke-width="1.300" fill="none"/><path id="yarm" d="M15 10Q28 4 27-10" stroke="#e9f3ff" stroke-width="8" stroke-linecap="round" fill="none"/></g></g>`;
  // trees: a tall group frames the left, a smaller one the right. Behind the grass, so their feet are hidden
  const wood = phone ? [[-.02, 132, 34], [.10, 92, 26], [.965, 104, 28]] : [[-.012, 212, 52], [.068, 150, 40], [.030, 176, 44], [.104, 104, 30], [.486, 112, 32], [.520, 82, 25], [.978, 188, 48], [.940, 116, 32], [1.012, 150, 40]], owlF = phone ? .965 : .486; let treeX = 0;
  for (const [f, h, w] of wood) { const x = f * W, y = ground(x) + 5, m = x < W * .58 ? 1 : -1; if (f === .486) treeX = x;
    o += `<g transform="translate(${f1(x)} ${f1(y)}) scale(${f1(sc * 10 * m) / 10} ${f1(sc * 10) / 10})" ${f === owlF ? 'id="owltree" class="hot"' : 'pointer-events="none"'}>${f === owlF ? `<g transform="translate(0 ${-h + 78})"><g id="owl" opacity="0"><path d="M-9-72C-9-88 9-88 9-72 9-60-9-60-9-72z" fill="#c98a4b"/><path d="M-9-82L-6-88-2-84M9-82L6-88 2-84" fill="#c98a4b"/><circle cx="-4" cy="-76" r="4" fill="#fff4e2"/><circle cx="4" cy="-76" r="4" fill="#fff4e2"/><circle cx="-4" cy="-76" r="2" fill="#1d1230"/><circle cx="4" cy="-76" r="2" fill="#1d1230"/><path d="M-1.500-73H1.500L0-70z" fill="#ffb22e"/></g></g>` : ''}${pine(h, w)}</g>`; }
  // the meadow: soft edge, then grass, thicker in patches and worn away around the camp
  let gp = `M-6 ${Hh + 2} L-6 ${f1(ground(0))}`, g1 = '', g2 = ''; for (let x = 0; x <= W + 6; x += 6) gp += ` L${x} ${f1(ground(x))}`; gp += ` L${W+6} ${Hh + 2}Z`;
  const tx = W * (phone ? .54 : .635), bald = x => clamp(Math.abs(x - tx - 60 * sc) / (190 * sc) - .35, .12, 1);
  for (let x = -4; x < W + 8; x += 3.1) { const n = .5 + .5 * Math.sin(x * .021 + 1.3) * Math.sin(x * .0073 + .6), h = (4 + 11 * n * n + 5 * (rn() + .5)) * sc * bald(x), a = rn() * 9 * sc, y = ground(x) + 2, b = `M${f1(x)} ${f1(y + 1)}Q${f1(x + a * .2)} ${f1(y - h * .6)} ${f1(x + a)} ${f1(y - h)}`; if (rn() > -.12) g1 += b; else g2 += b; }
  o += `<path class="c-grass" d="${g1}" pointer-events="none"/><path class="c-ground" d="${gp}"/><path class="c-tip" d="${g2}" pointer-events="none"/><path class="c-deep" d="${gp}" fill="url(#deep)" pointer-events="none"/>`;
  let st = ''; for (let i = 0; i < (phone ? 9 : 22); i++) { const x = (i * .618 % 1) * W, y = ground(x) + (12 + (i * 37 % 40)) * sc, r = (2 + (i * 7 % 5)) * sc; st += `<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="${f1(r * 1.7)}" ry="${f1(r * .7)}"/>`; } o += `<g class="c-stone" pointer-events="none">${st}</g>`;
  gBg.innerHTML = o; gFar = q('far'); gMid = q('mid');
  // two dark tufts close to us, one in each corner
  let tuft = ''; if (W > 900) for (const [cx0, n0, s0] of [[W * .012, 26, 1], [W * .992, 24, -1]]) for (let i = 0; i < n0; i++) { const u = i / n0 - .5, h = (74 - Math.abs(u) * 70 + rn() * 34) * sc, x = cx0 + u * 170 * sc, l = (u * 60 + s0 * 14 + rn() * 26) * sc; tuft += `M${f1(x - 3)} ${Hh + 3}Q${f1(x + l * .2)} ${f1(Hh - h * .6)} ${f1(x + l)} ${f1(Hh - h)}Q${f1(x + l * .3 + 4)} ${f1(Hh - h * .5)} ${f1(x + 4)} ${Hh + 3}z`; } gNear.innerHTML = tuft ? `<path class="c-near" d="${tuft}"/>` : '';
  q('owltree').addEventListener('click', e => { e.stopPropagation(); owlT = 3.2; sfx('owl'); gem('owl'); }); q('yeti').addEventListener('click', e => { e.stopPropagation(); if (yeti.t > 0) { yeti.wave = 2.5; yeti.t = Math.max(yeti.t, 2.6); gem('yeti'); say(hk, 'Grumpy. GRUMPY. Did you see that?'.replaceAll('Grumpy', DOG).replace('GRUMPY', DOG.toUpperCase())); } });
  drawCamp(phone ? null : treeX); shades();
  gWish = q('wish'); gBirds = q('birds'); gWish.addEventListener('click', e => { e.stopPropagation(); if (wish.t > 0 && root.dataset.theme === 'dark') { mission('star'); say(hk, line('wish')); if (!reduce) for (let i = 0; i < 26; i++) puff('fw', wish.x, wish.y, .7); wish.t = 0; } });
}
function drawCamp(treeX) {
  const tx = W * (W < 600 ? .54 : .635), ty = ground(tx) + 3, s = sc * (W < 600 ? .92 : 1.08), fx = tx + 104 * s, fy = ground(fx) + 4, lx = fx + 52 * s, ly = ground(lx) + 3;
  const rx = W < 600 ? lx + 40 * s : tx - 112 * s; camp = {tx, ty, s, fx, fy, lx, rx};
  let bulbs = '';
  if (treeX) { const x0 = treeX, y0 = ground(treeX) - 66 * sc, x1 = tx - 2 * s, y1 = ty - 76 * s, at = u => [lerp(x0, x1, u), lerp(y0, y1, u) + Math.sin(Math.PI * u) * 26 * s];
    let d = ''; for (let i = 0; i <= 20; i++) { const [x, y] = at(i / 20); d += `${i ? 'L' : 'M'}${f1(x)} ${f1(y)}`; }
    bulbs = `<path d="${d}" fill="none" stroke="#1a1030" stroke-width="2"/>`; for (let i = 1; i < 9; i++) { const [x, y] = at(i / 9), c = ['#ff4f8b','#ffd166','#22e0d6'][i % 3]; bulbs += `<g class="bulb b${i % 3}"><circle cx="${f1(x)}" cy="${f1(y+6)}" r="10" fill="${c}" opacity=".25"/><circle cx="${f1(x)}" cy="${f1(y+6)}" r="3.800" fill="${c}"/></g>`; } }
  { const x0 = tx + 2 * s, y0 = ty - 84 * s, fr = W < 600 ? .965 : .976, x1 = W * fr, y1 = ground(x1) - (W < 600 ? 88 : 152) * sc, sag = (W < 600 ? 20 : 38) * s, at = u => [lerp(x0, x1, u), lerp(y0, y1, u) + Math.sin(Math.PI * u) * sag], n = Math.max(5, Math.round((x1 - x0) / (25 * s)));
    let d = ''; for (let i = 0; i <= 24; i++) { const [x, y] = at(i / 24); d += `${i ? 'L' : 'M'}${f1(x)} ${f1(y)}`; } bulbs += `<path d="${d}" fill="none" stroke="#1a1030" stroke-width="1.600" opacity=".8"/>`;
    for (let i = 0; i < n; i++) { const u = (i + .75) / (n + .5), [x, y] = at(u), [xa, ya] = at(u + .01); bulbs += `<g transform="translate(${f1(x)} ${f1(y)}) rotate(${f1(Math.atan2(ya - y, xa - x) * R2D)}) scale(${s.toFixed(3)})"><path class="pflag p${i % 5}" d="M-8 0H8L7.500 17Q4 15.500 0 17T-7.500 17z"/></g>`; } }
  const dx = W * (W < 600 ? .4 : .42), gx = W * .905; camp.dx = dx; camp.gx = W < 600 ? -1e4 : gx;
  gCamp.innerHTML = `<g id="spot" class="hot" transform="translate(${f1(dx)} ${f1(ground(dx) + 9)}) scale(${sc})"><path d="M-8-4L8 4M8-4L-8 4" stroke="#ffd166" stroke-width="3.500" stroke-linecap="round" opacity=".8"/><rect x="-20" y="-16" width="40" height="30" fill="transparent"/></g>${W < 600 ? '' : `<g id="flag" class="hot" transform="translate(${f1(gx)} ${f1(ground(gx) + 2)}) scale(${sc})"><g filter="url(#rim)"><path d="M0 0V-74" stroke="#c9bfe0" stroke-width="3.500" stroke-linecap="round"/><path d="M0-73Q12-79 22-73T44-73V-47Q32-41 22-47T0-47z" fill="#fff4e2"/><path d="M0-73Q5-76 11-76V-63H0zM22-73Q28-70 33-70V-57H22zM11-63H22V-47Q17-50 11-50zM33-60H44V-47Q38-44 33-44z" fill="#140c26"/></g><rect x="-8" y="-80" width="56" height="84" fill="transparent"/></g>`}<g pointer-events="none">${bulbs}</g><ellipse id="flight" cx="${fx}" cy="${fy}" rx="${170*s}" ry="${70*s}" fill="url(#fg)" pointer-events="none"/>
  <a href="#projects" tabindex="-1" class="tent" id="tent"><g transform="translate(${f1(tx)} ${f1(ty)}) scale(${s.toFixed(3)})"><g filter="url(#rim)">
    <path d="M-84 1L-50-40M80 1L48-40" stroke="#f6d9b8" stroke-width="1.500"/><path d="M-87 3L-82-7M83 3L78-7" stroke="#a65c38" stroke-width="4" stroke-linecap="round"/>
    <path d="M-66 0C-46-24-22-56-3-78H7C26-56 48-26 64 0z" fill="url(#tg)"/><path d="M7-78C26-56 48-26 64 0H36C28-28 18-54 7-78z" fill="#b32660"/><path d="M-66 0C-46-24-22-56-3-78L0-74C-18-50-38-22-52 0z" fill="#ff9d5c"/>
    <path d="M-30 0C-20-20-8-42 0-58 9-42 19-20 27 0z" fill="url(#tl)"/><path d="M-20 0C-20-8-8-10 2-10S20-8 20 0z" fill="#12a7a9"/><path d="M-7-10H9L8-21H-6z" fill="#2d2450"/><path d="M-4.500-12H7L6.300-19H-4z" fill="#9ff5ee"/>
    <g class="flapL"><path d="M0-58C-8-42-20-20-30 0H-6C-5-20-3-40 0-58z" fill="#ff8a50"/><path d="M-6 0C-5-20-3-40 0-58" stroke="#ffd9a8" stroke-width="2" fill="none"/></g><g class="flapR"><path d="M0-58C9-42 19-20 27 0H7C6-20 3-40 0-58z" fill="#e23c66"/><path d="M7 0C6-20 3-40 0-58" stroke="#ffd9a8" stroke-width="2" fill="none"/></g>
    <path d="M2-76V-98" stroke="#f6d9b8" stroke-width="3" stroke-linecap="round"/></g>
    <g class="neon"><rect x="-49" y="-133" width="102" height="35" rx="10" fill="#1a1030"/><rect x="-45" y="-129" width="94" height="27" rx="7" fill="none" stroke="#22e0d6" stroke-width="2.200"/><text class="nglow" filter="url(#nb)" x="2" y="-109" text-anchor="middle">Projects</text><text x="2" y="-109" text-anchor="middle">Projects</text></g></g></a>
  <g id="seat" class="hot" transform="translate(${f1(lx)} ${f1(ly)}) scale(${s.toFixed(3)})"><g filter="url(#rim)"><path d="M-24-15H22C28-15 30 0 22 0H-24C-32 0-32-15-24-15z" fill="#7a4030"/><ellipse cx="23" cy="-7.500" rx="6" ry="7.500" fill="#d99a66"/><ellipse cx="23" cy="-7.500" rx="3" ry="4" fill="none" stroke="#a65c38" stroke-width="1.500"/><path d="M-20-10H-4M-12-5H8" stroke="#5a2c28" stroke-width="2" stroke-linecap="round"/></g></g>
  <g id="radio" class="hot" transform="translate(${f1(rx)} ${f1(ground(rx) + 2)}) scale(${s.toFixed(3)})"><g filter="url(#rim)"><path d="M-13-24V-31H13V-24" fill="none" stroke="#c9bfe0" stroke-width="2.500" stroke-linejoin="round"/><rect x="-22" y="-25" width="44" height="25" rx="5" fill="#ff4f8b"/><rect x="-22" y="-25" width="44" height="7" rx="3.500" fill="#ff8ab4"/><rect x="-8" y="-15" width="16" height="9" rx="2" fill="#22e0d6"/><g class="cone"><circle cx="-14.500" cy="-9" r="5" fill="#1a1030"/><circle cx="14.500" cy="-9" r="5" fill="#1a1030"/></g><circle cx="-14.500" cy="-9" r="1.800" fill="#ffd166"/><circle cx="14.500" cy="-9" r="1.800" fill="#ffd166"/></g><rect x="-24" y="-36" width="48" height="40" fill="transparent"/></g>
  <g class="nightonly" id="flies" pointer-events="none">${'<g><circle r="7" fill="#d8ff8a" opacity=".22"/><circle r="2.200" fill="#ecffb8"/></g>'.repeat(9)}</g>
  <g id="fire" class="hot"><rect x="${fx-34*s}" y="${fy-80*s}" width="${68*s}" height="${90*s}" fill="transparent"/><g transform="translate(${f1(fx)} ${f1(fy)}) scale(${s.toFixed(3)})">
    <path d="M-20-2L16-13M20-2L-16-13" stroke="#7a4030" stroke-width="8" stroke-linecap="round"/><path d="M-14-4L10-11M14-4L-10-11" stroke="#ff7a3d" stroke-width="2" stroke-linecap="round"/><path id="fl0" fill="#ff3b5c"/><path id="fl1" fill="#ff8a2b"/><path id="fl2" fill="#ffe07a"/>
    <g class="kettle" filter="url(#rim)"><path d="M-56-3C-57-17-34-17-35-3z" fill="#8a93b8"/><path d="M-37-12L-28-17-27-14-36-6z" fill="#8a93b8"/><path d="M-53-13C-53-25-38-25-38-13" fill="none" stroke="#5b4a7a" stroke-width="2.200"/><path d="M-51-14H-40L-42-17H-49z" fill="#b9c0de"/><path d="M-54-5H-37" stroke="#6d769c" stroke-width="1.500"/></g><path class="steam" d="M-27-19C-31-25-23-29-27-35S-23-44-26-50" fill="none" stroke="#fff4e2" stroke-width="2.400" stroke-linecap="round"/>
    <g filter="url(#rim)" fill="#4a3a66"><ellipse cx="-25" cy="-1" rx="8" ry="6"/><ellipse cx="-11" cy="3" rx="8.500" ry="5.500"/><ellipse cx="6" cy="3.500" rx="9" ry="5.500"/><ellipse cx="23" cy="0" rx="8.500" ry="6"/></g></g></g>`;
  fl = [q('fl0'), q('fl1'), q('fl2')]; light = q('flight'); tent = q('tent');
  tent.addEventListener('click', () => mission('tent'));
  q('fire').addEventListener('click', e => { e.stopPropagation(); stoke(); });
  q('seat').addEventListener('click', e => { e.stopPropagation(); goSit(); });
  q('radio').addEventListener('click', e => { e.stopPropagation(); if (!radioOn) radio(true); openPanel('fmpanel'); }); q('spot').addEventListener('click', e => { e.stopPropagation(); stand(); ride(false); hk.target = camp.dx - 16 * sc; }); if (q('flag')) q('flag').addEventListener('click', e => { e.stopPropagation(); lightsOpen(); }); q('radio').classList.toggle('on', radioOn); flies = [...q('flies').children];
}

/* ---------- fire: three layers of moving tongues, fed by wood, bent by the cursor ---------- */
let flies = [], fl = [], light, tent, fuel = .35, wind = 0;
const tongue = (x0, w, h, sd, t) => { const n = 7, L = [], R = [];
  for (let i = 0; i <= n; i++) { const u = i / n, hw = w * Math.pow(Math.sin(Math.PI * (u * .8 + .2)), .9) * (1 - u * .25), sway = (Math.sin(t * 5.200 + sd + u * 4) * .3 + Math.sin(t * 9.700 + sd * 2.300 - u * 6) * .18) * w * u * 1.600 + wind * u * u * 34;
    L.push([x0 * (1 - u * .5) + sway - (i === n ? 0 : hw), -4 - h * u]); if (i < n) R.push([x0 * (1 - u * .5) + sway + hw, -4 - h * u]); }
  const p = [...L, ...R.reverse()]; let d = '';
  for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length], m = `${f1((a[0] + b[0]) / 2)} ${f1((a[1] + b[1]) / 2)}`; d += i ? `Q${f1(a[0])} ${f1(a[1])} ${m}` : `M${m}`; }
  return d + `Q${f1(p[0][0])} ${f1(p[0][1])} ${f1((p[0][0] + p[1][0]) / 2)} ${f1((p[0][1] + p[1][1]) / 2)}Z`; };
function moveFire(dt, now) {
  fuel += (.35 - fuel) * dt * .09; wind *= 1 - Math.min(1, dt * 2.500);
  const t = reduce ? 1 : now / 1000, k = .62 + fuel * .95, h = (a, s) => a * k * (.88 + .12 * Math.sin(t * 7 + s) + .06 * Math.sin(t * 17 + s * 3));
  fl[0].setAttribute('d', tongue(0, 14, h(66, 0), 0, t) + tongue(-10, 10, h(46, 2), 2.500, t) + tongue(11, 10, h(51, 4), 4.200, t) + tongue(-19, 6, h(26, 7), 7, t) + tongue(20, 6, h(30, 9), 9, t));
  fl[1].setAttribute('d', tongue(1, 10, h(48, 1), 1, t) + tongue(-9, 7, h(32, 3), 3.500, t) + tongue(10, 7, h(35, 5), 5, t));
  fl[2].setAttribute('d', tongue(0, 6, h(29, 2), 6, t) + tongue(-6, 4, h(18, 6), 8, t) + tongue(7, 4, h(20, 8), 2, t));
  light.setAttribute('opacity', (.45 + fuel * .5 + (reduce ? 0 : Math.sin(t * 11) * .04 + Math.sin(t * 6.300) * .05)).toFixed(2));
  if (!reduce && Math.random() < dt * (2.500 + fuel * 9)) puff('spark', camp.fx + (Math.random() - .5) * 18 * sc, camp.fy - 30 * sc);
}
function stoke() {
  fuel = Math.min(1.250, fuel + .55); idle = 0;
  if (!reduce) for (let i = 0; i < 22; i++) puff('spark', camp.fx + (Math.random() - .5) * 26 * sc, camp.fy - 22 * sc, 1.900);
  if (Math.abs(dg.x - camp.fx) < 150 * sc && !dg.held) { sleeping = false; if (!dg.air) { dg.air = true; dg.vy = -260; } }
  if (!sitting || Math.random() < .5) say(hk, line('fire')); mission('fire');
}

/* ---------- actors ---------- */
const mkActor = (el, kind) => ({el, b: el.querySelector('.b'), sh: el.querySelector('.sh'), kind, x: 0, y: 0, vx: 0, vy: 0, face: 1, held: false, air: false, target: null, speed: 110, phase: 0, moving: false, t: 0, run: 0});
const hk = mkActor(hkEl, 'h'), dg = mkActor(dogEl, 'd');
let dogMode = 'follow', sleeping = false, petT = 0, heartT = 0, zT = 0, armT = 0, waveT = 0, greetCd = 0, shakeT = 0, happyT = 0, fetched = 0, quipI = 0, cool = 0, idle = 0, sit = 0, sitting = false, wantSit = false, blink = 0, tilt = 0, near = '';
const bike = {x: 0, face: 1, rot: 0, tilt: 0, on: false, dist: 0}, wish = {t: 0, next: 3, x: 0, y: 0, x0: 0, y0: 0};
let marsh = 0, radioOn = false, dance = 0, orbN = 0, owlT = 0, slow = 1, shakeK = 0, lift = 0, lowG = 0, party = 0, snowT = 0, dreamed = false, dug = false;
const yeti = {t: 0, next: 9, wave: 0}, ufo = {t: 0, heard: 0}, car = {t: 0, dir: 1}, flipS = {on: false, a: 0, rate: 0, dir: 1, n: 0}, wh = {hold: false, t: 0, burn: 0};
const stick = {state: 'none', x: 0, y: 0, sx: 0, sy: 0, tx: 0, ty: 0, t: 0, dur: 1, rot: 0, fade: 0};
const P = {x: -1e4, y: -1e4, seen: false}, keys = {l: false, r: false, t: 0};
function layout() {
  const oldW = W; W = svg.clientWidth; Hh = svg.clientHeight; if (!W || !Hh) return;
  sc = W < 600 ? .82 : W < 1000 ? 1.02 : 1.2 * clamp(Math.min(W / 1366, Hh / 410), .74, 2); base = Math.min(Hh > W * 1.4 ? .69 : .79, 1 - (W < 960 ? 100 : 84) / Hh - .064);
  const start = W < 600 ? [.27, .1] : [.33, .25];
  [hk, dg].forEach((a, i) => { a.x = clamp(oldW ? a.x * W / oldW : start[i] * W, 30, W - 30); if (!a.air && !a.held) a.y = ground(a.x); });
  bike.x = clamp(oldW ? bike.x * W / oldW : (W < 600 ? .15 : .12) * W, 50, W - 50); sitting = wantSit = false; marsh = 0; if (!ease) ratio = Math.min(devicePixelRatio || 1, W < 700 ? 2 : 1.5); fit(); drawBg(); hide();
}

/* speech bubble and action prompt */
let bubT = 0, typed = 0, words = '', chat = [], quiet = -4, chatI = Math.floor(Math.random() * 50);
const FACTS = S.facts || []; let factBag = [];
const fact = () => { if (!factBag.length) factBag = FACTS.map((f, i) => i).sort(() => Math.random() - .5); return FACTS[factBag.pop()] || ''; };
const TALK = S.talk || {}, CHATS = S.chats || [], lastLine = {};
/* pick a line for the moment, never the same one twice in a row */
function line(key, bank = TALK[key]) { if (typeof bank === 'string') bank = [bank]; if (!bank || !bank.length) return ''; let i; do i = Math.floor(Math.random() * bank.length); while (bank.length > 1 && i === lastLine[key]); lastLine[key] = i; return bank[i]; }
/* the bubble keeps its full size while the words type themselves in; the dog barks first, then comes the translation */
function say(a, text, chatting) {
  text = String(text || '').replaceAll('{dog}', DOG); if (!text) return; if (!chatting) chat = [];
  const [bark, tran] = a.kind === 'd' ? text.split('|').map(s => s.trim()) : ['', text]; words = tran || ''; typed = reduce ? 1e3 : 0;
  bub.replaceChildren(...(bark ? [Object.assign(document.createElement('b'), {textContent: bark})] : []), document.createElement('span'), document.createElement('i')); bub.lastChild.textContent = words;
  bub.hidden = false; bub.dataset.who = a.kind; bub.classList.remove('pop'); void bub.offsetWidth; bub.classList.add('pop'); bubT = 1.5 + words.length * .062; quiet = 0;
}
function chatter(dt) {
  if (!bub.hidden) { if (typed < words.length) { typed += dt * 42; const n = Math.floor(typed); bub.children[bub.children.length - 2].textContent = words.slice(0, n); bub.lastChild.textContent = words.slice(n); } else if (reduce && bub.lastChild.textContent) { bub.children[bub.children.length - 2].textContent = words; bub.lastChild.textContent = ''; } return; }
  if (chat.length) { const [who, t] = chat.shift(); say(who === 'dog' ? dg : hk, t, true); return; }
  if (hk.moving || hk.held || hk.air || dg.held || bike.on || dogMode !== 'follow' || marsh > 0 || openP) { quiet = Math.min(quiet, 5); return; }
  quiet += dt; if (quiet < 9) return; quiet = -6; if (sleeping) say(hk, line('asleep')); else if (FACTS.length && (chatI++ % 2 || !CHATS.length)) chat = [['me', fact()], ['dog', line('dogFact')]]; else if (CHATS.length) chat = [...CHATS[(chatI >> 1) % CHATS.length]];
}
/* the bubble sits over whoever is talking, but keeps off the other one's face, the sign and the banner */
function placeBubble() {
  if (bub.hidden) return; const wait = toastOn && W < 700; bub.style.visibility = wait ? 'hidden' : ''; if (wait) { bubT = Math.max(bubT, 1.500); return; }
  const a = bub.dataset.who === 'h' ? hk : dg, hw = bub.offsetWidth / 2 + 8, bh = bub.offsetHeight, head = hk.y - (158 - sit * 34) * sc;
  let ax = a.x + (a.kind === 'd' ? 40 * a.face * sc : 0), cx = clamp(ax, hw, W - hw), bottom = a.kind === 'h' ? head : a.y - 86 * sc, len = 9;
  if (a.kind === 'd' && Math.abs(cx - hk.x) < hw + 22 * sc) { const s = ax < hk.x ? -1 : 1, c = [hk.x + s * (hw + 22 * sc), hk.x - s * (hw + 22 * sc)].find(v => v >= hw && v <= W - hw && Math.abs(v - ax) < hw); if (c) cx = c; else bottom = Math.min(bottom, head); }
  const sx = 52 * camp.s, st = camp.ty - 136 * camp.s, sb = camp.ty - 96 * camp.s; if (Math.abs(cx - camp.tx) < hw + sx && bottom - 9 > st && bottom - 9 - bh < sb) { len = Math.min(46, bottom - st + 8); }
  const roof = (toastOn ? $('toast').offsetTop + $('toast').offsetHeight : 0) + (touchy && W < 700 ? 66 : 8); if (bottom - len - bh < roof) { bottom = roof + bh + len; if (bottom > head && a.kind === 'h') { const L = hk.x - hw - 34 * sc, Rr = hk.x + hw + 34 * sc; cx = hk.x < camp.tx && L > hw ? L : Rr < W - hw ? Rr : L; } cx = clamp(cx, hw, W - hw); }
  bub.style.setProperty('--tail', clamp(ax - cx, 24 - hw, hw - 24).toFixed(0) + 'px'); bub.style.setProperty('--len', len.toFixed(0) + 'px'); bub.style.left = cx + 'px'; bub.style.top = bottom - len + 'px';
}
/* the action button lives in the bar at the bottom; a glowing ring on the ground shows what it will use */
const SHORT = {tent: 'See projects', roast: 'Roast one', radio: 'Play radio', mute: 'Tune radio', lights: 'Race start', fire: 'Add wood'};
const ACTS = {tent: 'See the projects', fire: 'Feed the fire', seat: 'Sit a while', roast: 'Roast a marshmallow', eat: 'Eat it now?', radio: 'Play Camp FM', mute: 'Tune the radio', bike: 'Go for a spin', off: 'Hop off', dig: 'Dig here', lights: 'Test your reactions'};
function prompt() {
  let n = '', x0 = 0; if (!hk.held && !hk.air) {
    if (bike.on) n = hk.moving ? '' : 'off'; else if (sitting) n = marsh > 0 ? 'eat' : 'roast';
    else { let best = 1; for (const [id, x, r] of [['tent', camp.tx, 60], ['fire', camp.fx, 44], ['seat', camp.lx, 34], [radioOn ? 'mute' : 'radio', camp.rx, 40], ['bike', bike.x, 46], ['dig', dug ? -1e4 : camp.dx, 30], ['lights', camp.gx, 40]]) { const d = Math.abs(hk.x - x) / (r * sc); if (d < best) { best = d; n = id; x0 = x; } } if (hk.moving && hk.speed > 200) n = ''; } }
  if (tent) tent.classList.toggle('open', Math.abs(hk.x - camp.tx) < 70 * sc);
  if (n !== near) { near = n; act.hidden = !n; $('hinttext').hidden = !!n; if (n) { act.lastElementChild.textContent = touchy && SHORT[n] || ACTS[n]; act.classList.remove('pop'); void act.offsetWidth; act.classList.add('pop'); } }
  const ring = n && x0; ringEl.setAttribute('opacity', ring ? (.55 + Math.sin(hk.t * 5) * .25).toFixed(2) : 0); if (ring) { ringEl.setAttribute('cx', x0); ringEl.setAttribute('cy', ground(x0) + 4); ringEl.setAttribute('rx', 30 * sc); ringEl.setAttribute('ry', 7 * sc); }
}
function doAct() { if (near === 'tent') { mission('tent'); playMode(false); $('projects').scrollIntoView({behavior: reduce ? 'auto' : 'smooth'}); } else if (near === 'fire') { stoke(); armT = .4; }
  else if (near === 'seat') goSit(); else if (near === 'radio') { radio(true); openPanel('fmpanel'); } else if (near === 'mute') openPanel('fmpanel'); else if (near === 'bike') ride(true); else if (near === 'off') ride(false);
  else if (near === 'dig') dig(); else if (near === 'lights') lightsOpen();
  else if (near === 'roast') { marsh = .01; say(hk, line('roast')); }
  else if (near === 'eat') { const m = marsh; marsh = 0; if (m < 3) say(hk, line('cold')); else if (m < 7) { say(hk, line('perfect')); happyT = 2; cool = 3; mission('marsh'); } else { say(hk, line('burnt')); gem('burnt'); } } }
function ride(v) { if (v === bike.on) return; if (v) { stand(); hk.target = null; hk.x = bike.x; hk.face = bike.face; bike.on = true; bike.dist = 0; flipS.n = 0; engine(true); say(hk, line('ride')); } else { bike.on = false; engine(false); bike.x = clamp(hk.x, 50, W - 50); bike.face = hk.face; flipS.on = false; wh.hold = false; wh.t = 0; }
  const b = $('throwbtn'); b.firstElementChild.textContent = v ? 'S' : 'F'; b.lastElementChild.textContent = v ? (touchy ? 'Hold: wheelie' : 'Hold for a wheelie') : 'Throw a stick'; $('hinttext').innerHTML = v ? '<kbd>A</kbd><kbd>D</kbd> ride <kbd>W</kbd> jump, again in the air to flip' : HINT; }
const HINT = $('hinttext').innerHTML;
act.addEventListener('click', doAct);
function goSit() { ride(false); wantSit = true; sitting = false; hk.target = camp.lx - 2 * sc; }
function stand() { sitting = wantSit = false; marsh = 0; }

/* missions: small things to try. Four earn the dog his shades, all of them light up the sky. */
const GOALS = [['fetch', `Play fetch with ${DOG}`, 'Same stick, ten more times?'], ['pet', `Pet ${DOG}`, 'You have a friend for life'], ['fire', 'Feed the campfire', 'Eyebrows intact'], ['tent', 'Look inside the tent', 'Bigger on the inside'], ['ride', 'Take the bike for a ride', 'Wind in your beanie'], ['marsh', 'Roast a golden marshmallow', 'Chef of the mountain'], ['radio', 'Turn on the radio', 'Camp FM, now with a listener'], ['star', 'Wish on a shooting star, at night', 'No refunds on wishes'],
  ['flip', 'Land a backflip on the bike', 'Physics teachers hate this'], ['wheelie', 'Hold a wheelie for two seconds', 'Front wheel optional'], ['lights', 'React to the start lights in under 0.4 s', 'Clean getaway'], ['dig', 'Dig where X marks the spot', 'History, unearthed']];
let done = []; try { done = (localStorage.getItem('missions') || '').split(',').filter(x => GOALS.some(g => g[0] === x)); } catch (e) {}
const STAR = 'M10 1.500l2.600 5.400 5.900.8-4.300 4.100 1 5.900L10 14.900l-5.200 2.800 1-5.900L1.500 7.700l5.900-.8z';
let toastT = 0, toastOn = false, toastP = 0;
const toast = (a, b, pr = 1) => { if ((toastOn && pr < toastP)) return; toastOn = true; toastP = pr; $('toast').innerHTML = `<b>${esc(a)}</b><span>${esc(b)}</span>`; $('toast').hidden = false; clearTimeout(toastT); toastT = setTimeout(() => { $('toast').hidden = true; toastOn = false; }, pr ? 2600 : 1500); };
function showGoals() {
  $('stars').innerHTML = `<svg viewBox="0 0 20 20" class="${done.length ? 'on' : ''}" aria-hidden="true"><path d="${STAR}"/></svg>${done.length}/${GOALS.length}`; $('mreset').hidden = !done.length; $('encore').hidden = done.length < GOALS.length;
  $('goals').innerHTML = GOALS.map(g => `<li class="${done.includes(g[0]) ? 'on' : ''}">${esc(g[1])}</li>`).join('');
  $('mcount').textContent = done.length < 4 ? `${4 - done.length} more and ${DOG} gets his shades.` : done.length < GOALS.length ? `${GOALS.length - done.length} more for a surprise.` : 'All done. You know this camp well.'; E.dS.setAttribute('opacity', done.length >= 4 ? 1 : 0);
}
function mission(id) {
  if (done.includes(id)) return; done.push(id); try { localStorage.setItem('missions', done.join(',')); } catch (e) {}
  showGoals(); objective(); const all = done.length === GOALS.length;
  toast(all ? 'All missions complete' : 'Mission complete', all ? 'Look up' : done.length === 4 ? `${DOG} earned his shades` : GOALS.find(g => g[0] === id)[2]);
  if (done.length === 4 || all) { cool = 5; happyT = 5; } if (all) { show = 4.5; need('party'); setTimeout(() => need('party').then(() => window.PARTY.open(), () => {}), 1900); }
}
let show = 0, showT = 0;
/* panels: one open at a time, closed by the cross, Escape or a click outside */
let openP = ''; const PBTN = {mpanel: 'mbtn', vpanel: 'vbtn'};
function openPanel(id) { for (const p of ['mpanel', 'vpanel', 'fmpanel']) { $(p).hidden = p !== id; if (PBTN[p]) $(PBTN[p]).setAttribute('aria-expanded', String(p === id)); } openP = id; if (id === 'mpanel') { showGoals(); showGems(); } if (id === 'fmpanel') showFm(); }
for (const p of ['mpanel', 'vpanel', 'fmpanel']) $(p).querySelector('.x').addEventListener('click', () => openPanel(''));
$('mbtn').addEventListener('click', () => openPanel(openP === 'mpanel' ? '' : 'mpanel'));
document.addEventListener('pointerdown', e => { if (openP && !e.target.closest('.mpanel,.util')) openPanel(''); });
$('encore').addEventListener('click', () => { openPanel(''); need('party').then(() => window.PARTY.open(), late); });
$('mreset').addEventListener('click', () => { done = []; gems = []; dug = false; try { localStorage.removeItem('missions'); localStorage.removeItem('gems'); } catch (e) {} showGoals(); showGems(); });

/* hidden gems: only a riddle until found */
const GEMS = [['sun', 'The sun gets shy. Bother it three times.', 'The sun now wears shades'], ['owl', 'One tree is keeping a secret.', 'An owl lives in the tree'], ['yeti', 'Someone peeks over the far peak now and then.', 'You met the yeti'], ['ufo', 'Leave the radio on at night. Someone may be listening.', 'They liked the music'], ['dream', `Pet ${DOG} while he is fast asleep.`, `You saw ${DOG}'s dream`], ['burnt', 'Be patient with a marshmallow. Too patient.', 'Extra crispy'], ['gold', 'Three backflips, one ride.', 'The golden bike is yours'], ['car', 'React faster than 0.25 s.', 'Something fast drove past'], ['cheat', 'The film explorer hides cheat codes. Look at my favourites.', 'Cheater, in the best way']];
let gems = []; try { gems = (localStorage.getItem('gems') || '').split(',').filter(x => GEMS.some(g => g[0] === x)); } catch (e) {}
function showGems() { $('gcount').textContent = `${gems.length}/${GEMS.length}`; $('gems').innerHTML = GEMS.map(g => `<li class="${gems.includes(g[0]) ? 'on' : ''}">${esc(gems.includes(g[0]) ? g[2] : g[1])}</li>`).join(''); bikeEl.classList.toggle('gold', gems.includes('gold')); }
function gem(id) { if (gems.includes(id)) return; gems.push(id); try { localStorage.setItem('gems', gems.join(',')); } catch (e) {} showGems(); objective(); sfx('gem'); toast('Hidden gem', GEMS.find(g => g[0] === id)[2]); if (gems.length === GEMS.length) show = 6; }
showGoals(); showGems();

/* particles */
const parts = [];
function puff(kind, x, y, pow = 1) {
  if (parts.length > (kind === 'fw' ? 260 : 90)) return;
  const el = kind === 'heart' ? mk('path', {d: 'M0 4C-7-3-3-9 0-4 3-9 7-3 0 4z', fill: '#ff4f8b'}) : kind === 'spark' ? mk('circle', {r: 1 + Math.random() * 1.600, fill: ['#ffd166','#ff8a2b','#ff6f91'][Math.floor(Math.random() * 3)]}) : kind === 'fw' ? mk('circle', {r: 2.6, fill: ['#ffd166','#ff4f8b','#22e0d6','#fff4e2'][Math.floor(Math.random() * 4)]}) : kind === 'dust' ? mk('circle', {r: 4, fill: '#f6d9b8'}) : mk('text', {class: 'zz'});
  if (kind === 'z') el.textContent = 'z'; if (kind === 'note') el.textContent = '♪'; if (kind === 'bone') el.textContent = '🦴';
  gFx.append(el); const s = kind === 'spark';
  parts.push({el, kind, x, y, vx: (Math.random() - .5) * (s ? 60 * pow : 24), vy: kind === 'dust' ? -14 : s ? -(50 + Math.random() * 70) * pow : -40 - Math.random() * 20, life: 0, max: kind === 'dust' ? .5 : s ? .9 + Math.random() : 1.4, sd: Math.random() * 9});
  if (kind === 'fw') { const a = Math.random() * 6.283, v = (60 + Math.random() * 130) * pow; Object.assign(parts[parts.length - 1], {vx: Math.cos(a) * v, vy: Math.sin(a) * v, max: .9 + Math.random() * .7}); }
}

/* ---------- input: cursor, drag and toss, click to walk, keyboard ---------- */
const toLocal = e => { const r = svg.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
const wake = () => { idle = 0; if (sleeping) { sleeping = false; say(dg, line('dogWake')); } };
addEventListener('pointermove', e => { const [x, y] = toLocal(e); if (P.seen && Math.abs(x - camp.fx) < 80 && Math.abs(y - camp.fy + 40) < 90) wind = clamp(wind + (x - P.x) * .03, -1.600, 1.600); P.x = x; P.y = y; P.seen = true; wake(); }, {passive: true});
let drag = null, dragEnd = 0, pokes = 0, pokeAt = 0;
function grab(a, e) { e.preventDefault(); e.stopPropagation(); const [px, py] = toLocal(e);
  drag = {a, id: e.pointerId, ox: a.x - px, oy: a.y - py, sx: px, sy: py, moved: false, lx: px, ly: py, lt: performance.now(), vx: 0, vy: 0}; svg.setPointerCapture(e.pointerId); }
bikeEl.addEventListener('click', e => { e.stopPropagation(); if (bike.on) ride(false); else { stand(); hk.target = bike.x; wantRide = true; } });
let wantRide = false;
hkEl.addEventListener('pointerdown', e => grab(hk, e)); dogEl.addEventListener('pointerdown', e => grab(dg, e));
svg.addEventListener('pointermove', e => {
  if (!drag || e.pointerId !== drag.id) return;
  const [px, py] = toLocal(e), a = drag.a, now = performance.now(), dt = Math.max(8, now - drag.lt) / 1000;
  if (!drag.moved && Math.hypot(px - drag.sx, py - drag.sy) > 5) { drag.moved = true; a.held = true; a.target = null; a.el.classList.add('held'); if (a === hk) { ride(false); stand(); say(hk, line('lifted')); } else { say(dg, line('dogLift')); sleeping = false; } }
  if (!drag.moved) return;
  drag.vx = drag.vx * .6 + (px - drag.lx) / dt * .4; drag.vy = drag.vy * .6 + (py - drag.ly) / dt * .4; drag.lx = px; drag.ly = py; drag.lt = now;
  a.x = clamp(px + drag.ox, 24, W - 24); a.y = Math.min(py + drag.oy, ground(a.x));
});
function release(e) {
  if (!drag || e.pointerId !== drag.id) return; const a = drag.a;
  if (drag.moved) { a.held = false; a.el.classList.remove('held'); a.air = true; a.vx = clamp(drag.vx, -1400, 1400); a.vy = clamp(drag.vy, -1400, 1400); }
  else if (a === hk) { pokes = performance.now() - pokeAt < 4000 ? pokes + 1 : 1; pokeAt = performance.now(); say(hk, pokes > 3 ? line('pokes') : QUIPS[quipI++ % QUIPS.length]); waveT = 1.2; cool = 2.600; }
  else pet();
  drag = null; dragEnd = performance.now();
}
svg.addEventListener('pointerup', release); svg.addEventListener('pointercancel', release);
function pet() { if (sleeping && !reduce) { for (let i = 0; i < 5; i++) puff(i % 2 ? 'bone' : 'heart', dg.x + 40 * dg.face * sc, dg.y - 60 * sc); gem('dream'); } say(dg, sleeping ? 'Zzz... | ...so many sticks...' : line('dogPet')); if (!dg.air) { dg.air = true; dg.vy = -400; } happyT = 1.800; sleeping = false; const [x, y] = [dg.x + 36 * dg.face * sc, dg.y - 70 * sc]; if (!reduce) for (let i = 0; i < 4; i++) puff('heart', x, y); mission('pet'); }
let mark = 0;
svg.addEventListener('click', e => { if (!e.target.closest('.c-ground') || performance.now() - dragEnd < 250) return; const [px] = toLocal(e); stand(); wantRide = false; hk.target = clamp(px, 34, W - 34); mark = 1; markEl.setAttribute('cx', px); markEl.setAttribute('cy', ground(px) + 4); });
const tb = $('throwbtn'); let tbHeld = false;
const wheelie = v => { wh.hold = v && bike.on; tb.classList.toggle('hold', wh.hold); };
tb.addEventListener('pointerdown', e => { tbHeld = bike.on; if (tbHeld) { e.preventDefault(); wheelie(true); try { tb.setPointerCapture(e.pointerId); } catch (x) {} } });
for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) tb.addEventListener(n, () => wheelie(false));
tb.addEventListener('click', () => { if (!bike.on && !tbHeld) throwAway(); tbHeld = false; });
/* jump; on the bike a second press in the air is a flip */
function jump() {
  if (hk.held) return; wake();
  if (bike.on && hk.air) { flipStart(1); return; }
  if (hk.air) return; stand(); hk.air = true; hk.vy = (bike.on ? -760 : -640) * Math.min(1.25, Math.sqrt(sc)) * (lowG > 0 ? .8 : 1); hk.vx = hk.moving ? hk.face * hk.speed : 0; if (bike.on || Math.random() < .4) say(hk, line(bike.on ? 'hop' : 'jump')); if (!reduce && bike.on) for (let i = 0; i < 6; i++) puff('dust', hk.x - (20 + Math.random() * 30) * hk.face * sc, hk.y - 3);
}
function flipStart(dir) { if (flipS.on || !bike.on || !hk.air || reduce) return; hk.vy = Math.min(hk.vy, -560 * Math.min(1.25, Math.sqrt(sc))); const g = lowG > 0 ? 900 : 2000, h = Math.max(0, ground(hk.x) - hk.y), T = (-hk.vy + Math.sqrt(hk.vy * hk.vy + 2 * g * h)) / g; Object.assign(flipS, {on: true, a: 0, rate: 360 / (T * .9), dir}); say(hk, line('flip')); }
let best = 0, ptsRun = 0; try { best = +localStorage.getItem('stunt') || 0; } catch (e) {}
function stunt(name, pts) { ptsRun = pts; if (pts > best) { best = pts; try { localStorage.setItem('stunt', String(best)); } catch (e) {} } toast(name, `+${pts} points${pts >= best ? ', your best yet' : ''}`, 0); }
/* thumb pad */
let touchy = coarse; const setTouch = () => { touchy = true; root.classList.add('touch'); }; if (coarse) setTouch(); addEventListener('touchstart', () => { if (!touchy) { setTouch(); } }, {passive: true});
for (const b of $('pad').children) { const k = b.dataset.k, set = v => { keys[k] = v; b.classList.toggle('dn', v); }; b.addEventListener('pointerdown', e => { e.preventDefault(); try { b.setPointerCapture(e.pointerId); } catch (x) {} stand(); wantRide = false; hk.target = null; wake(); set(true); }); for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) b.addEventListener(n, () => set(false)); b.addEventListener('contextmenu', e => e.preventDefault()); }
$('jumpb').addEventListener('pointerdown', e => { e.preventDefault(); jump(); $('jumpb').classList.add('dn'); }); for (const n of ['pointerup', 'pointercancel', 'pointerleave']) $('jumpb').addEventListener(n, () => $('jumpb').classList.remove('dn'));
$('jumpb').addEventListener('click', e => { if (e.detail === 0) jump(); });
const KEY = {ArrowLeft: 'l', a: 'l', ArrowRight: 'r', d: 'r'};
addEventListener('keydown', e => {
  if (!running || paused || e.ctrlKey || e.metaKey || e.altKey || /^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName)) return;
  const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
  if (KEY[k]) { keys[KEY[k]] = true; stand(); wantRide = false; hk.target = null; wake(); e.preventDefault(); }
  else if (e.repeat) return;
  else if (k === 'w') { if (GM.on) GM.tap(); else jump(); } else if (k === 's') { if (bike.on && hk.air) flipStart(-1); else wheelie(true); }
  else if (k === ' ' && GM.on) { e.preventDefault(); GM.tap(); } else if (k === 'e') doAct(); else if (k === 'f') { wake(); throwAway(); }
});
addEventListener('keyup', e => { const k = e.key.length === 1 ? e.key.toLowerCase() : e.key; if (KEY[k]) keys[KEY[k]] = false; if (k === 's') wheelie(false); });
addEventListener('blur', () => { keys.l = keys.r = false; wheelie(false); });

const throwAway = () => { const room = hk.face > 0 ? W - hk.x : hk.x, dir = room > 170 ? hk.face : -hk.face; throwStick(hk.x + dir * (150 + Math.random() * Math.min(260, W * .3))); };
function throwStick(tx) {
  if (bike.on || stick.state === 'fly' || stick.state === 'ground' || stick.state === 'carried' || hk.held || hk.air) return;
  tx = clamp(tx, 60, W - 60); stand(); hk.target = null; hk.face = tx >= hk.x ? 1 : -1; armT = .5;
  Object.assign(stick, {state: 'fly', sx: hk.x + 14 * hk.face * sc, sy: hk.y - 128 * sc, tx, ty: ground(tx) - 2, t: 0, dur: reduce ? .01 : .6 + Math.abs(tx - hk.x) / 1300, fade: 0}); stickEl.setAttribute('opacity', 1);
  dogMode = 'fetch'; sleeping = false; dg.target = null; say(dg, line('dogGo'));
}
function land(a, impact) { if (a === hk && bike.on) { shakeK = reduce ? 0 : Math.min(1, impact / 1100); sfx('land'); if (flipS.on) { flipS.on = false; if (flipS.a > 300) { flipS.n++; stunt(flipS.dir > 0 ? 'Backflip' : 'Front flip', 300 * flipS.n + (wh.hold ? 150 : 0)); say(hk, line('landedFlip')); mission('flip'); if (flipS.n >= 3) gem('gold'); if (!reduce) for (let i = 0; i < 16; i++) puff('spark', hk.x + (Math.random() - .5) * 60 * sc, hk.y - 4, 1.300); } } if (!reduce) for (let i = 0; i < 8; i++) puff('dust', hk.x + (Math.random() - .5) * 70 * sc, hk.y - 3); return; } if (!reduce) for (let i = 0; i < 5; i++) puff('dust', a.x + (Math.random() - .5) * 36 * sc, a.y - 3);
  if (a === dg) { if (impact > 650) { shakeT = .6; say(dg, line('dogLand')); } } else if (impact > 900) say(hk, line('landed')); }

/* birds by day, fireflies and a passing shooting star by night */
let marsh0 = [255, 246, 230];
function skyLife(dt, now) {
  const t = reduce ? 4 : now / 1000, night = root.dataset.theme === 'dark';
  if (!night) [...gBirds.children].forEach((b, i) => { const u = (t * .022 + .1) % 1.25, x = (u - .1) * (W + 200) - i * 24 - (i % 2) * 9, y = Hh * .2 + Math.sin(t * .6 + i) * 6 + (i % 3) * 13, w = 5 + Math.sin(t * 7 + i * 1.7) * 3.5; b.setAttribute('d', `M${f1(x - 9)} ${f1(y - w)}Q${f1(x - 4)} ${f1(y - w * .7)} ${f1(x)} ${f1(y)}Q${f1(x + 4)} ${f1(y - w * .7)} ${f1(x + 9)} ${f1(y - w)}`); });
  else flies.forEach((f, i) => { const x = W * ((i * .381966 + .07) % 1) + Math.sin(t * .5 + i * 2) * 34, y = ground(clamp(x, 0, W)) - 34 - (i * 37 % 70) + Math.sin(t * .8 + i) * 16; tr(f, `translate(${f1(x)} ${f1(y)})`); f.setAttribute('opacity', (.35 + .65 * Math.max(0, Math.sin(t * 1.6 + i * 1.9))).toFixed(2)); });
  if (night) { if (wish.t > 0) { wish.t -= dt; const u = 1 - wish.t / 3; wish.x = wish.x0 + (reduce ? 0 : u * W * .3); wish.y = wish.y0 + (reduce ? 0 : u * Hh * .16); tr(gWish, `translate(${f1(wish.x)} ${f1(wish.y)})`); gWish.style.opacity = Math.min(1, u * 8, wish.t * 3).toFixed(2); if (wish.t <= 0) wish.next = done.includes('star') ? 14 : 5; }
    else if ((wish.next -= dt) <= 0) { wish.t = 3; wish.x0 = W * (.1 + Math.random() * .4); wish.y0 = Hh * (.08 + Math.random() * .12); } }
  gWish.style.pointerEvents = night && wish.t > 0 ? 'auto' : 'none'; if (!night || wish.t <= 0) gWish.style.opacity = 0;
}

/* the radio: a short original loop made from plain tones, so there is no audio file. It only plays when asked. */
let ac = null, master = null, eng = null, engT = 0, muted = false; try { muted = localStorage.getItem('muted') === '1'; } catch (e) {}
let beat = 0, nextT = 0, timer = 0, vol = null;
const CH = [[45, 57, 60, 64, 67], [41, 57, 60, 65, 69], [48, 55, 60, 64, 67], [43, 55, 59, 62, 69]], TUNE = [76, 0, 74, 72, 0, 69, 72, 0, 74, 0, 72, 69, 67, 0, 69, 0];
const tone = (m, t, len, type, v) => { const o = ac.createOscillator(), a = ac.createGain(); o.type = type; o.frequency.value = 440 * Math.pow(2, (m - 69) / 12); a.gain.setValueAtTime(0, t); a.gain.linearRampToValueAtTime(v, t + .015); a.gain.exponentialRampToValueAtTime(.0001, t + len); o.connect(a).connect(vol); o.start(t); o.stop(t + len + .05); };
function schedule() { while (nextT < ac.currentTime + .4) { const d = STATIONS[station][1](); beat++; nextT += d; } }
/* one output for everything, with a mute that is remembered */
function audio() {
  if (!ac) { ac = new (window.AudioContext || window.webkitAudioContext)(); master = ac.createGain(); master.gain.value = muted ? 0 : 1; const lim = ac.createDynamicsCompressor(); lim.threshold.value = -10; lim.ratio.value = 6; lim.attack.value = .004; lim.release.value = .16; master.connect(lim).connect(ac.destination); }
  if (ac.state !== 'running') ac.resume(); return ac;
}
const snd = $('sound'), showMute = () => { snd.setAttribute('aria-pressed', String(!muted)); };
snd.addEventListener('click', () => { muted = !muted; try { localStorage.setItem('muted', muted ? '1' : '0'); } catch (e) {} if (master) master.gain.setTargetAtTime(muted ? 0 : 1, ac.currentTime, .03); showMute(); }); showMute();
function engine(v) { try { if (v) { audio(); eng = eng || window.makeEngine(ac, master); eng.start(); clearInterval(engT); engT = setInterval(() => { eng.pump(ac.currentTime + .13); if (!eng.on) clearInterval(engT); }, 30); eng.pump(ac.currentTime + .13); } else if (eng) eng.stop(); } catch (e) {} }
/* stations: all made from plain tones. Your own playlist is a link, so nothing from YouTube loads here. */
let station = 0;
const STATIONS = [['Campfire loop', () => { const c = CH[Math.floor(beat / 8) % 4], s = beat % 8, n = TUNE[(beat + (Math.floor(beat / 32) % 2) * 4) % 16];
    if (s === 0 || s === 5) tone(c[0], nextT, .5, 'triangle', .5); if (s % 4 === 2) c.slice(1).forEach(m => tone(m, nextT, .55, 'sine', .11)); if (n && beat % 64 > 15) tone(n, nextT, .42, 'triangle', .16); if (s % 2) tone(100, nextT, .03, 'square', .02); return .3125 * (s % 2 ? .9 : 1.1); }],
  ['Neon coast drive', () => { const R = [45, 41, 36, 43][Math.floor(beat / 16) % 4], s = beat % 16, A = [0, 7, 12, 16, 19, 16, 12, 7]; tone(R + 12 + A[s % 8] + (R === 45 && s % 8 % 4 === 3 ? -1 : 0), nextT, .2, 'sawtooth', .055); tone(R, nextT, .13, 'sawtooth', s % 2 ? .07 : .13); if (s % 4 === 0) { tone(28, nextT, .16, 'sine', .9); tone(40, nextT, .05, 'triangle', .4); } if (s % 8 === 4) { tone(87, nextT, .07, 'square', .05); tone(94, nextT, .05, 'square', .04); } if (s % 2) tone(116, nextT, .025, 'square', .016); if (beat % 128 > 63 && s % 8 === 0) tone(R + 36 + [0, 3, 7, 10][(beat >> 3) % 4], nextT, .7, 'triangle', .13); return .145; }],
  ['Slow chai', () => { const c = [[50, 57, 60, 65], [43, 59, 62, 65], [48, 55, 59, 64], [45, 55, 60, 64]][Math.floor(beat / 8) % 4], s = beat % 8; if (s === 0) c.forEach((m, i) => tone(m, nextT + i * .035, 2, 'sine', i ? .13 : .34)); if (s === 0 || s === 3) tone(33, nextT, .2, 'sine', .55); if (s === 4) { tone(90, nextT, .05, 'square', .03); tone(97, nextT, .04, 'square', .025); } if (s % 2) tone(112, nextT, .02, 'square', .01); const n = [77, 0, 76, 0, 0, 72, 74, 0, 0, 69, 0, 72, 0, 0, 67, 0][beat % 16]; if (n && beat % 32 > 7) tone(n, nextT, .8, 'triangle', .11); return s % 2 ? .34 : .43; }]];
function showFm() { $('fmnow').textContent = radioOn ? `Now playing: ${STATIONS[station][0]}. Original, made in your browser.` : 'The radio is off.'; $('fmstop').textContent = radioOn ? 'Turn off' : 'Turn on'; const c = S.recap || {}, a = $('recap'); a.hidden = !url(c.url); if (!a.hidden) { a.href = url(c.url); a.firstElementChild.textContent = c.label || 'My playlist'; } }
$('fmnext').addEventListener('click', () => { if (radioOn) { station = (station + 1) % STATIONS.length; beat = 0; nextT = ac.currentTime + .1; vol.gain.setValueAtTime(0, ac.currentTime); vol.gain.linearRampToValueAtTime(.22, ac.currentTime + .25); } else radio(true); showFm(); });
$('fmstop').addEventListener('click', () => { radio(); showFm(); }); $('recap').addEventListener('click', () => { if (radioOn) radio(false); });
function radio(v = !radioOn) {
  if (v === radioOn) return; radioOn = v; ufo.heard = 0; q('radio').classList.toggle('on', v); wake();
  if (v) { try { audio(); if (!vol) { vol = ac.createGain(); vol.connect(master); } vol.gain.cancelScheduledValues(ac.currentTime); vol.gain.setValueAtTime(.22, ac.currentTime); nextT = ac.currentTime + .08; clearInterval(timer); timer = setInterval(schedule, 120); schedule(); } catch (e) {} say(hk, line('radio')); mission('radio'); }
  else { clearInterval(timer); if (vol) vol.gain.setTargetAtTime(0, ac.currentTime, .05); if (running && !document.hidden) say(hk, line('quiet')); }
}
document.addEventListener('visibilitychange', () => { if (document.hidden) { radio(false); if (ac) ac.suspend(); } else if (ac && running) ac.resume(); });

/* small sounds */
function sfx(k) { try { if (!ac && k !== 'light') return; audio(); const t = ac.currentTime + .01, p = (f, a, l, ty, v, to) => { const o = ac.createOscillator(), g = ac.createGain(); o.type = ty; o.frequency.setValueAtTime(f, a); if (to) o.frequency.exponentialRampToValueAtTime(to, a + l); g.gain.setValueAtTime(0, a); g.gain.linearRampToValueAtTime(v, a + .01); g.gain.exponentialRampToValueAtTime(.0001, a + l); o.connect(g).connect(master); o.start(a); o.stop(a + l + .02); };
  if (k === 'gem') [76, 83, 88, 95].forEach((m, i) => p(440 * 2 ** ((m - 69) / 12), t + i * .075, .4, 'triangle', .13)); else if (k === 'light') p(520, t, .16, 'square', .06); else if (k === 'go') p(1040, t, .4, 'square', .07); else if (k === 'owl') { p(420, t, .22, 'sine', .16, 380); p(420, t + .34, .5, 'sine', .16, 360); } else if (k === 'land') { p(95, t, .2, 'sine', .4, 40); }
  else if (k === 'car') { const o = ac.createOscillator(), o2 = ac.createOscillator(), g = ac.createGain(), f = ac.createBiquadFilter(), n = ac.createStereoPanner ? ac.createStereoPanner() : ac.createGain(); o.type = o2.type = 'sawtooth'; for (const [x, m] of [[o, 1], [o2, 1.503]]) { x.frequency.setValueAtTime(610 * m, t); x.frequency.setValueAtTime(620 * m, t + .55); x.frequency.exponentialRampToValueAtTime(390 * m, t + .85); x.frequency.linearRampToValueAtTime(350 * m, t + 1.7); } f.type = 'bandpass'; f.frequency.value = 1100; f.Q.value = .5; g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.34, t + .68); g.gain.exponentialRampToValueAtTime(.0001, t + 1.75); if (n.pan) { n.pan.setValueAtTime(-.9 * car.dir, t); n.pan.linearRampToValueAtTime(.9 * car.dir, t + 1.4); } o.connect(f); o2.connect(f); f.connect(g).connect(n).connect(master); for (const x of [o, o2]) { x.start(t); x.stop(t + 1.8); } } } catch (e) {} }

/* the time capsule under the X */
function dig() { if (dug) return; dug = true; armT = .5; if (!reduce) for (let i = 0; i < 14; i++) puff('dust', camp.dx + (Math.random() - .5) * 30 * sc, ground(camp.dx) - 4); say(hk, S.capsule || 'An old time capsule!'); mission('dig'); }

/* things that only turn up now and then */
const carEl = mk('g', {opacity: 0, 'pointer-events': 'none'}, '<path d="M-70-8H-44L-30-22H-8L4-32H16L22-22 58-14 78-10V-5H-70z" fill="#ff4f8b"/><path d="M-74-34H-52V-28H-62L-58-8H-66zM62-6H86V-11H62z" fill="#22e0d6"/><path d="M0-30Q8-40 16-30z" fill="#ffd166"/><path d="M-4-31Q8-44 22-28" stroke="#140c26" stroke-width="3" fill="none"/><g fill="#0c0716"><circle cx="-44" cy="-12" r="13"/><circle cx="48" cy="-12" r="12"/></g><g fill="#ffd166"><circle cx="-44" cy="-12" r="5"/><circle cx="48" cy="-12" r="4.500"/></g><path d="M-84-14H-150M-84-24H-130M-84-6H-170" stroke="#fff4e2" stroke-width="3" stroke-linecap="round" opacity=".6"/>');
const ufoEl = mk('g', {opacity: 0, 'pointer-events': 'none'}, '<path class="beam" d="M-14 8H14L46 190H-46z" fill="#9ff5ee" opacity=".28"/><path d="M-18-4C-18-22 18-22 18-4z" fill="#9ff5ee"/><path d="M-46 2C-46-8 46-8 46 2 46 12-46 12-46 2z" fill="#8a78c9"/><g fill="#ffd166"><circle cx="-28" cy="3" r="3.500"/><circle cx="0" cy="6" r="3.500"/><circle cx="28" cy="3" r="3.500"/></g>');
gActors.append(ufoEl, carEl);
const flakes = Array.from({length: 46}, (_, i) => { const c = mk('circle', {r: 1.400 + (i * 7 % 5) * .55, fill: '#fff', opacity: 0, 'pointer-events': 'none'}); gFx.append(c); return c; });
if (MD >= 1220 && MD <= 1226) E.dX.setAttribute('opacity', 1);
const zoomCar = () => { car.t = 1.5; car.dir = Math.random() < .5 ? 1 : -1; sfx('car'); setTimeout(() => say(dg, line('dogCar')), 900); };
function extras(dt, now) {
  const t = now / 1000, night = root.dataset.theme === 'dark'; owlT -= dt; lowG -= dt; party -= dt; snowT -= dt; const ow = q('owl'); if (ow) { ow.setAttribute('opacity', owlT > 0 ? 1 : 0); }
  // yeti
  if (yeti.t > 0) yeti.t -= dt; else if ((yeti.next -= dt) < 0) { yeti.t = 5; yeti.next = 22 + Math.random() * 14; } yeti.wave -= dt; const y = q('yeti'); if (y) { const up = clamp(Math.min(yeti.t * 1.500, (5 - yeti.t) * 1.500), 0, 1), yx = yeti.x || W * .56, s = .8 * sc; y.setAttribute('opacity', yeti.t > 0 ? 1 : 0); y.style.pointerEvents = yeti.t > 0 ? 'auto' : 'none'; tr(y, `translate(${f1(yx)} ${f1((yeti.y ?? Hh * .36) - 12 * s + (1 - up) * 46 * s)}) scale(${s})`); const a = q('yarm'); a.setAttribute('d', yeti.wave > 0 ? `M15 10Q30 0 ${f1(26 + Math.sin(t * 14) * 7)}-20` : 'M15 10Q22 18 20 28'); }
  // visitors who like the radio
  if (radioOn && night) ufo.heard += dt; if (ufo.heard > 11 && ufo.t <= 0) { ufo.t = 7; ufo.heard = -40; }
  if (ufo.t > 0) { ufo.t -= dt; const u = 7 - ufo.t, x = u < 2 ? lerp(-80, dg.x, u / 2) : u < 5 ? dg.x : lerp(dg.x, W + 120, (u - 5) / 2), beam = u > 2 && u < 5; tr(ufoEl, `translate(${f1(x)} ${f1(dg.y - 215 * sc + Math.sin(t * 3) * 5)}) scale(${sc})`); ufoEl.setAttribute('opacity', 1); ufoEl.firstChild.setAttribute('opacity', beam ? .32 : 0); lift = lerp(lift, beam && u < 4.200 ? 60 * sc : 0, Math.min(1, dt * 3)); if (u > 2.200 && !ufo.said) { ufo.said = true; say(hk, `Hey! Put ${DOG} down!`); gem('ufo'); } if (ufo.t <= 0) { ufo.said = false; ufoEl.setAttribute('opacity', 0); say(dg, 'Woof. | They had biscuits.'); } } else if (lift > .1) lift = lerp(lift, 0, Math.min(1, dt * 5)); else lift = 0;
  // something fast
  if (car.t > 0) { car.t -= raw0(dt); const u = 1 - car.t / 1.500, x = lerp(-180, W + 180, u); tr(carEl, `translate(${f1(car.dir > 0 ? x : W - x)} ${f1(ground(clamp(car.dir > 0 ? x : W - x, 0, W)) + 6)}) scale(${sc * car.dir} ${sc})`); carEl.setAttribute('opacity', car.t > 0 ? 1 : 0); }
  // snow in the last days of December, or by cheat
  const sn = (WINTER || snowT > 0) && !reduce ? (snowT > 0 ? 46 : 30) : 0, sky0 = view.top, fall = Hh * .98 + sky0; flakes.forEach((f, i) => { if (i >= sn) { if (f.v) { f.v = 0; f.setAttribute('opacity', 0); } return; } f.v = 1; const sp = 26 + i * 13 % 34, fy = (t * sp + i * 97) % fall - sky0, fx = ((i * .618 % 1) * W + Math.sin(t * .7 + i) * 26 + W) % W; f.setAttribute('cx', f1(fx)); f.setAttribute('cy', f1(fy)); f.setAttribute('opacity', (.75 * Math.min(1, (Hh * .98 - fy) / 50)).toFixed(2)); });
  if (party > 0 && !reduce && Math.random() < dt * 5) puff('fw', W * Math.random(), Hh * Math.random() * .5, .5);
}
const raw0 = d => d / slow;

/* cheats: some are hidden in the film explorer, next to my favourites */
const CHEATS = {
  PIVOT: () => { gCamp.classList.remove('pivot'); void svg.clientWidth; gCamp.classList.add('pivot'); say(hk, 'Pivot! Pivot! PIVOT!'); },
  WINTER: () => { snowT = 40; if (root.dataset.theme !== 'dark') timeTo(NIGHT); say(hk, 'I was told this was coming.'); },
  BAZINGA: () => { say(hk, 'Bazinga!'); if (!hk.air && !bike.on) { hk.air = true; hk.vy = -900; } show = 1; },
  AALIZWELL: () => { say(hk, 'Hand on heart. All is well.'); happyT = 5; for (let i = 0; i < 10; i++) puff('heart', hk.x + (Math.random() - .5) * 60, hk.y - 90 * sc); },
  ROCKSTAR: () => { station = 1; if (!radioOn) radio(true); party = 12; say(hk, 'Turn it up!'); },
  GRAVITY: () => { lowG = 25; say(hk, 'One small jump for me...'); },
  LIGHTSOUT: () => zoomCar(),
  ZOOMIES: () => { zoom = 6; sleeping = false; say(dg, 'WOOF! | ZOOMIES!'); }
};
let zoom = 0;
$('cheat').addEventListener('submit', e => { e.preventDefault(); const c = $('code').value.toUpperCase().replace(/[^A-Z]/g, '').replace('ALLISWELL', 'AALIZWELL').replace('ALLIZWELL', 'AALIZWELL').replace(DOG.toUpperCase(), 'ZOOMIES'), f = Object.hasOwn(CHEATS, c) && CHEATS[c]; $('cheatmsg').textContent = f ? '' : c ? 'Not a cheat. Try the film explorer, or shout for the dog.' : 'Type a cheat first.'; if (f) { $('code').value = ''; $('code').blur(); openPanel(''); f(); gem('cheat'); } });

/* start lights: five reds, then dark. How quick are you? */
const GM = {on: false, st: '', t0: 0, timer: 0,
  open() { openPanel(''); this.on = true; $('lights').hidden = false; $('hud').hidden = $('util').hidden = true; bub.hidden = true; try { audio(); } catch (e) {} this.run(); },
  close() { clearTimeout(this.timer); this.on = false; $('lights').hidden = true; $('hud').hidden = $('util').hidden = false; },
  text(s, end) { $('lights').querySelector('p').textContent = s; $('lights').querySelector('.btns').hidden = !end; },
  run() { clearTimeout(this.timer); const l = [...$('lights').querySelectorAll('i')]; l.forEach(x => x.classList.remove('on')); this.st = 'arm'; this.text(touchy ? 'Tap when the lights go out' : 'Click or press space when the lights go out'); let i = 0; const next = () => { if (i < 5) { l[i++].classList.add('on'); sfx('light'); this.timer = setTimeout(next, 850); } else this.timer = setTimeout(() => { l.forEach(x => x.classList.remove('on')); this.st = 'go'; this.t0 = performance.now(); }, 200 + Math.random() * 2600); }; this.timer = setTimeout(next, 700); },
  tap() { if (this.st === 'arm') { clearTimeout(this.timer); this.st = 'end'; this.text('Jump start! Wait for the lights to go out.', true); }
    else if (this.st === 'go') { const ms = Math.round(performance.now() - this.t0); this.st = 'end'; sfx('go'); let b = 0; try { b = +localStorage.getItem('lights') || 0; if (!b || ms < b) localStorage.setItem('lights', String(ms)); } catch (e) {} this.text(`${(ms / 1000).toFixed(3)} s. ${ms < 200 ? 'Formula 1 quick. Seriously.' : ms < 250 ? 'That is racing driver territory.' : ms < 330 ? 'Quick! Drivers take about 0.2 s.' : 'Getting there. Drivers take about 0.2 s.'}${b && ms < b ? ' New best!' : b ? ` Best: ${(b / 1000).toFixed(3)} s.` : ''}`, true); showBest(); if (ms < 400) mission('lights'); if (ms < 250) { gem('car'); setTimeout(zoomCar, 500); } } } };
const showBest = () => { let b = 0; try { b = +localStorage.getItem('lights') || 0; } catch (e) {} if (b) $('lbest').textContent = `Your best: ${(b / 1000).toFixed(3)} s. Can you beat it?`; }; showBest();
const lightsOpen = () => GM.open(); $('golights').addEventListener('click', lightsOpen); $('lights').addEventListener('pointerdown', e => { if (!e.target.closest('button')) { e.preventDefault(); GM.tap(); } }); $('again').addEventListener('click', () => GM.run()); $('lclose').addEventListener('click', () => GM.close());

/* full screen: only the camp. Cosy mode lives in cosy.js */
function playMode(v) {
  if (v === root.classList.contains('play')) return; openPanel(''); if (GM.on) GM.close(); root.classList.toggle('play', v); $('vbtn').setAttribute('aria-label', v ? 'Leave full screen' : 'Full screen'); $('obj').hidden = !v; objective(); if (bike.on) ride(false); stand();
  try { if (v) { const f = root.requestFullscreen || root.webkitRequestFullscreen; if (f && !document.fullscreenElement) Promise.resolve(f.call(root)).catch(() => {}); } else if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); } catch (e) {}
  history.replaceState(null, '', v ? '#play' : location.pathname + location.search); if (!v) scrollTo(0, 0);
}
/* what to try next, in the corner */
let objI = 0; function objective() { const left = GOALS.filter(g => !done.includes(g[0])), gl = GEMS.filter(g => !gems.includes(g[0])); const o = left.length ? ['Try this', left[objI % left.length][1]] : gl.length ? ['Hidden gem', gl[objI % gl.length][1]] : ['All done', 'The camp is yours']; $('obj').children[0].textContent = o[0]; $('obj').children[1].textContent = o[1]; $('obj').children[2].firstChild.style.width = Math.round(100 * (done.length + gems.length) / (GOALS.length + GEMS.length)) + '%'; }
$('obj').addEventListener('click', () => { objI++; objective(); });
$('goplay').addEventListener('click', () => playMode(true)); $('gocosy').addEventListener('click', () => { openPanel(''); need('cosy').then(() => window.COSY.open(), late); });
$('vbtn').addEventListener('click', () => { if (root.classList.contains('play')) playMode(false); else openPanel(openP === 'vpanel' ? '' : 'vpanel'); });
let wasFull = false; document.addEventListener('fullscreenchange', () => { const f = !!document.fullscreenElement; if (wasFull && !f && !paused) playMode(false); wasFull = f; });
addEventListener('keydown', e => { if (e.key === 'Escape' && !paused) { if (openP) openPanel(''); else if (GM.on) GM.close(); else playMode(false); } });
/* cosy mode and the ride borrow the cast, and the camp rests meanwhile */
let paused = false, inView = true;
function setRun(v) { if (v && !running) { running = true; last = 0; if (ac) ac.resume(); requestAnimationFrame(loop); } else if (!v && running) { running = false; keys.l = keys.r = false; radio(false); if (ac) ac.suspend(); } }
const got = {}, VER = ((document.currentScript || {}).src || '').split('?')[1];
const fetchJs = n => got[n] = got[n] || new Promise((ok, no) => { const s = document.createElement('script'); s.src = `assets/${n}.js${VER ? '?' + VER : ''}`; s.onload = ok; s.onerror = () => { delete got[n]; s.remove(); no(new Error(n)); }; document.head.append(s); });
const need = n => n === 'cosy' ? fetchJs('cosy') : fetchJs('cosy').then(() => fetchJs(n)), late = () => toast('That did not load', 'Check your connection and try again');   // the ride and the surprise borrow the cast from cosy.js
window.CAMP = {HIKER, DOG: DOGSVG, BIKE: BIKESVG, name: DOG, site: S, pause(v) { paused = v; if (v) { openPanel(''); if (bike.on) ride(false); } setRun(!v && inView); }};

/* ---------- main loop ---------- */
let last = 0, running = true;
const swing = (p, k) => [-30 * k * Math.sin(p), 8 + 52 * k * Math.max(0, Math.cos(p))]; // thigh, knee
/* one bad frame must never stop the camp */
function loop(now) { if (!running) return; requestAnimationFrame(loop); try { step(now); } catch (e) { if (!loop.told) { loop.told = true; console.error(e); } } }
function step(now) {
  const raw = Math.min(.05, (now - (last || now)) / 1000); last = now; slow = lerp(slow, flipS.on ? .6 : 1, Math.min(1, raw * 9)); const dt = raw * slow;
  if (!running) return; if (!W) layout();
  idle += dt; greetCd -= dt; bubT -= dt; armT -= dt; waveT -= dt; shakeT -= dt; happyT -= dt; cool -= dt; blink -= dt; if (blink < -3.500) blink = .14;
  if (bubT <= 0 && !bub.hidden) bub.hidden = true; chatter(dt);

  /* stick */
  if (stick.state === 'fly') { stick.t += dt / stick.dur; const u = Math.min(1, stick.t);
    stick.x = lerp(stick.sx, stick.tx, u); stick.y = lerp(stick.sy, stick.ty, u) - Math.sin(Math.PI * u) * Math.min(150, 60 + Math.abs(stick.tx - stick.sx) * .25); stick.rot += dt * 720; if (u >= 1) { stick.state = 'ground'; stick.rot = 8; dg.goal = null; } }
  if (stick.state === 'dropped') { stick.fade += dt; if (stick.fade > 1.6) { stick.state = 'none'; stickEl.setAttribute('opacity', 0); } else stickEl.setAttribute('opacity', (1 - Math.max(0, stick.fade - 1) / .6).toFixed(2)); }
  E.dK.setAttribute('opacity', stick.state === 'carried' ? 1 : 0); if (stick.state === 'carried') stickEl.setAttribute('opacity', 0);
  else if (stick.state !== 'none') tr(stickEl, `translate(${f1(stick.x)} ${f1(stick.y)}) rotate(${stick.rot.toFixed(0)}) scale(${sc})`);

  /* hiker: keys, walking to a point, sitting by the fire */
  const kd = (keys.r ? 1 : 0) - (keys.l ? 1 : 0); keys.t = kd ? keys.t + dt : 0;
  if (kd && !hk.held && !hk.air) { hk.speed = bike.on ? Math.min(470, 200 + keys.t * 420) : keys.t > .7 ? 270 : 135; hk.target = clamp(hk.x + kd * 40, bike.on ? 52 * sc : 34, W - (bike.on ? 52 * sc : 34)); }
  else if (!kd && hk.target !== null && !hk.held) { hk.speed = bike.on ? 380 : Math.abs(hk.target - hk.x) > 260 ? 250 : 125; if (hk.wasKey) hk.target = null; }
  hk.wasKey = !!kd; if (wantRide && hk.target === null && !hk.air && !hk.held) { wantRide = false; if (Math.abs(hk.x - bike.x) < 6) ride(true); }
  if (wantSit && hk.target === null && !hk.air && !hk.held) { wantSit = false; if (Math.abs(hk.x - camp.lx) < 12) { sitting = true; hk.face = -1; say(hk, line('sit')); } }
  sit = lerp(sit, sitting ? 1 : 0, reduce ? 1 : Math.min(1, dt * 9));

  /* dog brain */
  const M0 = 54 * sc;
  if (!dg.held && !dg.air) {
    if (dogMode === 'fetch' && stick.state === 'ground') { const d = stick.x >= dg.x ? 1 : -1; if (dg.goal === null) dg.goal = clamp(stick.x - M0 * d, 24, W - 24); dg.target = dg.goal; dg.speed = 330; if (Math.abs(dg.x - dg.goal) < 5) { dg.face = stick.x >= dg.x ? 1 : -1; stick.state = 'carried'; dogMode = 'return'; dg.target = null; } }
    else if (dogMode === 'fetch' && stick.state === 'fly') { dg.target = clamp(stick.tx - M0 * (stick.tx >= dg.x ? 1 : -1), 24, W - 24); dg.speed = 290; }
    else if (dogMode === 'return') { const side = dg.x < hk.x ? -1 : 1, g = clamp(hk.x + side * 72 * sc, 24, W - 24); dg.target = g; dg.speed = 250;
      if (!hk.air && !hk.held && Math.abs(dg.x - g) < 5) { dg.face = -side; dg.target = null; stick.state = 'dropped'; stick.x = dg.x + M0 * dg.face; stick.y = ground(stick.x) - 2; stick.rot = 4; stick.fade = 0; stickEl.setAttribute('opacity', 1); dogMode = 'follow'; fetched++; happyT = 2.4; hk.face = side;
        say(hk, fetched % 5 === 0 ? `${fetched} sticks. ${DOG} could do this all day.` : line('praise')); mission('fetch'); } }
    else if (zoom > 0) { zoom -= dt; dg.speed = 420; if (dg.target === null) dg.target = dg.x < W / 2 ? W - 60 : 60; }
    else if (dogMode === 'follow') { const want = clamp(sitting ? camp.lx + 62 * sc : hk.x - 82 * hk.face * sc, 74 * sc, W - 34), far = Math.abs(dg.x - want); dg.speed = hk.moving && hk.speed > 200 ? 285 : 180;
      if (!hk.air && !hk.held && far > (hk.moving ? 14 : 52 * sc) && !sleeping) dg.target = want; }
    if (dogMode === 'follow' && !dg.moving && idle > (sitting ? 14 : 20) && !chat.length && !sleeping && dg.target === null) sleeping = true;
  }

  /* physics + walking */
  for (const a of [hk, dg]) { a.moving = false; a.t += dt;
    if (a.held) a.phase += dt * 18;
    else if (a.air) { a.vy += (lowG > 0 ? 900 : 2000) * dt; a.x += a.vx * dt; a.y += a.vy * dt; const ed = a === hk && bike.on ? 52 * sc : 24; if (a.x < ed || a.x > W - ed) { a.x = clamp(a.x, ed, W - ed); a.vx *= bike.on && a === hk ? 0 : -.5; }
      const g = ground(a.x); if (a.y >= g && a.vy > 0) { a.y = g; const imp = a.vy; if (imp > 760 && !reduce && !(a === hk && bike.on)) { a.vy = -imp * .32; a.vx *= .55; } else { a.air = false; a.vx = a.vy = 0; } land(a, imp); } }
    else { if (a.target !== null) { const d = a.target - a.x; if (Math.abs(d) < 2 || reduce) { a.x = a.target; a.target = null; } else { const s = Math.sign(d) * Math.min(Math.abs(d), a.speed * dt); a.x += s; a.face = Math.sign(d); a.moving = true; a.phase += Math.abs(s) / sc * (a.kind === 'd' ? .1 : .068) * (a.speed > 200 ? .8 : 1);
        if (!reduce && a.speed > 240 && Math.random() < dt * 9) puff('dust', a.x - a.face * 14 * sc, a.y - 2); } }
      else if (P.seen && !(a === hk && sitting)) { if (P.x > a.x + 20) a.face = 1; else if (P.x < a.x - 20) a.face = -1; }
      a.y = ground(a.x); }
    a.run = lerp(a.run, a.moving ? (a.speed > 200 ? 1 : .5) : 0, Math.min(1, dt * 10)); }

  /* stunts */
  if (flipS.on) flipS.a = Math.min(360, flipS.a + flipS.rate * dt);
  if (wh.hold && bike.on && !hk.air) { if (hk.moving && hk.speed > 150) { wh.t += dt; if (wh.t > 2) mission('wheelie'); } else if (!hk.moving) { wh.burn += dt; bike.rot += dt * 1500; if (!reduce && Math.random() < dt * 40) puff('dust', bike.x - 34 * bike.face * sc, hk.y - 6 - Math.random() * 10); } }
  else if (!hk.air || !bike.on) { if (wh.t > .8) { stunt('Wheelie', Math.round(wh.t * 10) * 10); say(hk, line('wheelie')); } else if (wh.burn > 1) say(hk, line('burnout')); wh.t = wh.burn = 0; }

  /* bike: follows the rider, tilts with the ground, lifts its nose when it sets off */
  if (bike.on) { const d = hk.x - bike.x; bike.x = hk.x; bike.face = hk.face; bike.rot += Math.abs(d) / sc * 4.1; bike.dist += Math.abs(d); if (bike.dist > Math.min(420, W * .5)) mission('ride'); if (!reduce && hk.moving && Math.random() < dt * 14) puff('dust', hk.x - 40 * hk.face * sc, hk.y - 6); }
  if (eng && eng.on) eng.set(bike.on && hk.moving ? hk.speed : 0, bike.on && (hk.air || wh.burn > 0), bike.x / W * 2 - 1);
  const by = bike.on ? hk.y : ground(bike.x) + 2, slope = Math.atan2(ground(bike.x + 12) - ground(bike.x - 12), 24) * R2D * bike.face;
  bike.tilt = lerp(bike.tilt, hk.air && bike.on ? -16 : wh.hold && bike.on && hk.moving && hk.speed > 150 ? slope - 37 + Math.sin(wh.t * 5) * 4 : bike.on && hk.moving && keys.t > 0 && keys.t < .5 ? slope - 15 : slope, Math.min(1, dt * 9)); const bob = bike.on && hk.moving && !reduce ? Math.sin(now / 38) * .7 : 0;
  tr(bikeEl, `translate(${f1(bike.x)} ${f1(by)})`); const flipR = flipS.on ? `rotate(${f1(-flipS.a * flipS.dir)} 0 -36) ` : ''; tr(bikeEl.querySelector('.b'), `scale(${bike.face * sc} ${sc}) ${flipR}rotate(${f1(bike.tilt)} -29 -14) translate(0 ${f1(bob)})`); tr(bikeEl.querySelector('.sh'), `translate(0 ${f1(ground(bike.x) - by + 2)}) scale(${(sc * 1.5).toFixed(2)} ${sc})`);
  tr(E.w1, `translate(-29 -14) rotate(${f1(bike.rot)})`); tr(E.w2, `translate(29 -14) rotate(${f1(bike.rot)})`);
  bikeEl.classList.toggle('riding', bike.on);
  dance = lerp(dance, (radioOn || party > 0) && !bike.on && !sitting && !hk.moving && !hk.air && !hk.held && !reduce ? 1 : 0, Math.min(1, dt * 5));

  /* hiker pose */
  const flail = hk.held || (hk.air && !bike.on && Math.abs(hk.vy) > 700), hx = hk.x + 6 * hk.face * sc, hy = hk.y - (117 - sit * 34) * sc, dH = Math.hypot(P.x - hx, P.y - hy);
  if (dH < 120 && !hk.held && !hk.air && !hk.moving && !bike.on && dance < .2 && !marsh) { waveT = Math.max(waveT, .3); if (greetCd <= 0 && bub.hidden) { say(hk, line('hello')); greetCd = 12; } }
  const k = .75 + hk.run * .55, br = Math.sin(hk.t * 2.200); let L1, L2, A1, A2, e1 = -14, e2 = -14, lean = hk.run * 9;
  if (flail) { const s = Math.sin(hk.t * 15) * 26; L1 = [s, 30]; L2 = [-s, 40]; A1 = -130 + s; A2 = -110 - s; e1 = e2 = -35; }
  else if (hk.air) { L1 = [-48, 70]; L2 = [6, 45]; A1 = -70; A2 = 40; e1 = e2 = -50; }
  else if (hk.moving) { L1 = swing(hk.phase, k); L2 = swing(hk.phase + Math.PI, k); A1 = 34 * k * Math.sin(hk.phase); A2 = -A1; e1 = e2 = -20 - hk.run * 60; }
  else { L1 = [-5, 5]; L2 = [7, 3]; A1 = 6 + br * 1.500; A2 = -4 - br * 1.500; }
  if (dance > .01) { const b = hk.t * 4.8, s = Math.sin(b); L1 = [lerp(L1[0], -12 - s * 10, dance), lerp(L1[1], 20 + s * 14, dance)]; L2 = [lerp(L2[0], -2 - s * 8, dance), lerp(L2[1], 18 - s * 14, dance)]; A1 = lerp(A1, -58 + s * 34, dance); A2 = lerp(A2, -62 - s * 34, dance); e1 = lerp(e1, -70, dance); e2 = lerp(e2, -72, dance); lean += Math.sin(b / 2) * 8 * dance; }
  if (bike.on) { L1 = [-62, 78]; L2 = [-56, 74]; A1 = -54; A2 = -48; e1 = e2 = -14; lean = hk.moving ? 12 : 4; }
  if (marsh > 0) { A1 = -64; e1 = -10; }
  if (sit > .01) { L1 = [lerp(L1[0], -84, sit), lerp(L1[1], 72, sit)]; L2 = [lerp(L2[0], -72, sit), lerp(L2[1], 78, sit)]; A1 = lerp(A1, -52, sit); A2 = lerp(A2, -44, sit); e1 = lerp(e1, -28, sit); e2 = lerp(e2, -40, sit); }
  if (armT > 0) { A1 = armT > .3 ? 150 : -80; e1 = armT > .3 ? -70 : -5; } else if (waveT > 0 && !flail && !hk.air) { A1 = -106; e1 = -52 + (reduce ? 0 : Math.sin(hk.t * 11) * 24); }
  const depth = l => 28 * Math.cos(rad(l[0])) + 30.500 * Math.cos(rad(l[0] + l[1])), drop = bike.on ? 22 + bob : hk.air || hk.held ? 0 : lerp(58.500 - Math.max(depth(L1), depth(L2)), 39, sit);
  joint('hL1', -3, -58, L1[0], 28, L1[1]); joint('hL2', 4, -58, L2[0], 28, L2[1]); joint('hA1', -3, -93, A1 - lean * .5, 20, e1); joint('hA2', 6, -93, A2 - lean * .5, 20, e2);
  let lx = (P.x - hx) * hk.face, ly = P.y - hy; if (!P.seen || hk.moving) { lx = 90; ly = 0; }
  tr(E.hT, `rotate(${f1(lean * .5 - sit * -4)} 0 -58) translate(0 ${f1(br * .5)})`);
  tr(E.hH, `translate(${f1(lean * .35 + sit * 3)} ${f1(br * .7)}) rotate(${f1(flail ? Math.sin(hk.t * 9) * 12 : clamp(Math.atan2(ly, Math.max(lx, 24)) * R2D * .55, -24, 18))} 1 -98)`);
  tr(E.hP, `translate(${clamp(lx / 90, -1.300, 1).toFixed(2)} ${clamp(ly / 90, -1.300, 1.300).toFixed(2)})`); tr(E.hE, blink > 0 ? 'translate(0 -106) scale(1 .1)' : '');
  tr(E.hW, flail ? 'translate(0 -2.500)' : waveT > 0 ? 'translate(0 -1.200)' : ''); E.hM.setAttribute('d', flail ? 'M10-107.500Q12.500-103 14.500-107.500z' : waveT > 0 || happyT > 0 || cool > 0 ? 'M8.500-107.500Q12-103.500 15-108' : 'M9-106.500Q12-105 14.500-107');
  hk.shade = lerp(hk.shade || 0, cool > 0 ? 1 : 0, Math.min(1, dt * 9)); tr(E.hS, `translate(${f1((1 - hk.shade) * -2)} ${f1((1 - hk.shade) * -12)}) rotate(${f1((1 - hk.shade) * -8)} 4 -118)`);
  tr(hk.b, `scale(${hk.face * sc} ${sc})${bike.on ? ` ${flipR}rotate(${f1(bike.tilt)} -29 -14) translate(-14 0)` : ''} translate(0 ${f1(drop)})`);

  /* dog pose */
  const dx0 = dg.x + 40 * dg.face * sc, dy0 = dg.y - 56 * sc, dD = Math.hypot(P.x - dx0, P.y - dy0);
  if (dD < 60 && !dg.held && !dg.moving) { petT += dt; sleeping = false; if (petT > .5) { heartT -= dt; if (heartT <= 0 && !reduce) { puff('heart', dx0, dy0 - 16 * sc); heartT = .3; } if (petT - dt <= .5) { say(dg, line('dogPet')); mission('pet'); } } } else petT = 0;
  const happy = petT > .3 || happyT > 0 || radioOn || dogMode !== 'follow', close = dD < 190, dk = .8 + dg.run * .5;
  let wag = reduce ? 0 : sleeping ? Math.sin(dg.t * 1.5) * 3 : Math.sin(dg.t * (happy ? 24 : close ? 13 : 5)) * (happy ? 24 : close ? 15 : 7), g = [0, 0, 0, 0], n = [0, 0, 0, 0], dy = 0;
  if (dg.held || dg.air) { const s = Math.sin(dg.t * 22) * (dg.held ? 26 : 8); g = [-38 + s, -30 - s, 36 - s, 30 + s]; n = [20, 20, -16, -16]; wag = 30; }
  else if (dg.moving) { const r = dg.speed > 240, off = r ? [0, .7, Math.PI, Math.PI + .7] : [0, Math.PI, Math.PI, 0]; g = off.map(o => -34 * dk * Math.sin(dg.phase + o)); n = off.map((o, i) => (i < 2 ? 1 : .6) * 44 * dk * Math.max(0, Math.cos(dg.phase + o))); dy = r ? -Math.abs(Math.sin(dg.phase)) * 5 : 0; tilt = r ? Math.sin(dg.phase) * 5 : 0; }
  else { tilt = lerp(tilt, radioOn && !sleeping && !reduce ? Math.sin(dg.t * 9.6) * 5 : 0, .2); if (radioOn && !sleeping && !reduce) dy = -Math.abs(Math.sin(dg.t * 4.8)) * 5; }
  dg.lie = lerp(dg.lie || 0, sleeping ? 1 : 0, Math.min(1, dt * 7)); const li = dg.lie;
  if (li > .01) { g = [lerp(g[0], -76, li), lerp(g[1], -70, li), lerp(g[2], -58, li), lerp(g[3], -50, li)]; n = [lerp(n[0], -8, li), lerp(n[1], -10, li), lerp(n[2], -26, li), lerp(n[3], -30, li)]; dy = 17 * li; tilt = 0; zT -= dt; if (sleeping && zT <= 0 && !reduce) { puff('z', dx0, dg.y - 48 * sc); zT = 1.200; } }
  joint('dL1', 21, -25, g[0], 13, n[0]); joint('dL3', 26, -25, g[1], 13, n[1]); joint('dL2', -23, -25, g[2], 13, n[2]); joint('dL4', -17, -25, g[3], 13, n[3]);
  tr(E.dT, `translate(-28 -37) rotate(${f1((dg.moving ? 22 : 0) + wag - li * 46)})`);
  let ex = (P.x - dx0) * dg.face, ey = P.y - dy0; if (!P.seen || dg.moving) { ex = 90; ey = 0; }
  const da = sleeping ? 26 : dg.held ? -14 : clamp(Math.atan2(ey, Math.max(ex, 24)) * R2D * .5, -28, 22) + (shakeT > 0 ? Math.sin(shakeT * 60) * 13 : 0);
  dg.ha = lerp(dg.ha || 0, da, Math.min(1, dt * 14)); tr(E.dH, `translate(0 ${f1(li * 5)}) rotate(${f1(dg.ha)} 27 -46)`);
  tr(E.dP, `translate(${clamp(ex / 90, -1, .9).toFixed(2)} ${clamp(ey / 90, -1, 1).toFixed(2)})`); tr(E.dE, li > .5 || (blink > 0 && !happy) ? 'translate(0 -51) scale(1 .12)' : '');
  const ear = (dg.held || dg.air ? -clamp(dg.vy / 12, -30, 60) - 20 : 0) + (dg.moving ? -14 * dg.run * 2 + Math.sin(dg.phase * 2) * 10 : close && !sleeping ? -16 : 0); dg.ear = lerp(dg.ear || 0, ear, Math.min(1, dt * 12)); tr(E.dR, `translate(28 -64) rotate(${f1(-dg.ear)})`);
  E.dG.setAttribute('opacity', (happy || dg.moving) && !sleeping && stick.state !== 'carried' ? 1 : 0);
  tr(dg.b, `scale(${dg.face * sc} ${sc}) translate(0 ${f1(dy)}) rotate(${f1(tilt)} 0 -30)`);
  for (const a of [hk, dg]) { tr(a.el, `translate(${f1(a.x)} ${f1(a.y - (a === dg ? lift : 0))})`); const h = ground(a.x) - a.y, s = clamp(1 - h / 260, .25, 1) * sc; tr(a.sh, `translate(0 ${f1(h + 2)}) scale(${(s * (a === dg ? 1.250 : 1)).toFixed(2)} ${s.toFixed(2)})`); }
  shakeK = Math.max(0, shakeK - raw * 3.500); svg.style.transform = shakeK > .02 ? `translate(${f1(Math.sin(now / 17) * 5 * shakeK)}px,${f1(Math.cos(now / 13) * 6 * shakeK)}px)` : '';

  /* scenery, fire, particles, prompts */
  if (!reduce) { par += ((P.seen ? clamp(P.x / W - .5, -.5, .5) : 0) - par) * Math.min(1, dt * 3); if (gFar) { tr(gFar, `translate(${(par * -14).toFixed(2)} 0)`); tr(gMid, `translate(${(par * -30).toFixed(2)} 0)`); } }
  skyStep(raw, now);
  moveFire(dt, now); skyLife(dt, now); extras(dt, now);
  if (sitting && marsh > 0) { marsh += dt * (.7 + fuel); const hx1 = hk.x - 30 * sc, hy1 = hk.y - 52 * sc, mx = camp.fx + 13 * camp.s, my = camp.fy - 46 * camp.s, c = marsh < 3 ? [255, 246, 230] : marsh < 7 ? [240, 178, 84] : [46, 28, 30], [ln, mm] = marshEl.children;
    ln.setAttribute('d', `M${f1(hx1)} ${f1(hy1)}L${f1(mx)} ${f1(my)}`); tr(mm, `translate(${f1(mx)} ${f1(my)}) rotate(20) scale(${sc})`); marsh > 7.2 && !reduce && Math.random() < dt * 9 && puff('spark', mx, my); marsh0 = marsh0.map((v, i) => lerp(v, c[i], Math.min(1, dt * 2.5))); mm.setAttribute('fill', `rgb(${marsh0.map(Math.round)})`); marshEl.setAttribute('opacity', 1); }
  else { marsh = 0; marsh0 = [255, 246, 230]; marshEl.setAttribute('opacity', 0); }
  if (radioOn && !reduce && Math.random() < dt * 1.6) puff('note', camp.rx + (Math.random() - .5) * 24 * sc, ground(camp.rx) - 38 * sc);
  if (show > 0) { show -= dt; showT -= dt; if (showT <= 0) { showT = .45; const x = W * (.15 + Math.random() * .7), y = Hh * (.08 + Math.random() * .3); for (let i = 0; i < (reduce ? 0 : 34); i++) puff('fw', x, y, 1.1); } }
  mark = Math.max(0, mark - dt * 1.800); markEl.setAttribute('opacity', mark.toFixed(2)); markEl.setAttribute('rx', f1(8 + (1 - mark) * 26)); markEl.setAttribute('ry', f1(3 + (1 - mark) * 7));
  for (let i = parts.length - 1; i >= 0; i--) { const p = parts[i]; p.life += dt; if (p.kind === 'fw') { p.vx *= 1 - dt * 1.4; p.vy = p.vy * (1 - dt * 1.4) + 60 * dt; } if (p.kind === 'spark') { p.vx += (Math.sin(p.life * 9 + p.sd) * 90 + wind * 160) * dt; p.vy += 26 * dt; } p.x += p.vx * dt; p.y += p.vy * dt;
    if (p.life > p.max) { p.el.remove(); parts.splice(i, 1); continue; }
    tr(p.el, `translate(${f1(p.x)} ${f1(p.y)}) scale(${(1 + p.life * (p.kind === 'dust' ? 2 : .4)).toFixed(2)})`); p.el.setAttribute('opacity', ((1 - p.life / p.max) * (p.kind === 'dust' ? .45 : 1)).toFixed(2)); }
  placeBubble(); prompt();
}
const ro = new ResizeObserver(() => layout()); ro.observe(svg);
const io = new IntersectionObserver(es => { inView = es[0].isIntersecting; setRun(inView && !paused); }); io.observe(box);
layout(); requestAnimationFrame(loop);
if (location.hash === '#play') playMode(true);

/* ---------- the big extras load when someone asks for them ----------
   Each one opens itself if its address is in the link, such as /#ride. */
if (/^#(cosy|display|sleep)/.test(location.hash)) need('cosy'); else if (location.hash === '#ride') need('ride'); else if (location.hash === '#bravo') need('party');
document.addEventListener('click', e => { if (!window.RIDE && e.target.closest?.('a[href="#ride"], [data-ride]')) { e.preventDefault(); need('ride').then(() => window.RIDE.open(), late); } });
for (const ev of ['pointerover', 'focusin', 'touchstart']) document.addEventListener(ev, e => { const t = e.target.closest?.('a[href="#ride"], [data-ride], #gocosy, #vbtn'); if (t) need(t.id === 'gocosy' ? 'cosy' : 'ride').catch(() => {}); }, {passive: true});
const greeting = () => { let seen = false; try { seen = !!localStorage.getItem('met'); localStorage.setItem('met', '1'); } catch (e) {} const h = new Date().getHours(); return line(h < 5 && Math.random() < .6 ? 'late' : seen ? 'back' : 'hello') || QUIPS[0]; };
setTimeout(() => { if (bub.hidden && !drag) { say(hk, greeting()); waveT = 2; greetCd = 12; } }, 900);
})();
