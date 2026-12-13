import { describe, expect, it } from 'vitest';
import { signAuditExport, verifyAuditExport } from './audit-export.ts';

describe('audit export signing', () => {
	it('round-trips signed bundle', () => {
		const bundle = {
			organizationId: 1,
			generatedAt: '2026-01-01T00:00:00.000Z',
			orders: [],
			disputes: [],
			payouts: []
		};
		const signed = signAuditExport(bundle, 'test-secret');
		const parsed = verifyAuditExport(signed, 'test-secret');
		expect(parsed?.organizationId).toBe(1);
	});
});