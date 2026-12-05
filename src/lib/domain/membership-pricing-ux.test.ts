import { describe, expect, it } from 'vitest';
import { buildPlanComparisonRows, formatRenewalInTimezone } from './membership-pricing-ux.ts';

describe('membership pricing UX', () => {
	it('builds comparison rows without hidden fees column', () => {
		const rows = buildPlanComparisonRows([
			{ id: 1, name: 'Basic', percentOffBps: 500, freeShipping: false },
			{ id: 2, name: 'Plus', percentOffBps: 1000, freeShipping: true }
		]);
		expect(rows.some((r) => r.id === 'cancel')).toBe(true);
		expect(rows[0].values['1']).toContain('5%');
	});

	it('formats renewal in timezone', () => {
		const s = formatRenewalInTimezone('2026-12-05T10:00:00.000Z', 'Asia/Yangon');
		expect(s).toMatch(/2026/);
	});
});