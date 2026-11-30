#!/usr/bin/env node
// Post-build guard for the published files (dist/):
//  1. none of the original reference screenshots is shipped (by name or by content hash);
//  2. no denylisted identifier from those screenshots appears in the output;
//  3. no absolute http(s) URL is loaded by index.html (the demo must run offline).
import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { scanDir } from './denylist.mjs';

const DIST = 'dist';
const REF = 'reference-screenshots';
const fail = (m) => { console.error(`check-dist: ${m}`); process.exitCode = 1; };

const walk = (d) => readdirSync(d).flatMap((n) => {
  const p = join(d, n);
  return statSync(p).isDirectory() ? walk(p) : [p];
});
const sha = (p) => createHash('sha256').update(readFileSync(p)).digest('hex');

const out = walk(DIST);
const images = out.filter((f) => /\.(png|jpe?g|webp|gif)$/i.test(f));
for (const f of images) if (/^\d\d-cvs-/i.test(f.split(/[\/]/).pop())) fail(`reference screenshot shipped: ${f}`);
if (existsSync(REF)) {
  const refHashes = new Set(walk(REF).map(sha));
  for (const f of images) if (refHashes.has(sha(f))) fail(`file identical to a reference screenshot: ${f}`);
}
for (const h of scanDir(DIST)) fail(`denylisted identifier (${h.hash}…) in ${h.file}`);
const html = readFileSync(join(DIST, 'index.html'), 'utf8');
for (const m of html.matchAll(/(?:src|href)="(https?:[^"]+)"/g)) fail(`external resource in index.html: ${m[1]}`);

if (!process.exitCode) console.log(`check-dist: OK — ${out.length} files, ${images.length} images, no reference screenshots, no external resources.`);
