/* © 2026 Aminur (github.com/aminurar57). All rights reserved. See LICENSE. */
/* cast.js: the drawings. The hiker, Grumpy and the bike, each hung from their joints so camp.js only has to set angles. */
window.CAST = (() => {
'use strict';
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
return {HIKER, DOGSVG, BIKESVG};
})();
