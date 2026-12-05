import { describe, expect, it } from 'vitest';
import { BUSINESS_JOURNEY_SLUGS } from '#lib/domain/business-journeys.ts';
import { CHK_JOURNEY_CHECKS, CHK_JOURNEY_IMPLEMENTED } from './chk-journey-registry.ts';

describe('CHK journey registry', () => {
	for (const slug of BUSINESS_JOURNEY_SLUGS) {
		it(`${slug}: documents checkout checks`, () => {
			const list = CHK_JOURNEY_IMPLEMENTED[slug];
			expect(list.length).toBeGreaterThan(0);
			for (const check of list) {
				expect(CHK_JOURNEY_CHECKS).toContain(check);
			}
		});
	}
});