import { describe, expect, it } from 'vitest';
import { assertDisplayCurrencyAllowed } from './currency-preference.ts';

describe('assertDisplayCurrencyAllowed', () => {
	it('allows USD regardless of multi-currency flag', () => {
		const r = assertDisplayCurrencyAllowed({ multiCurrencyEnabled: false, requested: 'USD' });
		expect(r.ok).toBe(true);
		if (r.ok) expect(r.currency).toBe('USD');
	});
	it('allows MMK regardless of multi-currency flag', () => {
		const r = assertDisplayCurrencyAllowed({ multiCurrencyEnabled: false, requested: 'MMK' });
		expect(r.ok).toBe(true);
	});
});