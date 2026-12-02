import { describe, expect, it } from 'vitest';
import { buildContentSecurityPolicy } from './csp.ts';

describe('buildContentSecurityPolicy', () => {
	it('includes frame-ancestors and form-action', () => {
		const csp = buildContentSecurityPolicy();
		expect(csp).toContain("frame-ancestors 'none'");
		expect(csp).toContain("form-action 'self'");
	});
});