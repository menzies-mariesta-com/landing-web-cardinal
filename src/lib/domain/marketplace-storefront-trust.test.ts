import { describe, expect, it } from 'vitest';
import {
	buildStorefrontTrustSnapshot,
	isSellerVerificationBadgeVisible
} from './marketplace-storefront-trust.ts';

describe('marketplace storefront trust', () => {
	it('shows verification badge when active and partnership approved', () => {
		const trust = buildStorefrontTrustSnapshot({
			organization: {
				id: 1,
				slug: 'acme',
				status: 'active',
				commissionBps: 800,
				createdAt: new Date('2026-01-01T00:00:00Z')
			},
			partnershipApproved: true
		});
		expect(isSellerVerificationBadgeVisible(trust.provenance)).toBe(true);
		expect(trust.slaHours).toBeGreaterThan(0);
	});

	it('hides verification badge when partnership not approved', () => {
		const trust = buildStorefrontTrustSnapshot({
			organization: {
				id: 2,
				slug: 'draft',
				status: 'active',
				commissionBps: 0,
				createdAt: new Date('2026-01-01T00:00:00Z')
			},
			partnershipApproved: false
		});
		expect(isSellerVerificationBadgeVisible(trust.provenance)).toBe(false);
	});
});