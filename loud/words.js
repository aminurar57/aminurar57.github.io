/* © 2026 Aminur (github.com/aminurar57). All rights reserved. See LICENSE. */
/* words.js: turns a line of text into something the graphics card can throw around.
   Red holds the letters, green their shadow, blue their outline. A second strip says which letter sits where, so each one can jump by itself. */
window.WORDS = (() => {
'use strict';
const HI = '"Yatra One", "Noto Sans Devanagari", system-ui, sans-serif';
const FONTS = [['Bold', '800', 'Hanken', 1], ['Elegant', 'italic 800', 'Playfair Display', 1], ['Handwritten', '400', 'Pacifico', .92], ['Neon tube', '400', 'Monoton', .86], ['Block', '400', 'Bungee', .88], ['Arcade', '400', 'Press Start 2P', .66], ['Desi', '400', 'Yatra One', 1.04]];
const FILLS = ['Classic', 'Colours', 'Neon outline', 'Chrome', 'Fills with sound', 'Window', 'Plain white'], MOVES = ['Still', 'Pulse', 'Letters jump', 'Equalizer', 'Wave', 'Glitch', 'Turn', 'Fly past', 'Typed on the beat'];
const W = 2048, H = 512, c = document.createElement('canvas'), x = c.getContext('2d', {willReadFrequently: false}), strip = new Float32Array(512 * 2 * 2); c.width = W; c.height = H;
const seg = window.Intl && Intl.Segmenter ? new Intl.Segmenter(undefined, {granularity: 'grapheme'}) : null, letters = t => seg ? [...seg.segment(t)].map(s => s.segment) : [...t];
/* long text becomes several cards of up to two lines */
function cards(t) { const out = []; for (let l of String(t).split(/\n/)) { l = l.trim().replace(/\s+/g, ' '); if (!l) continue; while (l.length > 44) { let k = l.lastIndexOf(' ', 40); if (k < 12) k = 40; out.push(l.slice(0, k).trim()); l = l.slice(k).trim(); } if (l) out.push(l); } return out; }
function split(t) { if (t.length < 13 || !t.includes(' ')) return [t]; const w = t.split(' '); let best = 1e9, L = [t]; for (let i = 1; i < w.length; i++) { const a = w.slice(0, i).join(' '), b = w.slice(i).join(' '), m = Math.max(a.length, b.length); if (m < best) { best = m; L = [a, b]; } } return L; }
function draw(text, font) {
  const F = FONTS[font] || FONTS[0], L = split(text), css = n => `${F[1]} ${n}px "${F[2]}", ${HI}`; x.globalCompositeOperation = 'source-over'; x.shadowBlur = 0; x.fillStyle = '#000'; x.fillRect(0, 0, W, H); strip.fill(0); if (!text) return {canvas: c, strip, n: 0, lines: 1};
  let s = (L.length > 1 ? 228 : 356) * F[3]; x.font = css(s); s = Math.min(s, s * 1870 / Math.max(1, ...L.map(l => x.measureText(l).width))); x.font = css(s); x.textAlign = 'left'; x.textBaseline = 'alphabetic'; x.lineJoin = 'round'; x.globalCompositeOperation = 'lighter';
  const all = L.map(letters), n = all.reduce((a, l) => a + l.length, 0); let k = 0;
  L.forEach((l, i) => { const m = x.measureText(l), w = m.width, x0 = (W - w) / 2, cy = L.length > 1 ? 128 + 256 * i : 256, y = cy + s * .345;
    x.shadowColor = '#0f0'; x.shadowBlur = 38; x.fillStyle = '#0f0'; x.fillText(l, x0, y); x.shadowBlur = 14; x.fillText(l, x0, y); x.shadowBlur = 0; x.strokeStyle = '#00f'; x.lineWidth = Math.max(7, s * .055); x.strokeText(l, x0, y); x.fillStyle = '#f00'; x.fillText(l, x0, y);
    let done = '', from = 0; for (const ch of all[i]) { done += ch; const to = Math.round((x0 + x.measureText(done).width) / W * 512), id = k / Math.max(1, n); for (let q = from; q < Math.min(512, to); q++) strip[(i * 512 + q) * 2] = id; from = to; k++; } for (let q = from; q < 512; q++) strip[(i * 512 + q) * 2] = (k - 1) / Math.max(1, n); });
  return {canvas: c, strip, n, lines: L.length};
}
const load = (font, text) => document.fonts ? document.fonts.load(`${FONTS[font][1]} 40px "${FONTS[font][2]}"`, text || 'Aa').then(() => /[\u0900-\u097f]/.test(text) ? document.fonts.load('400 40px "Yatra One"', text) : 0).catch(() => {}) : Promise.resolve();
return {FONTS, FILLS, MOVES, cards, draw, load};
})();
