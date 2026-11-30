// Scans files for tokens whose SHA-256 is in denylist.sha256.json
// (names / ticket numbers / internal identifiers seen in the reference screenshots).
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, extname } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = fileURLToPath(new URL('.', import.meta.url));
const { hashes } = JSON.parse(readFileSync(join(here, 'denylist.sha256.json'), 'utf8'));
const deny = new Set(hashes);
const sha = (s) => createHash('sha256').update(s).digest('hex');
const TEXT = new Set(['.ts', '.tsx', '.js', '.mjs', '.css', '.html', '.json', '.md', '.svg', '.txt']);

export function tokensOf(text) {
  const lower = text.toLowerCase();
  const out = new Set();
  for (const m of lower.matchAll(/[a-z0-9][a-z0-9-]*/g)) {
    out.add(m[0]);
    for (const part of m[0].split('-')) if (part) out.add(part);
  }
  for (const m of lower.matchAll(/\d{3}-\d{3}-\d{4}/g)) out.add(m[0]);
  return out;
}

/** Returns [{file, hash}] for every denylisted token found under dir. */
export function scanDir(dir, skip = ['node_modules', '.git', 'denylist.sha256.json']) {
  const hits = [];
  const walk = (d) => {
    for (const name of readdirSync(d)) {
      if (skip.includes(name)) continue;
      const p = join(d, name);
      if (statSync(p).isDirectory()) walk(p);
      else if (TEXT.has(extname(name))) {
        for (const t of tokensOf(readFileSync(p, 'utf8'))) {
          const h = sha(t);
          if (deny.has(h)) hits.push({ file: p, hash: h.slice(0, 12) });
        }
      }
    }
  };
  walk(dir);
  return hits;
}
