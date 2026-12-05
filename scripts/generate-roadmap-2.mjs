#!/usr/bin/env node
/**
 * Generates `roadmap 2 file.md` — 3000 checkbox items:
 * improvement-backlog.yaml (2344) + roadmap-2 extensions (656).
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildRoadmap2Extensions } from './roadmap-2-extensions.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const yamlPath = join(root, 'docs/improvement-backlog.yaml');
const doneIdsPath = join(root, 'docs/backlog-done-ids.json');
const outPath = join(root, 'roadmap 2 file.md');

const TARGET_TOTAL = 3000;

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
	'growth',
	'marketplace',
	'membership',
	'innovation-ux',
	'ai-commerce',
	'platform',
	'regional',
	'future-primitives',
	'engineering-culture'
];

const PILLAR_BLURB = {
	accessibility: 'WCAG 2.2 AA — keyboard, semantics, contrast, assistive tech.',
	'storefront-ux': 'Discovery, PDP, merchandising, calm commerce UI.',
	'account-ux': 'Signed-in journeys — orders, wallet, security.',
	checkout: 'Cart → pay → post-purchase truth.',
	business: 'Inventory, promos, fulfillment, marketplace money flow.',
	security: 'Auth, authz, uploads, webhooks, admin boundaries.',
	'admin-ux': 'Staff speed, permissions, queues, auditability.',
	perf: 'Core Web Vitals, assets, edge, sustainable compute.',
	i18n: 'Paraglide, locales, MM/EN parity, formatting.',
	testing: 'Vitest, Playwright, axe, journey proofs.',
	data: 'Drizzle schema, migrations, PII, federation-ready IDs.',
	infra: 'Neon, Netlify, workspaces, observability.',
	growth: 'Experiments, partnerships, SEO, loops.',
	marketplace: 'Sellers, orgs, disputes, payouts, trust.',
	membership: 'Plans, benefits, Stripe lifecycle, savings UX.',
	'innovation-ux': 'Cinema-grade storefront craft — simple surfaces, deep delight.',
	'ai-commerce': 'Assistive ML with human gates and explainability.',
	platform: 'APIs, webhooks, sandboxes, partner DX.',
	regional: 'Myanmar-first payments, logistics, copy, numerals.',
	'future-primitives': '10–30y durable protocols — portability, ethics, longevity.',
	'engineering-culture': 'Operability, docs, flags, error budgets.'
};

const HORIZON_LABEL = {
	'now-2y': 'Now → 2 years (ship)',
	'2-5y': '2 → 5 years (marketplace maturity)',
	'5-10y': '5 → 10 years (platform)',
	'10-20y': '10 → 20 years (federated trust)',
	'20-30y': '20 → 30 years (epoch primitives)',
	mvp_my: 'MVP Myanmar',
	regional: 'Regional expansion',
	later: 'Later horizon'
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

function loadDoneIds() {
	try {
		const parsed = JSON.parse(readFileSync(doneIdsPath, 'utf8'));
		if (!Array.isArray(parsed)) return new Set();
		return new Set(parsed.filter((id) => typeof id === 'string' && id.length > 0));
	} catch (err) {
		if (err?.code === 'ENOENT') return new Set();
		throw err;
	}
}

function groupKey(item) {
	if (item.route) return item.route;
	if (item.surfaces?.length) return item.surfaces[0];
	if (item.horizon) return HORIZON_LABEL[item.horizon] ?? item.horizon;
	return '_global';
}

function renderCheckbox(it, doneIds) {
	const tick = doneIds.has(it.id) ? 'x' : ' ';
	const acc = it.acceptance ? ` — *acceptance:* ${it.acceptance}` : '';
	const route = it.route ? ` — *route:* \`${it.route}\`` : '';
	const horizon = it.horizon ? ` — *horizon:* ${it.horizon}` : '';
	const pri = it.priority ?? 'P2';
	return `- [${tick}] **${pri}** \`${it.id}\` ${it.title}${horizon}${acc}${route}`;
}

function main() {
	const yamlItems = parseSimpleYaml(readFileSync(yamlPath, 'utf8'));
	const extensionCount = Math.max(0, TARGET_TOTAL - yamlItems.length);
	if (extensionCount === 0) {
		console.warn(
			`Backlog has ${yamlItems.length} items (≥ ${TARGET_TOTAL}); trimming to first ${TARGET_TOTAL} by id for Roadmap 2.`
		);
	}

	const seenIds = new Set(yamlItems.map((i) => i.id));
	const extensions = buildRoadmap2Extensions(seenIds, extensionCount);
	const backlogSlice =
		yamlItems.length + extensionCount > TARGET_TOTAL
			? yamlItems.slice(0, TARGET_TOTAL - extensionCount)
			: yamlItems;
	const all = [...backlogSlice, ...extensions].sort((a, b) => a.id.localeCompare(b.id));

	if (all.length !== TARGET_TOTAL) {
		throw new Error(`Roadmap 2 must have ${TARGET_TOTAL} items, got ${all.length}`);
	}

	const doneIds = loadDoneIds();
	const doneCount = all.filter((i) => doneIds.has(i.id)).length;
	const openCount = all.length - doneCount;

	const byPillar = new Map();
	for (const it of all) {
		const list = byPillar.get(it.pillar) ?? [];
		list.push(it);
		byPillar.set(it.pillar, list);
	}

	const lines = [];
	lines.push('# Cardinal Roadmap 2 — 30-year innovation ledger');
	lines.push('');
	lines.push(
		'> **Goal:** Ship simple, elegant, feature-rich commerce today — and stay adaptable for three decades through protocols, trust, and craft.'
	);
	lines.push('');
	lines.push('## How to use');
	lines.push('');
	lines.push('- Check **`[x]`** when an item is shipped **and** verified (test, probe, or audit).');
	lines.push('- Regenerate this file: `npm run roadmap2:gen` (after `npm run backlog:regen` if YAML changed).');
	lines.push(
		'- Mark backlog items done via `docs/backlog-done-ids.json` + `npm run mark:backlog-done` — Roadmap 2 respects the same IDs.'
	);
	lines.push('- Parent ledger: [`docs/CARDINAL_ROADMAP.md`](docs/CARDINAL_ROADMAP.md).');
	lines.push('');
	lines.push('## North star');
	lines.push('');
	lines.push('| Principle | Expression |');
	lines.push('| --- | --- |');
	lines.push('| **Simple** | One obvious path per task; defaults beat settings. |');
	lines.push('| **Elegant** | Typography, motion, and density tuned — never noisy. |');
	lines.push('| **Feature-rich** | Marketplace, membership, regional payments, admin depth. |');
	lines.push('| **Future-proof** | Portable data, versioned APIs, ethics hooks, epoch primitives. |');
	lines.push('');
	lines.push('## Progress');
	lines.push('');
	lines.push(`| Metric | Value |`);
	lines.push(`| --- | ---: |`);
	lines.push(`| Total steps | ${all.length} |`);
	lines.push(`| Done | ${doneCount} |`);
	lines.push(`| Open | ${openCount} |`);
	lines.push('');
	lines.push('### By pillar');
	lines.push('');
	lines.push('| Pillar | Total | Done | Open |');
	lines.push('| --- | ---: | ---: | ---: |');
	for (const pillar of PILLAR_ORDER) {
		const list = byPillar.get(pillar);
		if (!list?.length) continue;
		const done = list.filter((i) => doneIds.has(i.id)).length;
		lines.push(`| ${pillar} | ${list.length} | ${done} | ${list.length - done} |`);
	}
	lines.push('');
	lines.push('## Time horizons');
	lines.push('');
	for (const [key, label] of Object.entries(HORIZON_LABEL)) {
		const n = all.filter((i) => i.horizon === key).length;
		if (n) lines.push(`- **${label}** — ${n} items`);
	}
	lines.push('');
	lines.push('---');
	lines.push('');
	lines.push('<!-- ROADMAP2:ITEMS:START -->');
	lines.push('');

	for (const pillar of PILLAR_ORDER) {
		const list = byPillar.get(pillar);
		if (!list?.length) continue;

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

		for (const gk of [...groups.keys()].sort((a, b) => a.localeCompare(b))) {
			const label = gk === '_global' ? 'Global' : gk;
			lines.push(`### ${label}`);
			lines.push('');
			for (const it of groups.get(gk).sort((a, b) => a.id.localeCompare(b.id))) {
				lines.push(renderCheckbox(it, doneIds));
			}
			lines.push('');
		}
	}

	lines.push('<!-- ROADMAP2:ITEMS:END -->');
	lines.push('');

	writeFileSync(outPath, lines.join('\n'), 'utf8');
	console.info(`Wrote ${outPath} — ${all.length} items (${doneCount} done, ${openCount} open)`);
}

main();