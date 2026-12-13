import { describe, expect, it } from 'vitest';
import {
	buildSellerOnboardingMetrics,
	sellerHealthScore,
	sellerOnboardingEmptyState
} from './seller-onboarding.ts';

describe('seller onboarding model', () => {
	it('flags missing shop name', () => {
		const metrics = buildSellerOnboardingMetrics({
			profile: { displayName: '', slug: 'shop', description: 'Hello world enough text' },
			payouts: { ledgerReachable: true },
			permissions: { canExport: true }
		});
		expect(metrics.some((m) => m.id === 'name' && m.tone === 'urgent')).toBe(true);
	});

	it('shows welcome empty state on blank profile', () => {
		const empty = sellerOnboardingEmptyState({ displayName: '', slug: '', description: '' });
		expect(empty?.ctaHref).toBe('#field-displayName');
	});

	it('improves health when launch checklist passes', () => {
		const bare = buildSellerOnboardingMetrics({
			profile: { displayName: '', slug: '', description: '' },
			payouts: { ledgerReachable: true },
			permissions: { canExport: false }
		});
		const ready = buildSellerOnboardingMetrics({
			profile: { displayName: 'Acme', slug: 'acme', description: 'We sell things.' },
			payouts: { ledgerReachable: true },
			permissions: { canExport: true }
		});
		expect(sellerHealthScore(ready).score).toBeGreaterThan(sellerHealthScore(bare).score);
	});
});