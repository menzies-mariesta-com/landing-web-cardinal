import { describe, expect, it } from 'vitest';
import { assertDisplayCurrencyAllowed } from './currency-preference.ts';

describe('assertDisplayCurrencyAllowed (BUS-901)', () => {
	it('returns 403 for USD when multi-currency flag is off', () => {
		const r = assertDisplayCurrencyAllowed({ multiCurrencyEnabled: false, requested: 'USD' });
		expect(r.ok).toBe(false);
		if (!r.ok) expect(r.httpStatus).toBe(403);
	});
	it('allows MMK when multi-currency flag is off', () => {
		const r = assertDisplayCurrencyAllowed({ multiCurrencyEnabled: false, requested: 'MMK' });
		expect(r.ok).toBe(true);
	});
	it('allows USD when multi-currency flag is on', () => {
		const r = assertDisplayCurrencyAllowed({ multiCurrencyEnabled: true, requested: 'USD' });
		expect(r.ok).toBe(true);
	});
});