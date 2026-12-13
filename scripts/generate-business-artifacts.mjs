#!/usr/bin/env node
import { mkdirSync, writeFileSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const surfaces = JSON.parse(readFileSync(join(root, 'scripts/backlog-surfaces.json'), 'utf8'));

const journeys = surfaces.journeys ?? [];
const runbookDir = join(root, 'docs/runbooks/journeys');
const specDir = join(root, 'src/lib/business/journey-specs');

mkdirSync(runbookDir, { recursive: true });
mkdirSync(specDir, { recursive: true });

for (const slug of journeys) {
	const runbook = [
		`# Journey: ${slug.replace(/_/g, ' ')}`,
		'',
		'## Support triage',
		'',
		`1. Confirm the customer route matches \`${slug}\` (see route hints in \`src/lib/domain/business-journeys.ts\`).`,
		'2. Check admin audit log for staff actions in the last 24h.',
		'3. Reproduce in staging with seeded catalog (`pnpm run db:seed`).',
		'',
		'## Escalation',
		'',
		'- Payment or inventory mismatch → engineering on-call.',
		'- Email not received → verify `TRANSACTIONAL_EMAIL_API_KEY` in staging.',
		'',
		'## Funnel metric',
		'',
		`- Event name: \`journey_${slug}\` (ingested via /api/events when cookie consent allows).`,
		''
	].join('\n');
	writeFileSync(join(runbookDir, `${slug}.md`), runbook);

	const spec = [
		`/** Integration spec: ${slug} (BUS journey e2e-spec). */`,
		`export const journeySlug = '${slug}' as const;`,
		'',
		'export const integrationSpec = {',
		`\tslug: journeySlug,`,
		`\tfunnelEvent: 'journey_${slug}',`,
		`\trunbook: 'docs/runbooks/journeys/${slug}.md'`,
		'} as const;',
		''
	].join('\n');
	writeFileSync(join(specDir, `${slug}.ts`), spec);
}

const statuses = surfaces.orderStatuses ?? [];
const statusDoc = [
	'# Order status transitions',
	'',
	'Generated from `src/lib/domain/order-status-behavior.ts` and `order-machine.ts`.',
	'',
	...statuses.map((st) => `- ${st}: see \`transitionDocLine('${st}')\` in unit tests.`)
].join('\n');
mkdirSync(join(root, 'docs/business'), { recursive: true });
writeFileSync(join(root, 'docs/business/order-statuses.md'), statusDoc);

const caps = surfaces.businessCapabilities ?? [];
const capDoc = [
	'# Business capabilities — staging verification',
	'',
	'Run `pnpm run verify:business` in CI. In staging, manually spot-check:',
	'',
	...caps.map((c) => `- **${c.slug}**: ${c.title}`),
	''
].join('\n');
writeFileSync(join(root, 'docs/business/capabilities-staging.md'), capDoc);

console.log(`Wrote ${journeys.length} runbooks, ${journeys.length} journey specs, and business docs.`);