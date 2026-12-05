#!/usr/bin/env node
/** Writes `roadmap 2 all-items-index.md` — compact one-line index of all 3000 steps. */
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const t = readFileSync(join(root, 'roadmap 2 file.md'), 'utf8');
const lines = [
	'# Roadmap 2 — full index (3000 steps)',
	'',
	'One line per item. Regenerate: `node scripts/export-roadmap-2-index.mjs`',
	''
];
for (const line of t.split('\n')) {
	const m = line.match(/^- \[([x ])\] \*\*(P\d)\*\* `([^`]+)` (.+)$/);
	if (!m) continue;
	const [, tick, pri, id, rest] = m;
	const title = rest.split(' — ')[0];
	lines.push(`- [${tick}] ${id} (${pri}) ${title}`);
}
writeFileSync(join(root, 'roadmap 2 all-items-index.md'), lines.join('\n') + '\n', 'utf8');
console.info(`Wrote ${lines.length - 5} items to roadmap 2 all-items-index.md`);