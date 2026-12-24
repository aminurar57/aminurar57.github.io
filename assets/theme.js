/* © 2026 Aminur (github.com/aminurar57). All rights reserved. See LICENSE. */
/* theme.js — picks day or night before the page paints, so there is no flash. */
(() => {
  let t = null;
  try { t = localStorage.getItem('theme'); } catch (e) {}
  if (t !== 'light' && t !== 'dark') t = matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  document.documentElement.dataset.theme = t;
})();
