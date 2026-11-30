#!/usr/bin/env node
/**
 * Checks the local reference-screenshot folder against the 8-item screenshot set
 * and writes:
 *   - src/theme/screenshot-status.json   (read by the app: missing item -> neutral look)
 *   - the "Screenshot set" table inside docs/SCENE_GUIDE.md (between the markers)
 *
 * Usage:
 *   1. Download the "Hackathon" Google Drive folder into ./reference-screenshots/
 *      (gitignored — the files are style reference only and are never committed or published).
 *   2. npm run check:screenshots
 *
 * `--dir <path>` points at another folder. Without a folder, nothing is overwritten.
 */
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const DRIVE_URL = 'https://drive.google.com/drive/folders/1keqFA2e_-hFjwgf4A9T70zobcRFO6--V?usp=sharing';

/**
 * The 8 items requested in the work order. `prefixes` match file names in the folder.
 * `contentNote` is a human review of what the file actually shows (a script can't judge that);
 * when it is set, an item whose files exist is reported as "partial".
 */
const ITEMS = [
  { key: 'cvs-brand', n: 1, label: 'CVS brand: logo, colour palette and typography', prefixes: ['01-'],
    screens: ['Every CVS-styled screen (shell, impact finale)'],
    contentNote: 'Logo only — no palette or typography page. Palette taken from the logo red and the Artemis screenshots; typography uses a system sans-serif.' },
  { key: 'email', n: 2, label: 'CVS employee email inbox and one open email', prefixes: ['02-'],
    screens: ['Before day one — pre-start email'],
    contentNote: 'Shows a CVS welcome email opened in the recipient\'s external webmail, not a CVS inbox. Used for the email layout only.' },
  { key: 'teams', n: 3, label: 'Microsoft Teams at CVS: 1:1 chat with an app/bot, incl. a card', prefixes: ['03-'],
    screens: ['Ariadne in Teams, days 1–3', 'Placeholder: Day one'], contentNote: '' },
  { key: 'slack', n: 4, label: 'Slack: a direct message with an app', prefixes: ['04-'],
    screens: ['Slack moment (Teams scene)'],
    contentNote: 'Shows a CVS workspace channel, not a DM with an app. Workspace chrome and colours are usable; the DM layout is inferred.' },
  { key: 'servicedesk', n: 5, label: "CVS Service Desk agent's ticket or call screen", prefixes: ['05-'],
    screens: ['Before day one — Service Desk assist'],
    contentNote: "Shows the employee's own ticket view in the self-service portal, not the Service Desk agent's screen." },
  { key: 'docs', n: 6, label: 'Where CVS teams keep documents (repository or document site)', prefixes: ['06-'],
    screens: ['Behind the scenes — knowledge base'], contentNote: '' },
  { key: 'artemis', n: 7, label: 'Artemis: catalog listing page and one asset detail page', prefixes: ['07-'],
    screens: ['Behind the scenes — Artemis listing'], contentNote: '' },
  { key: 'chiron', n: 8, label: 'Chiron: main navigation, a list/dashboard page and its agent chat panel', prefixes: ['08-'],
    screens: ['Chiron vendor view'],
    contentNote: 'Navigation and board page present; the agent chat panel is not shown (only its launcher button).' },
];

const args = process.argv.slice(2);
const dirArg = args.indexOf('--dir');
const dir = dirArg >= 0 ? args[dirArg + 1] : 'reference-screenshots';

if (!existsSync(dir)) {
  console.error(`No screenshot folder at "${dir}". Download the Hackathon folder there first:\n  ${DRIVE_URL}\nNothing was changed.`);
  process.exit(1);
}

const files = readdirSync(dir).filter((f) => /\.(png|jpe?g|webp)$/i.test(f)).sort();
const items = ITEMS.map(({ prefixes, contentNote, ...it }) => {
  const found = files.filter((f) => prefixes.some((p) => f.startsWith(p)));
  const status = found.length === 0 ? 'missing' : contentNote ? 'partial' : 'present';
  return { ...it, files: found, status, note: found.length === 0 ? 'Not found in the folder.' : contentNote };
});

const status = { checkedAt: new Date().toISOString().slice(0, 10), source: DRIVE_URL, items };
writeFileSync('src/theme/screenshot-status.json', JSON.stringify(status, null, 2) + '\n');

// --- update the guide table -------------------------------------------------
const guidePath = 'docs/SCENE_GUIDE.md';
const START = '<!-- screenshot-table:start -->';
const END = '<!-- screenshot-table:end -->';
const icon = { present: '✅ present', partial: '⚠️ partial', missing: '❌ **missing**' };
const rows = items.map((i) =>
  `| ${i.n} | ${i.label} | ${i.files.length ? i.files.map((f) => '`' + f + '`').join(', ') : '—'} | ${icon[i.status]} | ${i.note || '—'} |`);
const missing = items.filter((i) => i.status === 'missing');
const table = [
  START,
  `_Checked on ${status.checkedAt} against the "Hackathon" folder by \`npm run check:screenshots\`._`,
  '',
  '| # | Item | File(s) in "Hackathon" | Status | Notes |',
  '|---|---|---|---|---|',
  ...rows,
  '',
  missing.length
    ? `**Screens still lacking their screenshot (rendered in the neutral look):** ${missing.flatMap((i) => i.screens).join('; ')}.`
    : '**Screens still lacking their screenshot:** none — every item has at least one file. Partial items are styled from what the file shows.',
  END,
].join('\n');

if (existsSync(guidePath)) {
  const guide = readFileSync(guidePath, 'utf8');
  if (guide.includes(START) && guide.includes(END)) {
    const re = new RegExp(`${START}[\\s\\S]*?${END}`);
    writeFileSync(guidePath, guide.replace(re, table));
  }
}

for (const i of items) console.log(`${String(i.n).padEnd(2)} ${i.status.padEnd(8)} ${i.key.padEnd(12)} ${i.files.join(', ')}`);
if (missing.length) console.log(`\nMissing: ${missing.map((i) => i.key).join(', ')} -> those screens use the neutral look.`);
