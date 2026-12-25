/* © 2026 Aminur (github.com/aminurar57). All rights reserved. See LICENSE. */
/* grumpy.js: the dog from the front page, with headphones on. He nods on every beat and dances when it gets loud. */
window.GRUMPY = (() => {
'use strict';
const dleg = (id, c, p) => `<g id="${id}"><path d="M-6-4C-7 4-5 10-4 14H4C6 9 7 3 6-4z" fill="${c}"/><g id="${id}k"><path d="M-3.800-2L-3.200 9H3.500L4-2z" fill="${c}"/><path d="M-3.800 6.500H3.600C6.500 7.500 7.500 9.500 7.300 12H-4z" fill="${p}"/></g></g>`;
const ART = `<g id="dB">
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
    <g id="dR"><path d="M2-3C-7-3-12 6-10 17-9 22-4 22-1 18 4 12 8 5 7 0z" fill="#25131f"/></g>
    <path d="M27-52C17-78 47-86 47-66" stroke="#fff4e2" stroke-width="4.500" stroke-linecap="round" fill="none"/><rect x="18" y="-62" width="17" height="21" rx="7.500" fill="#ff4f8b"/><rect x="21.500" y="-58" width="10" height="13" rx="5" fill="#1e1636"/><circle id="dC" cx="26.500" cy="-51.500" r="3.200" fill="#ffd166"/>
  </g>
  <path d="M18-46C24-41 32-40 39-42L36-36C30-34 24-35 19-39z" fill="#12b8b5"/><path d="M27-38L36-37 33-25z" fill="#12b8b5"/><circle cx="31" cy="-34" r="1.500" fill="#fff"/>
</g>`;

const box = document.getElementById('dog'); box.innerHTML = `<svg viewBox="-62 -98 142 104">${ART}</svg>`;
const E = {}; for (const id of 'dB dT dH dG dE dR dC dL1 dL2 dL3 dL4 dL1k dL2k dL3k dL4k'.split(' ')) E[id] = box.querySelector('#' + id);
const tr = (id, v) => E[id].setAttribute('transform', v), f = n => n.toFixed(1), leg = (id, x, a, k) => { tr(id, `translate(${x} -25) rotate(${f(a)})`); tr(id + 'k', `translate(0 13) rotate(${f(k)})`); };
let ph = 0, amp = 0, blink = 3, mood = 0;
/* s is the sound, bpm keeps him in time, calm keeps him gentle */
function move(dt, s, calm) {
  const bpm = s.bpm || 100, want = s.quiet ? .12 : Math.min(1, .3 + s.vol * 1.3) * (calm ? .45 : 1); amp += (want - amp) * Math.min(1, dt * 3); ph += dt * bpm / 60 * Math.PI; if (s.hit) { const e = ((ph % Math.PI) + Math.PI) % Math.PI; ph -= (e > Math.PI / 2 ? e - Math.PI : e) * .5; }   // drift back onto the beat
  mood += ((s.quiet ? 0 : s.vol > .42 ? 1 : 0) - mood) * Math.min(1, dt * 1.5); const down = Math.abs(Math.cos(ph)), sw = Math.sin(ph), up = Math.sin(ph * 2);
  tr('dB', `translate(0 ${f(-(1 - down) * 9 * amp * (.4 + mood))}) rotate(${f(sw * 5 * amp)} 0 -25)`); tr('dH', `rotate(${f((down * 22 - 9) * amp + s.kick * 5 * amp)} 27 -46)`); tr('dR', `translate(28 -64) rotate(${f(-20 * amp * (1 - down) + up * 9 * amp)})`); tr('dT', `translate(-28 -37) rotate(${f(up * 24 * amp + 4)})`);
  const h = mood * amp; leg('dL1', 21, -46 * h * Math.max(0, sw), 60 * h * Math.max(0, sw)); leg('dL3', 26, -46 * h * Math.max(0, -sw), 60 * h * Math.max(0, -sw)); leg('dL2', -23, 9 * amp * sw, -9 * amp * sw); leg('dL4', -17, -9 * amp * sw, 9 * amp * sw);
  blink -= dt; if (blink < -.12) blink = 2 + Math.random() * 4; tr('dE', blink < 0 || (h > .55 && s.kick > .5) ? 'translate(0 -51) scale(1 .12)' : ''); E.dG.setAttribute('opacity', mood > .5 ? 1 : 0); E.dC.setAttribute('r', f(3 + s.kick * 2.4));
}
return {move};
})();
