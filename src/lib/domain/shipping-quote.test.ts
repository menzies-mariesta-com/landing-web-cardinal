import { describe, expect, it } from 'vitest';
import { quoteShippingCents } from './shipping-quote.ts';

describe('quoteShippingCents', () => {
	it('applies free threshold', () => {
		expect(
			quoteShippingCents({ type: 'free_threshold', amountCents: 800, freeOverCents: 5000 }, 6000, 0)
		).toBe(0);
	});

	it('charges per kg for weight rules', () => {
		expect(quoteShippingCents({ type: 'weight', perKgCents: 300 }, 1000, 1500)).toBe(600);
	});
});
