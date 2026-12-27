// © 2026 Aminur (github.com/aminurar57). All rights reserved. See LICENSE.
// check.mjs: catches the mistakes that would break the site. GitHub runs it on every change; you can too, with: node tools/check.mjs
import {readFileSync, existsSync, readdirSync, statSync} from 'node:fs';
import {join, dirname} from 'node:path';
import vm from 'node:vm';
import {execFileSync} from 'node:child_process';
const root = join(dirname(new URL(import.meta.url).pathname), '..'), read = p => readFileSync(join(root, p), 'utf8'), bad = [], fail = m => bad.push(m);
const walk = d => readdirSync(join(root, d)).flatMap(f => { if (f === '.git' || f === 'node_modules') return []; const p = join(d, f); return statSync(join(root, p)).isDirectory() ? walk(p) : [p]; }), files = walk('.');

// 1. content.js must load, and say where the mistake is if it doesn't
let S = null;
try { const box = {window: {}}; vm.runInNewContext(read('content.js'), box, {filename: 'content.js'}); S = box.window.SITE; if (!S) fail('content.js: window.SITE is missing'); }
catch (e) { const l = /content\.js:(\d+)/.exec(e.stack || ''); fail(`content.js, near line ${l ? l[1] : '?'}: ${e.message}. Look for a missing comma or quote on that line or the one above it.`); }

// 2. the parts of it that the page depends on
const there = u => { const p = u.split(/[?#]/)[0]; return !p || existsSync(join(root, p.endsWith('/') ? p + 'index.html' : p)); };
const link = (u, where) => { if (!u) return; if (/^https:\/\/\S+$/.test(u) || u.startsWith('#') || u.startsWith('mailto:')) return; if (/^[a-z]+:/i.test(u)) return fail(`${where}: links should start with https:// (found ${u})`); if (!there(u)) fail(`${where}: ${u} points to a page that isn't here`); };
if (S) {
  for (const k of ['name', 'role', 'headline', 'intro', 'dog']) if (!S[k] || typeof S[k] !== 'string') fail(`content.js: "${k}" should be some text`);
  for (const k of ['projects', 'notes', 'life', 'experience', 'education', 'roadmap', 'learning', 'favourites']) if (!Array.isArray(S[k])) fail(`content.js: "${k}" should be a list, in square brackets`); else if (Array.from(S[k]).includes(undefined)) fail(`content.js: "${k}" has two commas in a row`);
  for (const p of S.projects || []) { const w = `content.js, project "${p?.name}"`; if (!['live', 'building', 'planned', 'soon'].includes(p?.status)) fail(`${w}: status should be live, building, planned or soon`); for (const k of ['repo', 'demo', 'post', 'img']) link(p?.[k], w); for (const l of p?.looks || []) for (const z of ['wide', 'tall']) link(`${l[1]}-${z}.webp`, w); }
  for (const n of S.notes || []) { if (!/^\d{4}-\d{2}$/.test(n?.date)) fail(`content.js, note "${n?.title}": date should look like 2027-01`); link(n?.url, `content.js, note "${n?.title}"`); }
  for (const r of S.roadmap || []) if (!r || isNaN(Date.parse(r[1])) || !(Date.parse(r[1]) < Date.parse(r[2]))) fail(`content.js, route stage "${r?.[0]}": check its two dates`);
  for (const x of S.life || []) link(x?.link, `content.js, "${x?.title}"`);
  for (const k of ['linkedin', 'github']) link(S.links?.[k], `content.js, ${k}`);
}

// 3. every script parses, and every page points only at files that exist
for (const f of files.filter(f => /\.js$/.test(f))) try { execFileSync(process.execPath, ['--check', join(root, f)], {stdio: 'pipe'}); } catch (e) { if (f !== 'content.js') fail(`${f}: ${String(e.stderr).split('\n').slice(0, 1)} does not parse`); }
const versions = new Set();
for (const f of files.filter(f => /\.html$/.test(f))) {
  const h = read(f), dir = dirname(f); if (!h.includes('Content-Security-Policy')) fail(`${f}: the security policy line is missing`);
  if (/<script(?![^>]*(src=|ld\+json))[^>]*>/.test(h) || /\sstyle="/.test(h)) fail(`${f}: scripts and styles must live in their own files, or the security policy blocks them`);
  for (const m of h.matchAll(/(?:src|href)="([^"]+)"/g)) { const u = m[1]; if (/^(https?:|mailto:|data:|#)/.test(u)) continue; const v = /\?v=(\d+)/.exec(u); if (v) versions.add(v[1]); const p = u.split(/[?#]/)[0], q = p.startsWith('/') ? p.slice(1) : join(dir, p); if (p && !there(p.endsWith('/') ? q.replace(/\/?$/, '/') : q)) fail(`${f}: ${u} isn't here`); }
  for (const x of ['shell.js', 'shell.css']) if (!h.includes(`assets/${x}`)) fail(`${f}: it doesn't load assets/${x}, which every page shares`);
  for (const m of h.matchAll(/rel="expect" href="#([^"]+)"/g)) if (!h.includes(`id="${m[1]}"`)) fail(`${f}: it waits for #${m[1]}, which isn't on the page`);
  const ids = [...h.matchAll(/\sid="([^"]+)"/g)].map(m => m[1]), twice = ids.filter((x, i) => ids.indexOf(x) !== i); if (twice.length) fail(`${f}: these ids appear twice: ${twice.join(', ')}`);
}
if (versions.size > 1) fail(`pages ask for different versions of the files: v=${[...versions].join(', v=')}`);

if (bad.length) { console.error('\nThese need a look:\n\n' + bad.map(b => '  - ' + b).join('\n') + '\n'); process.exit(1); }
console.log(`All good. ${files.length} files checked.`);
