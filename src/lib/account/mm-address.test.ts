import { describe, expect, it } from 'vitest';
import { validateMmAddress } from './mm-address.ts';

describe('validateMmAddress', () => {
	it('accepts typical Yangon address', () => {
		expect(
			validateMmAddress({
				line1: 'No. 12 Inya Road',
				city: 'Yangon',
				postal: '11181',
				country: 'MM',
				phone: '09123456789'
			}).ok
		).toBe(true);
	});

	it('rejects invalid postal code', () => {
		const r = validateMmAddress({ line1: '123 Street', city: 'Mandalay', postal: '12', country: 'MM' });
		expect(r.ok).toBe(false);
		if (!r.ok) expect(r.field).toBe('postal');
	});
});