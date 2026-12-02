import { describe, expect, it } from 'vitest';
import { A11Y_ROUTE_CHECKS } from '#lib/a11y/a11y-checks.ts';
import { a11yImplementedForRoute, STOREFRONT_LAYOUT_A11Y } from '#lib/a11y/a11y-route-registry.ts';

describe('a11y route registry', () => {
	it('layout checks are subset of route check tokens', () => {
		for (const check of STOREFRONT_LAYOUT_A11Y) {
			expect(A11Y_ROUTE_CHECKS).toContain(check);
		}
	});

	it('returns implemented checks for storefront routes', () => {
		const home = a11yImplementedForRoute('/');
		expect(home).toContain('keyboard-trap');
		expect(home).toContain('live-toasts');
		const cart = a11yImplementedForRoute('/cart');
		expect(cart).toContain('touch-target');
	});
});