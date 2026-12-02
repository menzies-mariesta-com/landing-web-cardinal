import { describe, expect, it } from 'vitest';
import { normalizeCheckoutAddress } from './checkout-address.ts';

describe('normalizeCheckoutAddress', () => {
	it('expands Yangon alias and normalizes unicode', () => {
		const out = normalizeCheckoutAddress({
			line1: '  NO.12 INYA ROAD ',
			city: 'ygn',
			postal: '11181',
			country: 'MM'
		});
		expect(out.city).toBe('Yangon');
		expect(out.line1).toBe('NO.12 INYA ROAD');
	});
});
