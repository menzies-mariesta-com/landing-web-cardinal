import { describe, expect, it } from 'vitest';
import { resolveCheckoutCouponCode } from './checkout-coupon.ts';

describe('resolveCheckoutCouponCode', () => {
	it('uses checkout code when cart empty', () => {
		expect(resolveCheckoutCouponCode(undefined, 'save10').code).toBe('SAVE10');
	});

	it('rejects stacking two different codes', () => {
		const r = resolveCheckoutCouponCode('SAVE10', 'FREESHIP');
		expect(r.stackingError).toMatch(/one promo/i);
	});
});
