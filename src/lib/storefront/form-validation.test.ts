import { describe, expect, it } from 'vitest';
import { validateEmail, validateMessage, validateQty } from './form-validation.ts';

describe('storefront form validation', () => {
	it('rejects invalid email', () => {
		expect(validateEmail('')).toMatchObject({ message: expect.stringContaining('required') });
		expect(validateEmail('not-an-email')).toMatchObject({ message: expect.stringContaining('valid') });
		expect(validateEmail('user@example.com')).toBeNull();
	});

	it('validates quantity bounds', () => {
		expect(validateQty(0)?.message).toMatch(/at least/);
		expect(validateQty(100)?.message).toMatch(/cannot exceed/);
		expect(validateQty(2)).toBeNull();
	});

	it('validates message length', () => {
		expect(validateMessage('short')?.message).toMatch(/at least/);
		expect(validateMessage('Long enough message here')).toBeNull();
	});
});