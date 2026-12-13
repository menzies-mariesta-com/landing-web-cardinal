#!/usr/bin/env node
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const roadmapPath = join(root, 'docs/CARDINAL_ROADMAP.md');
const yamlPath = join(root, 'docs/improvement-backlog.yaml');
const doneIdsPath = join(root, 'docs/backlog-done-ids.json');

function loadDoneIds() {
	try {
		const raw = readFileSync(doneIdsPath, 'utf8');
		const parsed = JSON.parse(raw);
		if (!Array.isArray(parsed)) {
			console.warn(`${doneIdsPath}: expected JSON array, ignoring`);
			return new Set();
		}
		return new Set(parsed.filter((id) => typeof id === 'string' && id.length > 0));
	} catch (err) {
		if (err?.code === 'ENOENT') return new Set();
		throw err;
	}
}

const START = '<!-- BACKLOG:START -->';
const END = '<!-- BACKLOG:END -->';

const PILLAR_ORDER = [
	'accessibility',
	'storefront-ux',
	'account-ux',
	'checkout',
	'business',
	'security',
	'admin-ux',
	'perf',
	'i18n',
	'testing',
	'data',
	'infra',
	'growth'
];

const PILLAR_BLURB = {
	accessibility: 'WCAG 2.2 AA oriented checks for keyboard, semantics, contrast, and assistive tech.',
	'storefront-ux': 'Shop discovery, PDP, cart, and marketing surfaces.',
	'account-ux': 'Signed-in customer flows including orders, addresses, and security.',
	checkout: 'Cart through payment placement and post-purchase.',
	business: 'Order lifecycle, inventory, promos, and ops runbooks.',
	security: 'Auth, authz, API hardening, and admin boundaries.',
	'admin-ux': 'Staff panel efficiency, permissions UX, and queues.',
	perf: 'Core Web Vitals, assets, and cache behavior.',
	i18n: 'Paraglide copy, locales, and regional formatting.',
	testing: 'Unit, e2e, and accessibility automation.',
	data: 'Schema, migrations, seeds, and PII handling.',
	infra: 'Deploy, Neon, auth provider, and observability.',
	growth:
		'Post-MVP experiments and partnerships. Runbooks: [docs/growth/README.md](../growth/README.md).'
};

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

function groupKey(item) {
	if (item.route) return item.route;
	if (item.surfaces?.length) return item.surfaces[0];
	return '_global';
}

function renderBacklogSection(items, doneIds) {
	const byPillar = new Map();
	for (const it of items) {
		const list = byPillar.get(it.pillar) ?? [];
		list.push(it);
		byPillar.set(it.pillar, list);
	}

	const lines = [];
	lines.push('');
	lines.push(START);
	lines.push('');
	lines.push('## Detailed improvement backlog');
	lines.push('');
	lines.push(
		'Generated from [`improvement-backlog.yaml`](improvement-backlog.yaml). Regenerate with `pnpm run backlog:roadmap`. Shipped **done** items in the summary above are out of scope for this checklist.'
	);
	lines.push('');
	lines.push('### Pillar summary');
	lines.push('');
	lines.push('| Pillar | Count | P0 | P1 | mvp_my | regional | later |');
	lines.push('| --- | ---: | ---: | ---: | ---: | ---: | ---: |');

	for (const pillar of PILLAR_ORDER) {
		const list = byPillar.get(pillar);
		if (!list?.length) continue;
		const p0 = list.filter((i) => i.priority === 'P0').length;
		const p1 = list.filter((i) => i.priority === 'P1').length;
		const mvp = list.filter((i) => i.horizon === 'mvp_my').length;
		const reg = list.filter((i) => i.horizon === 'regional').length;
		const lat = list.filter((i) => i.horizon === 'later').length;
		lines.push(`| ${pillar} | ${list.length} | ${p0} | ${p1} | ${mvp} | ${reg} | ${lat} |`);
	}
	lines.push('');
	const openCount = items.filter((i) => !doneIds.has(i.id)).length;
	lines.push(`**Total open items:** ${openCount}`);
	lines.push('');

	for (const pillar of PILLAR_ORDER) {
		const list = byPillar.get(pillar);
		if (!list?.length) continue;
		list.sort((a, b) => a.id.localeCompare(b.id));

		lines.push(`## ${pillar}`);
		lines.push('');
		lines.push(PILLAR_BLURB[pillar] ?? '');
		lines.push('');

		const groups = new Map();
		for (const it of list) {
			const g = groupKey(it);
			const bucket = groups.get(g) ?? [];
			bucket.push(it);
			groups.set(g, bucket);
		}
		const groupKeys = [...groups.keys()].sort((a, b) => a.localeCompare(b));

		for (const gk of groupKeys) {
			const label = gk === '_global' ? 'Global' : gk;
			lines.push(`### ${label}`);
			lines.push('');
			for (const it of groups.get(gk)) {
				const acc = it.acceptance ? ` — *acceptance:* ${it.acceptance}` : '';
				const route = it.route ? ` — *route:* \`${it.route}\`` : '';
				const tick = doneIds.has(it.id) ? 'x' : ' ';
				lines.push(`- [${tick}] **${it.priority}** \`${it.id}\` ${it.title}${acc}${route}`);
			}
			lines.push('');
		}
	}

	lines.push('## Master index (IDs)');
	lines.push('');
	lines.push('```text');
	for (const it of items.sort((a, b) => a.id.localeCompare(b.id))) {
		lines.push(it.id);
	}
	lines.push('```');
	lines.push('');
	lines.push(END);
	lines.push('');

	return lines.join('\n');
}

const yamlText = readFileSync(yamlPath, 'utf8');
const items = parseSimpleYaml(yamlText);
const doneIds = loadDoneIds();

let roadmap = readFileSync(roadmapPath, 'utf8');
const startIdx = roadmap.indexOf(START);
const endIdx = roadmap.indexOf(END);

const backlogBlock = renderBacklogSection(items, doneIds);

if (startIdx >= 0 && endIdx > startIdx) {
	const after = endIdx + END.length;
	roadmap = roadmap.slice(0, startIdx) + backlogBlock + (roadmap[after] === '\n' ? '' : '\n') + roadmap.slice(after).replace(/^\n/, '');
} else {
	const trimmed = roadmap.replace(/\n?$/, '\n');
	roadmap = trimmed + backlogBlock;
}

writeFileSync(roadmapPath, roadmap);
const doneInYaml = items.filter((i) => doneIds.has(i.id)).length;
console.info(
	`Updated ${roadmapPath} with ${items.length} backlog items (${doneInYaml} marked done from ${doneIdsPath})`
);