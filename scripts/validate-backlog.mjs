#!/usr/bin/env node
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const schema = JSON.parse(readFileSync(join(root, 'docs/improvement-backlog.schema.json'), 'utf8'));
const yamlText = readFileSync(join(root, 'docs/improvement-backlog.yaml'), 'utf8');

const PILLARS = new Set(schema.items.properties.pillar.enum);
const PRIORITIES = new Set(schema.items.properties.priority.enum);
const HORIZONS = new Set(schema.items.properties.horizon.enum);
const ID_RE = new RegExp(schema.items.properties.id.pattern);

function parseSimpleYaml(text) {
	const items = [];
	let current = null;
	for (const line of text.split('\n')) {
		if (line.startsWith('- id:')) {
			if (current) items.push(current);
			current = { id: line.slice(5).trim() };
		} else if (current && line.startsWith('  ')) {
			const m = line.match(/^  (\w+): (.+)$/);
			if (!m) continue;
			const [, key, raw] = m;
			if (key === 'surfaces') {
				current.surfaces = raw
					.replace(/^\[/, '')
					.replace(/\]$/, '')
					.split(',')
					.map((s) => s.trim().replace(/^"|"$/g, ''))
					.filter(Boolean);
			} else {
				current[key] = raw.replace(/^"|"$/g, '');
			}
		}
	}
	if (current) items.push(current);
	return items;
}

const items = parseSimpleYaml(yamlText);
const errors = [];
const ids = new Set();

for (const [i, it] of items.entries()) {
	const loc = `item ${i + 1}`;
	if (!it.id || !ID_RE.test(it.id)) errors.push(`${loc}: bad id ${it.id}`);
	if (ids.has(it.id)) errors.push(`${loc}: duplicate id ${it.id}`);
	ids.add(it.id);
	if (!it.title || it.title.length < 8) errors.push(`${loc}: title too short`);
	if (!PILLARS.has(it.pillar)) errors.push(`${loc}: pillar ${it.pillar}`);
	if (!PRIORITIES.has(it.priority)) errors.push(`${loc}: priority ${it.priority}`);
	if (!HORIZONS.has(it.horizon)) errors.push(`${loc}: horizon ${it.horizon}`);
}

if (items.length < 1000) errors.push(`count ${items.length} < 1000`);

const p0mvp = items.filter((x) => x.priority === 'P0' && x.horizon === 'mvp_my');
if (p0mvp.length < 9) errors.push(`P0 mvp_my count ${p0mvp.length} < 9`);

if (errors.length) {
	console.error(errors.join('\n'));
	process.exit(1);
}
console.info(`OK: ${items.length} items, ${p0mvp.length} P0 mvp_my`);