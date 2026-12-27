/* © 2026 Aminur (github.com/aminurar57). All rights reserved. See LICENSE. */
/* shell.js: what every page shares. It runs first, in the head.
   1. day or night, before anything is painted    2. moving from page to page
   3. loading: how far, what's happening, and what to do if it fails

   A page joins in with a few attributes:
     data-go="loud/"     on a card: this grows into that page
     data-stage="in"     the part of a page that a card grows into     data-stage="out"  the part that shrinks back into the card
     data-title          a heading that travels with its note
     <div class="ld" id="ld" data-say="While downloading|While starting">   the page's own loading line
     <link rel="preload" as="script" data-run href="big.js">   a heavy script: fetched early, started in order once the page is on the screen
     data-early          buttons in here can be pressed before the page is ready. The press is kept and carried out. */
window.SHELL = (() => {
'use strict';
const root = document.documentElement, me = document.currentScript.src, base = new URL('../', me), VER = me.split('?')[1] || '', calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const at = p => new URL(p, base).href + (VER ? '?' + VER : ''), place = u => new URL(u, location.href).pathname.replace(/index\.html$/, '');

/* ---------- day or night ---------- */
let t = null; try { t = localStorage.getItem('theme'); } catch (e) {}
root.dataset.theme = t === 'light' || t === 'dark' ? t : matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';

/* ---------- from page to page ---------- */
/* the browser has to know about the move before it paints anything, and on a quick visit shell.css can be a moment too late for that. So it is said here as well */
if (!calm) try { const c = new CSSStyleSheet(); c.replaceSync('@view-transition{navigation:auto}'); document.adoptedStyleSheets = [...document.adoptedStyleSheets, c]; } catch (e) {}
let arriving = Promise.resolve();   // settles when the picture has finished growing
const seen = el => { const r = el.getBoundingClientRect(); return r.bottom > 40 && r.top < innerHeight - 40 && r.width > 0; };
function name(other, side, done) {
  const there = place(other), named = [], tag = (el, n) => { if (el && seen(el)) { el.style.viewTransitionName = n; named.push(el); } };
  const card = [...document.querySelectorAll('[data-go]')].find(x => place(x.dataset.go) === there);
  if (card) tag(card, card.closest('.posts') ? 'title' : 'stage');
  else if (there === base.pathname) { tag(document.querySelector(`[data-stage~=${side}]`), 'stage'); tag(document.querySelector('[data-title]'), 'title'); }
  done.then(() => { for (const el of named) el.style.viewTransitionName = ''; }, () => {});
}
addEventListener('pageswap', e => { if (e.viewTransition && e.activation?.entry?.url) name(e.activation.entry.url, 'out', e.viewTransition.finished); });
addEventListener('pagereveal', e => { const from = window.navigation?.activation?.from?.url; if (!e.viewTransition) return; arriving = e.viewTransition.finished.catch(() => {}); if (from) name(from, 'in', arriving); });
/* "Back" really goes back when that is where you came from, so you land where you were */
addEventListener('click', e => {
  const a = e.target.closest?.('a[href]'); if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || a.target || !a.hasAttribute('data-home')) return;
  const n = window.navigation, was = n?.canGoBack && n.entries()[n.currentEntry.index - 1]; if (was && was.url && place(was.url) === place(a.href)) { e.preventDefault(); history.back(); }
});
/* pointing at a link is a good sign that it is about to be pressed, so its page starts coming */
const HEAVY = {'explorer/': ['explorer/data.js'], 'loud/': ['loud/scenes.js', 'loud/loud.js'], 'drive/': ['drive/vendor/three.min.js', 'drive/js/world.js', 'drive/js/main.js']}, fetched = new Set([place(location.href)]);
const hintAt = (href, as) => { const l = document.createElement('link'); l.rel = 'prefetch'; if (as) l.as = as; l.href = href; document.head.append(l); };
function soon(href, sure) { const c = navigator.connection; if (c?.saveData || !sure && /2g|3g/.test(c?.effectiveType || '')) return; const p = place(new URL(href, location.href)); if (fetched.has(p)) return; fetched.add(p); hintAt(location.origin + p); const k = p.slice(base.pathname.length); for (const f of HEAVY[k] || []) hintAt(at(f), 'script'); }
for (const ev of ['pointerover', 'touchstart', 'focusin']) addEventListener(ev, e => { const a = e.target.closest?.('a[href]'); if (a && a.origin === location.origin) soon(a.href, true); }, {passive: true});

/* the picture you pressed is the picture the next page opens with, so nothing changes under your finger */
addEventListener('click', e => { const a = e.target.closest?.('.snaps a, .feat .go'), m = a && (a.closest('.snaps') ? a : a.closest('.feat').querySelector('.snaps a'))?.querySelector('img'); try { if (m) sessionStorage.setItem('poster', JSON.stringify([place(a.href), m.currentSrc || m.src])); } catch (x) {} });
const dress = () => { const p = document.getElementById('poster'); if (!p || dress.done) return; dress.done = true; try { const [w, u] = JSON.parse(sessionStorage.getItem('poster') || '[]'); if (w === place(location.href) && u && new URL(u).origin === location.origin) { p.decoding = 'sync'; p.src = u; } } catch (e) {} };
new MutationObserver((l, o) => { dress(); if (dress.done || document.readyState !== 'loading') o.disconnect(); }).observe(root, {childList: true, subtree: true});

/* ---------- loading ---------- */
const el = (tag, cls, text) => { const x = document.createElement(tag); if (cls) x.className = cls; if (text) x.textContent = text; return x; };
/* one loading line: Grumpy, some words, and how far along it is (left out when nobody can know) */
function line(box, words) {
  const say = el('span', '', words), pc = el('output'), p = el('p'); let best = 0, over = false; box.setAttribute('role', 'status'); p.append(say, pc); box.replaceChildren(el('span', 'run'), p);
  const slow = setTimeout(() => { if (!over) me.say(navigator.onLine === false ? 'You seem to be offline' : say.textContent + '. Slow connection, still going'); }, 12000);
  const me = {
    say(w) { if (!over && w) say.textContent = w; }, to(v) { if (over || v <= best) return; best = v; box.style.setProperty('--p', v.toFixed(3)); pc.textContent = Math.round(v * 100) + '%'; },
    done() { if (over) return; me.to(1); over = true; clearTimeout(slow); box.classList.add('gone'); setTimeout(() => box.remove(), 420); },
    fail(w, again) { if (over) return; over = true; clearTimeout(slow); box.classList.add('stuck'); say.textContent = w; pc.textContent = ''; const b = el('button', '', 'Try again'); b.type = 'button'; b.addEventListener('click', again); box.append(b); }
  };
  return me;
}
/* for things that load later. over covers the screen; otherwise it is a small note */
function wait(words, over) {
  const box = el('div', over ? 'ld' : 'ld ld-note'), host = over ? el('div', 'ld-over') : box; if (over) host.append(box); document.body.append(host); const l = line(box, words); let v = 0; const creep = setInterval(() => { v += (.9 - v) * .12; box.style.setProperty('--p', v.toFixed(3)); }, 300);
  const end = f => (...a) => { clearInterval(creep); f(...a); };
  return {say: l.say, done: end(() => { l.done(); if (over) { host.classList.add('gone'); setTimeout(() => host.remove(), 480); } }), fail: end((w, again) => { l.fail(w, () => { host.remove(); again(); }); if (over) { const b = el('button', '', 'Go back'); b.type = 'button'; b.addEventListener('click', () => host.remove()); box.append(b); } })};
}

/* the page itself */
let boot = null, words = [], ready = false, held = null;
const need = new Map(), came = n => { if (need.has(n)) { need.get(n).ok = true; tally(); } };
function tally() { let all = 0, got = 0; for (const x of need.values()) { all += x.kb; if (x.ok) got += x.kb; } if (!all) return; boot?.to(.03 + .8 * got / all); if (got === all) boot?.say(words[1]); }
try { new PerformanceObserver(l => { for (const e of l.getEntries()) came(e.name); }).observe({type: 'resource', buffered: true}); } catch (e) {}
document.addEventListener('readystatechange', () => { if (document.readyState !== 'interactive') return; const box = document.getElementById('ld'); if (box && !ready) { words = (box.dataset.say || 'Loading').split('|'); boot = line(box, words[0]); } for (const s of document.scripts) if (s.src && s.defer) need.set(s.src, {kb: +s.dataset.kb || 12, ok: false}); for (const l of document.querySelectorAll('link[data-run]')) need.set(l.href, {kb: +l.dataset.kb || 12, ok: false}); for (const e of performance.getEntriesByType('resource')) came(e.name); });
/* the heavy scripts are fetched at once but only start when the page has been painted and the move from the last page is over. So the picture is there first, and nothing stutters on the way in */
document.addEventListener('DOMContentLoaded', () => { const l = [...document.querySelectorAll('link[data-run]')]; if (!l.length) return; const go = () => { for (const x of l) { const s = document.createElement('script'); s.async = false; s.src = x.href; document.body.append(s); } }; if (document.hidden) return go(); let t = setTimeout(go, 1600); const once = () => { if (t) { clearTimeout(t); t = 0; go(); } }; requestAnimationFrame(() => setTimeout(() => arriving.then(once), 0)); });
addEventListener('error', e => { if (e.target?.tagName === 'SCRIPT' && !ready) boot?.fail(navigator.onLine === false ? 'You seem to be offline.' : 'Part of this page didn’t arrive.', () => location.reload()); }, true);
addEventListener('click', e => { if (ready) return; const b = e.target.closest?.('[data-early] button'); if (!b) return; e.preventDefault(); e.stopImmediatePropagation(); held = b; boot?.say('Got it. Starting as soon as it’s ready'); }, true);

/* what has been fetched is kept on the device (sw.js), so the next visit starts at once, and works without a connection too. It waits until the page is up and quiet */
if ('serviceWorker' in navigator && (location.protocol === 'https:' && location.hostname.endsWith('github.io') || window.TESTSW)) addEventListener('load', () => setTimeout(() => { if (!navigator.connection?.saveData) navigator.serviceWorker.register(new URL('sw.js', base)).catch(() => {}); }, 4000));

return {
  at, calm, wait, soon,
  say(w, v) { boot?.say(w); if (v) boot?.to(v); },
  /* lets the browser show the last words before the next heavy step */
  breathe: () => new Promise(r => { const go = setTimeout(r, 120); requestAnimationFrame(() => setTimeout(() => { clearTimeout(go); r(); }, 0)); }),
  ready() { if (ready) return; ready = true; boot?.done(); if (!boot) document.getElementById('ld')?.remove(); root.classList.add('ready'); arriving.then(() => { for (const p of document.querySelectorAll('.poster')) p.hidden = true; }); const b = held; held = null; if (b && !b.disabled) b.click(); },
  /* loads a script, and its styles if it has any */
  load(...files) { return Promise.all(files.map(f => new Promise((ok, no) => { const css = f.endsWith('.css'), x = el(css ? 'link' : 'script'); x.onload = ok; x.onerror = () => { x.remove(); no(new Error(f)); }; if (css) { x.rel = 'stylesheet'; x.href = at(f); } else x.src = at(f); document.head.append(x); }))); }
};
})();
