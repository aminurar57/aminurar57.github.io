/* © 2026 Aminur (github.com/aminurar57). All rights reserved. See LICENSE. */
/* youtube.js: YouTube's own player, inside the page. Nothing is loaded from YouTube until a visitor asks for a song.
   It takes links from YouTube and YouTube Music: a song, a playlist, or a song inside a playlist. */
window.TUBE = (() => {
'use strict';
const HOST = 'https://www.youtube.com', box = document.getElementById('tube'); let f = null, id = '', t = null, last = 0, playing = false, onchange = () => {}, onerror = () => {}, poll = 0;
function parse(s) {
  s = String(s || '').trim(); if (/^[\w-]{11}$/.test(s)) return {v: s, list: ''}; let u; try { u = new URL(/^https?:/i.test(s) ? s : 'https://' + s); } catch (e) { return null; }
  const h = u.hostname.replace(/^(www|m|music)\./, ''), ok = x => /^[\w-]{11}$/.test(x || '') ? x : '', lists = /^[\w-]{12,64}$/.test(u.searchParams.get('list') || '') ? u.searchParams.get('list') : ''; if (h !== 'youtube.com' && h !== 'youtu.be' && h !== 'youtube-nocookie.com') return null;
  const v = h === 'youtu.be' ? ok(u.pathname.slice(1, 12)) : ok(u.searchParams.get('v')) || ok((/^\/(?:shorts|embed|live)\/([\w-]{11})/.exec(u.pathname) || [])[1]); return v || lists ? {v, list: lists} : null;
}
const say = (func, args = []) => { if (f && f.contentWindow) f.contentWindow.postMessage(JSON.stringify({event: 'command', func, args, id: 1, channel: 'widget'}), HOST); };
function open(p) {
  close(); f = document.createElement('iframe'); const q = new URLSearchParams({enablejsapi: 1, origin: location.origin, autoplay: 1, playsinline: 1, rel: 0}); if (p.list) { q.set('list', p.list); if (!p.v) q.set('listType', 'playlist'); }
  f.src = `${HOST}/embed/${p.v || 'videoseries'}?${q}`; f.title = 'YouTube player'; f.allow = 'autoplay; encrypted-media; picture-in-picture'; f.referrerPolicy = 'strict-origin-when-cross-origin'; f.width = 400; f.height = 225; box.append(f); box.hidden = false; document.body.classList.add('tubing');
  id = ''; t = null; playing = false; poll = setInterval(() => { if (f && f.contentWindow) f.contentWindow.postMessage(JSON.stringify({event: 'listening', id: 1, channel: 'widget'}), HOST); }, 500);
}
function close() { clearInterval(poll); if (f) { f.remove(); f = null; } box.hidden = true; document.body.classList.remove('tubing'); playing = false; t = null; }
addEventListener('message', e => {
  if (!f || e.origin !== HOST || e.source !== f.contentWindow) return; let m; try { m = typeof e.data === 'string' ? JSON.parse(e.data) : e.data; } catch (x) { return; } if (!m || !m.event) return;
  if (m.event === 'onReady' || m.event === 'initialDelivery') { clearInterval(poll); for (const ev of ['onError', 'onStateChange']) f.contentWindow.postMessage(JSON.stringify({event: 'command', func: 'addEventListener', args: [ev], id: 1, channel: 'widget'}), HOST); }
  if (m.event === 'onError') onerror(+m.info); const i = m.info; if (!i || typeof i !== 'object') return;
  if (typeof i.currentTime === 'number') { t = i.currentTime; last = performance.now(); } if (typeof i.playerState === 'number') playing = i.playerState === 1; const d = i.videoData; if (d && d.title && d.video_id !== id) { id = d.video_id; onchange(String(d.title).slice(0, 120), String(d.author || '').replace(/ - Topic$/, '').slice(0, 80)); }
});
return {parse, open, close, get on() { return !!f; }, get playing() { return playing; }, time: () => t == null ? null : t + (playing ? (performance.now() - last) / 1000 : 0), hold(v) { say(v ? 'pauseVideo' : 'playVideo'); }, next() { say('nextVideo'); }, volume(v) { say('setVolume', [Math.round(v * 100)]); }, set onchange(v) { onchange = v; }, set onerror(v) { onerror = v; }};
})();
