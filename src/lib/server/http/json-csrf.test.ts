import { describe, expect, it } from 'vitest';
import { assertSameOriginMutation } from './json-csrf.ts';

describe('assertSameOriginMutation', () => {
	it('allows GET without checks', () => {
		expect(() =>
			assertSameOriginMutation(new Request('https://example.com', { method: 'GET' }))
		).not.toThrow();
	});

	it('blocks cross-site fetch metadata', () => {
		expect(() =>
			assertSameOriginMutation(
				new Request('https://example.com', {
					method: 'POST',
					headers: { 'sec-fetch-site': 'cross-site' }
				})
			)
		).toThrow();
	});
});