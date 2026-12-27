/* © 2026 Aminur (github.com/aminurar57). All rights reserved. See LICENSE. */
/* sw.js: keeps what has been fetched, so a second visit opens at once and works without a connection.
   Files with ?v=51 never change, so they come straight from the store. A new number makes a new store and clears the old one.
   Pages are always asked for first. Only if the answer takes too long, or there is no connection, the kept copy is shown.
   Pictures are shown from the store and quietly renewed. To switch all this off: replace this file with one that only calls registration.unregister(). */
'use strict';
const PAGES = 'pages', PICS = 'pictures', FILES = 'files-';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil((async () => { if (registration.navigationPreload) await registration.navigationPreload.enable(); await clients.claim(); })()));
const keep = async (name, req, res) => { if (!res || !res.ok || res.status !== 200 || res.type !== 'basic') return; try { const c = await caches.open(name); await c.put(req, res); if (name.startsWith(FILES)) for (const k of await caches.keys()) if (k.startsWith(FILES) && k !== name && +k.slice(6) < +name.slice(6)) await caches.delete(k); } catch (e) {} };
async function file(e, name) { const c = await caches.open(name), hit = await c.match(e.request); if (hit) return hit; const res = await fetch(e.request); e.waitUntil(keep(name, e.request, res.clone())); return res; }
async function picture(e) { const c = await caches.open(PICS), hit = await c.match(e.request), net = fetch(e.request).then(res => { e.waitUntil(keep(PICS, e.request, res.clone())); return res; }); if (hit) { e.waitUntil(net.catch(() => {})); return hit; } return net; }
async function page(e) {
  const key = new URL(e.request.url); key.search = key.hash = ''; const net = (async () => { const res = await e.preloadResponse || await fetch(e.request); e.waitUntil(keep(PAGES, key.href, res.clone())); return res; })();
  const kept = await (await caches.open(PAGES)).match(key.href); if (!kept) return net; let t; const late = new Promise(r => { t = setTimeout(() => r(kept), 2500); });
  try { return await Promise.race([net, late]); } catch (x) { return kept; } finally { clearTimeout(t); net.catch(() => {}); }
}
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url); if (r.method !== 'GET' || u.origin !== location.origin || r.headers.has('range')) return; const v = u.searchParams.get('v');
  if (r.mode === 'navigate') e.respondWith(page(e)); else if (v && /^\d+$/.test(v)) e.respondWith(file(e, FILES + v)); else if (/\.woff2$/.test(u.pathname)) e.respondWith(file(e, 'fonts')); else if (/\.(webp|jpg|png|svg)$/.test(u.pathname)) e.respondWith(picture(e));
});
