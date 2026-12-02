import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { BUSINESS_JOURNEY_SLUGS, BUSINESS_JOURNEYS } from '#lib/domain/business-journeys.ts';
import { isAnalyticsEventName } from '#lib/analytics/events.ts';

const root = join(import.meta.dirname, '../../..');

describe('business journey integration specs', () => {
	for (const slug of BUSINESS_JOURNEY_SLUGS) {
		const def = BUSINESS_JOURNEYS[slug];
		it(`${slug}: e2e-spec module documents journey`, () => {
			const specPath = join(root, 'src/lib/business/journey-specs', `${slug}.ts`);
			expect(existsSync(specPath)).toBe(true);
			expect(readFileSync(specPath, 'utf8')).toContain(slug);
		});
		it(`${slug}: ops runbook on disk`, () => {
			expect(existsSync(join(root, def.runbookPath))).toBe(true);
		});
		it(`${slug}: funnel metric registered`, () => {
			expect(isAnalyticsEventName(def.funnelEvent)).toBe(true);
		});
	}
});