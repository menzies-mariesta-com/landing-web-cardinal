import { describe, expect, it } from 'vitest';
import { parseTaxRules, quoteTaxCents, resolveTaxRule } from './tax.ts';

describe('tax', () => {
	it('quotes bps', () => {
		expect(quoteTaxCents(10_000, 700)).toBe(700);
	});

	it('resolves country rule', () => {
		const rules = parseTaxRules(`[{"country":"MM","rateBps":0},{"country":"TH","rateBps":700}]`);
		expect(resolveTaxRule(rules, { country: 'TH' })?.rateBps).toBe(700);
	});
});