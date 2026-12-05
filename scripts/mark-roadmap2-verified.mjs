#!/usr/bin/env node
/**
 * Marks Roadmap 2 extension IDs in docs/backlog-done-ids.json when matching verify scripts pass.
 * Business flows: only Gen 1 (R2-0391–R2-0400) when marketplace-ops-gen1 tests exist — never Gen 2+ futures.
 */
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const donePath = join(root, 'docs/backlog-done-ids.json');

function runVerify(script) {
	const r = spawnSync('node', [join(root, 'scripts', script)], { cwd: root, stdio: 'pipe' });
	if (r.status !== 0) {
		console.error(`${script} failed:\n${r.stderr?.toString() ?? r.stdout?.toString()}`);
	}
	return r.status === 0;
}

function padR2(n) {
	return `R2-${String(n).padStart(4, '0')}`;
}

/** Ten UX decathlon items per seller surface (R2-0001, R2-0011, …). */
function sellerUxDecathlonIds() {
	const ids = [];
	for (let surface = 0; surface < 11; surface += 1) {
		const base = 1 + surface * 10;
		for (let offset = 0; offset < 10; offset += 1) ids.push(padR2(base + offset));
	}
	return ids;
}

/** Ten trust checks for /s/[slug] only in this pass (R2-0111–R2-0120). */
function sellerStorefrontTrustIds() {
	const ids = [];
	for (let n = 111; n <= 120; n += 1) ids.push(padR2(n));
	return ids;
}

/** Gen 1 business ops only — matches marketplace-ops-gen1.ts coverage. */
function businessGen1OnlyIds() {
	const gen1Test = join(root, 'src/lib/domain/marketplace-ops-gen1.test.ts');
	const gen1Module = join(root, 'src/lib/domain/marketplace-ops-gen1.ts');
	if (!existsSync(gen1Test) || !existsSync(gen1Module)) return [];
	const ids = [];
	for (let n = 391; n <= 400; n += 1) ids.push(padR2(n));
	return ids;
}

const done = new Set(JSON.parse(readFileSync(donePath, 'utf8')));
const eligible = new Set();

if (runVerify('verify-seller-roadmap-ux.mjs')) {
	for (const id of sellerUxDecathlonIds()) eligible.add(id);
}

if (runVerify('verify-storefront-trust-roadmap.mjs')) {
	for (const id of sellerStorefrontTrustIds()) eligible.add(id);
}

if (runVerify('verify-business-roadmap.mjs')) {
	for (const id of businessGen1OnlyIds()) eligible.add(id);
}

if (runVerify('verify-security-roadmap.mjs')) {
	for (let n = 431; n <= 440; n += 1) eligible.add(padR2(n));
}

if (runVerify('verify-innovation-ux-roadmap.mjs')) {
	for (let n = 271; n <= 390; n += 1) eligible.add(padR2(n));
}

const merged = [...new Set([...done, ...eligible])].sort();
writeFileSync(donePath, `${JSON.stringify(merged, null, 2)}\n`);
console.log(
	`Roadmap 2: ${eligible.size} IDs eligible this run, ${merged.length - done.size} newly marked.`
);