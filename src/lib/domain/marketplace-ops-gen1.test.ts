import { describe, expect, it } from 'vitest';
import {
	CHECKOUT_STOCK_RESERVATION_TTL_MS,
	codRiskScore,
	lowStockVisibilityPolicy,
	partnershipSlaBreached,
	payoutHoldReleaseAt
} from './marketplace-ops-gen1.ts';

describe('marketplace ops gen-1', () => {
	it('reservation TTL is fifteen minutes', () => {
		expect(CHECKOUT_STOCK_RESERVATION_TTL_MS).toBe(900_000);
	});

	it('hides at-zero stock', () => {
		expect(lowStockVisibilityPolicy(0, 5, 'warn')).toBe('hidden');
	});

	it('COD risk rises with large baskets', () => {
		const low = codRiskScore({ regionCode: 'MM', basketCents: 1000, isGuest: false });
		const high = codRiskScore({ regionCode: 'MM', basketCents: 600_00, isGuest: true });
		expect(high).toBeGreaterThan(low);
	});

	it('partnership SLA breach after 72h', () => {
		const submitted = new Date('2026-01-01T00:00:00Z');
		expect(partnershipSlaBreached(submitted, new Date('2026-01-03T00:00:00Z'))).toBe(false);
		expect(partnershipSlaBreached(submitted, new Date('2026-01-05T00:00:00Z'))).toBe(true);
	});

	it('payout hold release after delivery', () => {
		const delivered = new Date('2026-06-01T12:00:00Z');
		const release = payoutHoldReleaseAt(delivered);
		expect(release.getUTCDate()).toBe(8);
	});
});