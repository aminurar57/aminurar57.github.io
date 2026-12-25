/* © 2026 Aminur (github.com/aminurar57). All rights reserved. See LICENSE. */
/* kit.js: small helpers, and the words at the top of the home page. It runs as soon as that part of the page exists, so the words are there from the first paint and nothing jumps. */
window.PAGE = (() => {
'use strict';
const S = window.SITE; if (!S) return null;   // content.js has a typing mistake; page.js explains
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

txt('headline', S.headline); txt('role', S.role); txt('intro', S.intro); txt('me', S.name);
set('herobtns', `<a class="btn solid" href="#projects">See my projects</a>${btn('LinkedIn', L.linkedin)}${btn('GitHub', L.github)}`);
return {S, L, $, esc, url, tgt, btn, ym, set, txt, MON, root: document.documentElement, reduce: matchMedia('(prefers-reduced-motion: reduce)').matches};
})();
