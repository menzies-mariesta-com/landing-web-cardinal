import { describe, expect, it } from 'vitest';
import { applyCoupon } from './coupon';

describe('applyCoupon', () => {
	it('returns 0 for empty code', async () => {
		expect(await applyCoupon(undefined, 10000)).toBe(0);
	});
});
