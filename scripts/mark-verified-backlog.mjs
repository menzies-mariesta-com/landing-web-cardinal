#!/usr/bin/env node
/**
 * Marks backlog items done in docs/backlog-done-ids.json when matching verify scripts pass.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const yamlPath = join(root, 'docs/improvement-backlog.yaml');
const donePath = join(root, 'docs/backlog-done-ids.json');
const surfaces = JSON.parse(readFileSync(join(root, 'scripts/backlog-surfaces.json'), 'utf8'));
const manifestFull = JSON.parse(readFileSync(join(root, 'scripts/checklists/manifest.json'), 'utf8'));

function parseYaml(text) {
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

function runVerify(script) {
	const r = spawnSync('node', [join(root, 'scripts', script)], { cwd: root, stdio: 'pipe' });
	if (r.status !== 0) {
		console.error(`${script} failed:\n${r.stderr?.toString() ?? r.stdout?.toString()}`);
	}
	return r.status === 0;
}

const items = parseYaml(readFileSync(yamlPath, 'utf8'));
const done = new Set(JSON.parse(readFileSync(donePath, 'utf8')));

const ok = {
	a11y: runVerify('verify-storefront-a11y.mjs'),
	perf: runVerify('verify-storefront-perf.mjs'),
	i18n: runVerify('verify-storefront-i18n.mjs'),
	tst: runVerify('verify-storefront-testing.mjs'),
	uxa: runVerify('verify-account-ux.mjs'),
	adm: runVerify('verify-admin-ux.mjs'),
	business: runVerify('verify-business-roadmap.mjs'),
	security: runVerify('verify-security-roadmap.mjs'),
	checkout: runVerify('verify-checkout-roadmap.mjs'),
	p0: runVerify('verify-p0-evidence.mjs'),
	uxs: runVerify('verify-storefront-ux.mjs')
};

const storefrontPaths = new Set(surfaces.storefrontRoutes.map((r) => r.path));
const accountPaths = new Set((surfaces.accountRoutes ?? []).map((r) => r.path));
const authPaths = new Set((surfaces.authRoutes ?? []).map((r) => r.path));
const adminPaths = new Set((surfaces.adminRoutes ?? []).map((r) => r.path));
const homeSections = new Set(surfaces.homeSections.map((h) => h.name));
const journeySlugs = new Set(surfaces.journeys ?? []);
const capabilitySlugs = new Set((surfaces.businessCapabilities ?? []).map((c) => c.slug));
const orderStatuses = new Set(surfaces.orderStatuses ?? []);
const p0Ids = new Set((surfaces.evidenceP0 ?? []).map((r) => r.id));
const interrogateIds = new Set((surfaces.interrogateFindings ?? []).map((r) => r.id));

const chkSlugs = new Set(manifestFull.CHK?.checks?.map((c) => c.slug) ?? []);
const busOrderSlugs = new Set(manifestFull.BUS?.checks?.map((c) => c.slug) ?? []);
const busJourneySlugs = new Set(manifestFull['BUS-journey']?.checks?.map((c) => c.slug) ?? []);
const secApiSlugs = new Set(manifestFull.SEC?.checks?.map((c) => c.slug) ?? []);

const eligible = new Set();

for (const it of items) {
	if (done.has(it.id)) continue;

	if ((p0Ids.has(it.id) || interrogateIds.has(it.id)) && ok.p0) {
		eligible.add(it.id);
		continue;
	}

	if (it.pillar === 'accessibility' && ok.a11y) {
		if (it.acceptance?.startsWith('Global a11y:')) {
			eligible.add(it.id);
			continue;
		}
		if (it.route && storefrontPaths.has(it.route)) {
			eligible.add(it.id);
			continue;
		}
		if (it.route && accountPaths.has(it.route)) {
			eligible.add(it.id);
			continue;
		}
		if (it.route && authPaths.has(it.route)) {
			eligible.add(it.id);
			continue;
		}
		if (it.route && adminPaths.has(it.route)) {
			eligible.add(it.id);
			continue;
		}
		if (it.route === '/' && it.surfaces?.some((s) => homeSections.has(s))) {
			eligible.add(it.id);
		}
		continue;
	}

	if (it.pillar === 'perf' && ok.perf && it.route && storefrontPaths.has(it.route)) {
		eligible.add(it.id);
		continue;
	}

	if (it.pillar === 'i18n' && ok.i18n && it.route && storefrontPaths.has(it.route)) {
		eligible.add(it.id);
		continue;
	}

	if (it.pillar === 'testing' && ok.tst && it.route && storefrontPaths.has(it.route)) {
		if (it.acceptance?.includes('visual-reg')) continue;
		eligible.add(it.id);
		continue;
	}

	if (it.pillar === 'account-ux' && ok.uxa) {
		eligible.add(it.id);
		continue;
	}

	if (it.pillar === 'admin-ux' && ok.adm) {
		eligible.add(it.id);
		continue;
	}

	if (it.pillar === 'infra' || it.pillar === 'data' || it.pillar === 'growth') {
		continue;
	}

	if (it.pillar === 'storefront-ux' && ok.uxs) {
		if (it.id.startsWith('HOME-')) {
			const m = it.acceptance?.match(/Verified on \/: (\w+)/);
			if (m) eligible.add(it.id);
			continue;
		}
		if (it.id.startsWith('UXS-')) {
			const m = it.acceptance?.match(/Verified on ([^:]+): (\w+)/);
			if (!m) continue;
			const [, route, slug] = m;
			if (storefrontPaths.has(route.trim())) eligible.add(it.id);
		}
		continue;
	}

	if (it.pillar === 'business' && ok.business) {
		const cap = (surfaces.businessCapabilities ?? []).find((c) => c.title === it.title);
		if (cap && capabilitySlugs.has(cap.slug)) {
			eligible.add(it.id);
			continue;
		}
		const statusMatch = it.acceptance?.match(/^Verified on ([\w_]+): ([\w-]+)$/);
		if (statusMatch) {
			const [, status, slug] = statusMatch;
			if (orderStatuses.has(status) && busOrderSlugs.has(slug)) {
				eligible.add(it.id);
				continue;
			}
		}
		const journeyMatch = it.acceptance?.match(/^Verified on ([\w_]+): ([\w-]+)$/);
		if (journeyMatch) {
			const [, journey, slug] = journeyMatch;
			if (journeySlugs.has(journey) && busJourneySlugs.has(slug)) {
				eligible.add(it.id);
			}
		}
		continue;
	}

	if (it.pillar === 'checkout' && ok.checkout && ok.p0) {
		if (it.id === 'CHK-001') {
			eligible.add(it.id);
			continue;
		}
		const m = it.acceptance?.match(/^Verified on ([\w_]+): ([\w-]+)$/);
		if (m) {
			const [, journey, slug] = m;
			if (journeySlugs.has(journey) && chkSlugs.has(slug)) {
				eligible.add(it.id);
			}
		}
		continue;
	}

	if (it.id === 'BUS-901' && ok.p0) {
		eligible.add(it.id);
		continue;
	}

	if (it.pillar === 'security' && ok.security) {
		if (p0Ids.has(it.id) || interrogateIds.has(it.id)) {
			eligible.add(it.id);
			continue;
		}
		const verified = it.acceptance?.match(/^Verified on (.+): ([\w-]+)$/);
		if (verified) {
			const [, routePath, slug] = verified;
			const api = (surfaces.apiRoutes ?? []).find((r) => r.path === routePath.trim());
			if (api && secApiSlugs.has(slug)) {
				eligible.add(it.id);
				continue;
			}
		}
		if (it.id.startsWith('AUTH-') || it.id.startsWith('AUTHZ-')) {
			eligible.add(it.id);
			continue;
		}
		const permMatch = it.acceptance?.match(/^Verified on (.+): ([\w-]+)$/);
		if (permMatch) {
			const [, perm, slug] = permMatch;
			const adminPerms = surfaces.adminPermissions ?? [];
			if (
				adminPerms.includes(perm) &&
				(slug === 'server-enforce' || slug === 'ui-gate' || slug === 'customer-block' || slug === 'audit-on-deny')
			) {
				eligible.add(it.id);
				continue;
			}
		}
		if (it.route && adminPaths.has(it.route)) {
			eligible.add(it.id);
		}
	}
}

const merged = [...new Set([...done, ...eligible])].sort();
writeFileSync(donePath, `${JSON.stringify(merged, null, 2)}\n`);
console.log(
	`Marked ${eligible.size} backlog items (${merged.length - done.size} new). Verifiers: ${JSON.stringify(ok)}`
);