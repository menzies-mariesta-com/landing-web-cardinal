import { describe, expect, it } from 'vitest';
import { canTransitionApplication, slugifyOrganizationName } from './marketplace.ts';

describe('canTransitionApplication', () => {
	it('allows draft to submitted', () => {
		expect(canTransitionApplication('draft', 'submitted')).toBe(true);
	});

	it('blocks approved to submitted', () => {
		expect(canTransitionApplication('approved', 'submitted')).toBe(false);
	});
});

describe('slugifyOrganizationName', () => {
	it('normalizes shop names', () => {
		expect(slugifyOrganizationName('  Hello Shop!! ')).toBe('hello-shop');
	});
});