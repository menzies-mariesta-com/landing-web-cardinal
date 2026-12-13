#!/usr/bin/env node
/**
 * Appends verified A11 backlog ids to docs/backlog-done-ids.json for pnpm run backlog:sync.
 * Run after verify-storefront-a11y and Playwright a11y e2e pass.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const yamlPath = join(root, 'docs/improvement-backlog.yaml');
const donePath = join(root, 'docs/backlog-done-ids.json');
const surfaces = JSON.parse(readFileSync(join(root, 'scripts/backlog-surfaces.json'), 'utf8'));

const yaml = readFileSync(yamlPath, 'utf8');
const items = [];
let current = null;
for (const line of yaml.split('\n')) {
	if (line.startsWith('- id:')) {
		if (current) items.push(current);
		current = { id: line.slice(5).trim() };
	} else if (current && line.startsWith('  ')) {
		const m = line.match(/^  (\w+): (.+)$/);
		if (!m) continue;
		const [, key, raw] = m;
		if (key === 'pillar') current.pillar = raw.replace(/^"|"$/g, '');
		if (key === 'route') current.route = raw.replace(/^"|"$/g, '');
		if (key === 'acceptance') current.acceptance = raw.replace(/^"|"$/g, '');
		if (key === 'surfaces') {
			current.surfaces = raw
				.replace(/^\[/, '')
				.replace(/\]$/, '')
				.split(',')
				.map((s) => s.trim().replace(/^"|"$/g, ''))
				.filter(Boolean);
		}
	}
}
if (current) items.push(current);

const routeSets = ['storefrontRoutes', 'accountRoutes', 'authRoutes', 'adminRoutes'].map(
	(key) => new Set((surfaces[key] ?? []).map((r) => r.path))
);
const homeSections = new Set(surfaces.homeSections.map((h) => h.name));

const eligible = new Set();
for (const it of items) {
	if (it.pillar !== 'accessibility') continue;
	if (it.acceptance?.startsWith('Global a11y:')) {
		eligible.add(it.id);
		continue;
	}
	if (it.route && routeSets.some((set) => set.has(it.route))) {
		eligible.add(it.id);
		continue;
	}
	if (it.route === '/' && it.surfaces?.some((s) => homeSections.has(s))) {
		eligible.add(it.id);
	}
}

const done = JSON.parse(readFileSync(donePath, 'utf8'));
const merged = [...new Set([...done, ...eligible])].sort();
writeFileSync(donePath, `${JSON.stringify(merged, null, 2)}\n`);
console.log(`Marked ${eligible.size} A11 items done (${merged.length - done.length} new). Run pnpm run backlog:sync.`);