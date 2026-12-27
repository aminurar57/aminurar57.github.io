/* © 2026 Aminur (github.com/aminurar57). All rights reserved. See LICENSE. */
/* page.js: everything on the home page that isn't the camp. It turns content.js into sections, and runs the menu, the progress line and day and night. */
(() => {
'use strict';
if (!window.PAGE) {   // content.js has a typing mistake, so say hello anyway
  document.getElementById('main').innerHTML = '<section class="light"><div class="in"><h1>Aminur</h1><p class="sub">The camp is being tidied up. It should be back shortly.</p><p><a class="btn solid" href="https://www.linkedin.com/in/aminurar57/">LinkedIn</a> <a class="btn" href="explorer/">Film and Series Explorer</a> <a class="btn" href="loud/">Loud Colours</a> <a class="btn" href="drive/">Loud Miles</a></p></div></section>'; document.getElementById('nav').hidden = true;
  console.error('content.js did not load. The line above this one shows where the mistake is: usually a missing comma or quote.'); return;
}
const {S, L, $, esc, url, tgt, btn, ym, set, txt, MON, root, reduce} = window.PAGE;

/* ---------- content ---------- */
const tags = p => (p.stack || []).length ? `<ul class="tags">${p.stack.map(t => `<li>${esc(t)}</li>`).join('')}</ul>` : '';
const PV = window.PREVIEW;
const PR = S.projects || [];
const lines = (n, k) => { const o = []; for (const w of n.split(' ')) { const l = o.length - 1; if (l >= 0 && (o[l] + ' ' + w).length * 7.9 < k * 1.8) o[l] += ' ' + w; else o.push(w); } return o; };
/* Each project is one big picture with the words on it. The pictures come from the project itself, and pressing one opens the project right there.
   They are fetched when the card comes near, one after another. */
const tall = matchMedia('(max-aspect-ratio: 1/1)').matches ? 'tall' : 'wide', LIVE = PR.filter(p => p.status !== 'soon'), LATER = PR.filter(p => p.status === 'soon');
const bubbles = p => `<div class="mini" data-go="${url(p.demo)}"><svg viewBox="0 0 ${PV.w} ${PV.h}" role="group" aria-label="A few titles from the explorer">${PV.b.map(([n, id, g, r, x, y, k, f]) => { const w = lines(n, f ? k : k - 5), top = f === 2, q = k * .72; return `<a href="explorer/#${id}" aria-label="${esc(n)}${top ? '' : '.'} ${top ? 'My all-time favourite' : f ? 'One of my favourites' : 'Try next'}"><g class="pb g${g}${top ? ' top' : ''}">${top ? `<circle class="halo" cx="${x}" cy="${y}" r="${k + 5}"/>` : f ? '' : `<circle class="ring" cx="${x}" cy="${y}" r="${k}"/>`}<circle class="fill" cx="${x}" cy="${y}" r="${f ? k : k - 5}"/>${top ? `<text class="big" x="${x}" y="${y + 1}">${esc(n)} </text><text class="all" x="${x}" y="${y + 21}">My all-time </text><text class="all" x="${x}" y="${y + 38}">favourite</text>` : w.map((s, i) => `<text x="${x}" y="${y + (i - (w.length - 1) / 2) * 16 + 5}">${esc(s)} </text>`).join('')}${f ? `<g transform="translate(${top ? x : x + q} ${top ? y - 34 : y - q}) scale(${top ? 1.5 : 1})">${top ? '' : '<circle r="11" fill="#170d2b"/>'}<path class="st" d="M0-7.500 2.200-2.600 7.500-2.100 3.500 1.400 4.700 6.600 0 3.800-4.700 6.600-3.500 1.400-7.500-2.100-2.200-2.600z"/></g>` : ''}</g></a>`; }).join('')}</svg></div>`;
const more = p => p.learned || (p.stack || []).length || p.post || p.repo;
set('proj', '<div class="deck">' + LIVE.map((p, i) => `<i class="mark"></i><article class="pj${p.mini && PV ? ' dots' : ''}" aria-labelledby="pj${i}">
    ${p.mini === 'bubbles' && PV ? bubbles(p) : `<a class="art" data-go="${url(p.demo)}" href="${url(p.demo)}" tabindex="-1" aria-hidden="true">${(p.looks || []).map(([n, f], k) => `<img alt="" decoding="async" data-src="${esc(url(f))}-${tall}.webp"${k ? '' : ' class="on"'}>`).join('')}</a>`}
    <div class="say"><div class="front1"><p class="st1">${esc(p.stage)}</p><h3 id="pj${i}">${esc(p.name)}</h3><p>${esc(p.short || p.what)}</p>
      <div class="btns">${btn(p.go || 'Try it', p.demo, 'btn go')}${more(p) ? `<button type="button" class="btn how1" aria-expanded="false" aria-controls="pm${i}">How it’s made</button>` : ''}</div></div>
      <div class="made" id="pm${i}" hidden><h3>${esc(p.name)}</h3><p>${esc(p.what)}</p>${p.learned ? `<p><strong>What I learned:</strong> ${esc(p.learned)}</p>` : ''}${tags(p)}<div class="btns">${btn('How it works', p.post)}${btn('Code', p.repo)}<button type="button" class="btn back1">Back</button></div></div></div>
    ${p.looks ? `<div class="doors" role="group" aria-label="Where to start">${p.looks.map(([n], k) => `<button type="button" aria-pressed="${!k}"><span>${esc(n)}</span></button>`).join('')}</div>` : ''}</article>`).join('') + '</div>' + LATER.map(p => `<p class="later"><b>${esc(p.name)}</b> ${esc(p.what)}</p>`).join(''));
/* the living part: pictures take turns while you look, and the way in follows the picture */
[...document.querySelectorAll('.pj')].forEach((card, i) => {
  card.style.setProperty('--i', i); card.previousElementSibling.style.setProperty('view-timeline-name', '--p' + i); if (i < LIVE.length - 1) card.style.setProperty('animation-timeline', '--p' + (i + 1));
  const p = LIVE[i], how = card.querySelector('.how1'), made = card.querySelector('.made'), face = card.querySelector('.front1'); const flipTo = v => { card.classList.toggle('open', v); made.hidden = !v; face.inert = v; how.setAttribute('aria-expanded', String(v)); (v ? card.querySelector('.back1') : how).focus({preventScroll: true}); };
  if (how) { how.addEventListener('click', () => flipTo(true)); card.querySelector('.back1').addEventListener('click', () => flipTo(false)); card.addEventListener('keydown', e => { if (e.key === 'Escape' && card.classList.contains('open')) flipTo(false); }); }
  const pics = [...card.querySelectorAll('.art img')], doors = [...card.querySelectorAll('.doors button')], ways = card.querySelectorAll(`.art, .go`); let now = 0, near = false, timer = 0, touched = false;
  const bring = k => { const m = pics[k]; if (!m || m.src) return m?.decode?.().catch(() => {}) || Promise.resolve(); m.src = m.dataset.src; return m.decode().catch(() => {}); };
  const turn = k => { clearTimeout(timer); bring(k).then(() => { if (!pics.length) return; now = k; pics.forEach((m, j) => m.classList.toggle('on', j === k)); doors.forEach((b, j) => b.setAttribute('aria-pressed', String(j === k))); for (const a of ways) a.href = p.demo + p.looks[k][2]; bring((k + 1) % pics.length); plan(); }); };
  const plan = () => { clearTimeout(timer); card.classList.toggle('live', near && !touched && !reduce); if (near && !touched && !reduce && pics.length > 1) timer = setTimeout(() => turn((now + 1) % pics.length), 6500); };
  doors.forEach((b, k) => b.addEventListener('click', () => { touched = true; turn(k); }));
  if (pics.length) { new IntersectionObserver((es, o) => { if (es[0].isIntersecting) { o.disconnect(); turn(0); } }, {rootMargin: '900px 0px'}).observe(card); }
  let settle = 0; new IntersectionObserver(es => { near = es[0].intersectionRatio > .55; plan(); clearTimeout(settle); if (near) settle = setTimeout(() => window.SHELL?.soon(p.demo), 1200); }, {threshold: [0, .55, .6]}).observe(card);
});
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
set('notelist', (out.length ? `<div class="posts">${out.map(n => `<a href="${esc(url(n.url))}"${tgt(url(n.url))}><time>${ym(n.date)}</time><span data-go="${esc(url(n.url))}">${esc(n.title)}</span><em>Read</em></a>`).join('')}</div>` : '') +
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
(() => { const R = S.roadmap || []; if (!R.length) { $('route').hidden = true; return; }
  const D = t => new Date(t + 'T00:00:00').getTime(), day = 864e5;
  const n = new Date(), today = new Date(n.getFullYear(), n.getMonth(), n.getDate()).getTime();
  const fmt = t => { const d = new Date(t); return `${d.getDate()} ${MON[d.getMonth()]}`; };
  const st = R.map(([name, s, e]) => ({name, s: D(s), e: D(e), skills: []}));
  for (const [skill, when] of S.learning || []) { const m = /([A-Za-z]{3})[a-z]*\s+(\d{4})/.exec(when || ''); const mi = m ? MON.indexOf(m[1]) : -1;
    const t = mi < 0 ? null : new Date(+m[2], mi, 15).getTime();
    (t === null ? st[st.length-1] : st.find(x => t < x.e) || st[st.length-1]).skills.push(skill); }
  let pos = 0; st.forEach((x, i) => { x.c = today >= x.e ? 'done' : today >= x.s ? 'now' : ''; if (x.c === 'done') pos = i + 1; if (x.c === 'now') pos = i + (today - x.s) / (x.e - x.s); });
  const a = st[0].s, b = st[st.length-1].e, wk = Math.floor((today - a) / (7*day)) + 1, tot = Math.round((b - a) / (7*day));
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
const nav = $('nav'), burger = $('burger');
const openMenu = v => { nav.classList.toggle('open', v); burger.setAttribute('aria-expanded', String(v)); };
burger.addEventListener('click', () => openMenu(burger.getAttribute('aria-expanded') !== 'true'));
$('menu').addEventListener('click', e => { if (e.target.closest('a')) openMenu(false); });
document.addEventListener('click', e => { if (!nav.contains(e.target)) openMenu(false); });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && nav.classList.contains('open')) { openMenu(false); burger.focus(); } });
const items = [...document.querySelectorAll('#menu a')].map(a => [a, $(a.getAttribute('href').slice(1))]);
for (const [a, s] of items) if (s.hidden) a.parentElement.hidden = true;
let tick = false;
const onScroll = () => { tick = false; const max = root.scrollHeight - innerHeight, y = scrollY;
  $('prog').style.transform = `scaleX(${max > 0 ? Math.min(1, y / max) : 0})`;
  let cur = null; for (const it of items) if (!it[1].hidden && it[1].getBoundingClientRect().top < innerHeight * .4) cur = it; if (max > 0 && y >= max - 4) cur = items[items.length-1];
  for (const it of items) it === cur ? it[0].setAttribute('aria-current', 'true') : it[0].removeAttribute('aria-current'); };
addEventListener('scroll', () => { if (!tick) { tick = true; requestAnimationFrame(onScroll); } }, {passive: true});
addEventListener('resize', onScroll); onScroll();
const meta = document.querySelector('meta[name=theme-color]');
const setTheme = (t, save) => { root.dataset.theme = t; $('theme').setAttribute('aria-label', t === 'dark' ? 'Switch to day' : 'Switch to night'); if (meta) meta.content = t === 'dark' ? '#0d0b22' : '#3a1f63';
  if (save) { try { localStorage.setItem('theme', t); } catch (e) {} } };
setTheme(root.dataset.theme === 'dark' ? 'dark' : 'light');
/* day and night. The camp hears about it through PAGE.onflip */
const flip = () => { const t = root.dataset.theme === 'dark' ? 'light' : 'dark', go = () => { setTheme(t, true); };
  if (reduce || !document.startViewTransition || root.classList.contains('iris')) go();
  else { const r = $('theme').getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2, far = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y)); root.classList.add('iris'); const v = document.startViewTransition(go);
    v.ready.then(() => root.animate({clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${far}px at ${x}px ${y}px)`]}, {duration: 700, easing: 'cubic-bezier(.4,0,.2,1)', pseudoElement: '::view-transition-new(root)'}), () => {}); v.finished.finally(() => root.classList.remove('iris')); }
  window.PAGE.onflip?.(t); };
$('theme').addEventListener('click', flip);
Object.assign(window.PAGE, {setTheme, flip});
/* gliding to a section starts only once the page has settled, so arriving at one lands there straight away */
addEventListener('load', () => setTimeout(() => root.classList.add('settled'), 400));
})();
