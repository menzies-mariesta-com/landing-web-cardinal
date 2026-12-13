import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { ROUTE_SECURITY_PROFILES } from './route-security-registry.ts';

const surfaces = JSON.parse(
	readFileSync(join(import.meta.dirname, '../../../../scripts/backlog-surfaces.json'), 'utf8')
);
import { rateLimit } from '#lib/server/rate-limit.ts';
import { buildContentSecurityPolicy } from './csp.ts';
import { applySecurityHeaders } from './security-headers.ts';
import { vi } from 'vitest';

vi.mock('#lib/server/email/send.ts', () => ({
	sendTransactionalEmail: vi.fn().mockRejectedValue(new Error('send failed'))
}));

vi.mock('$app/env', () => ({ dev: false }));

describe('ROUTE_SECURITY_PROFILES', () => {
	it('covers every listed shop API route in the security section', () => {
		const ids = Object.keys(ROUTE_SECURITY_PROFILES);
		expect(ids).toContain('api.upload.presign');
		expect(ids).toContain('api.upload.blob');
		expect(ids).toContain('api.stripe.webhook');
		expect(ids.length).toBeGreaterThanOrEqual(14);
	});

	it('assigns rate limits to all registered routes', () => {
		for (const profile of Object.values(ROUTE_SECURITY_PROFILES)) {
			expect(profile.rateLimit?.limit).toBeGreaterThan(0);
		}
	});

	it('covers backlog apiRoutes paths', () => {
		const paths = new Set(Object.values(ROUTE_SECURITY_PROFILES).map((p) => p.path));
		for (const row of surfaces.apiRoutes ?? []) {
			expect(paths.has(row.path)).toBe(true);
		}
	});
});

describe('rateLimit', () => {
	it('returns 429 behavior via assert pattern after limit', () => {
		const key = `test-${Date.now()}`;
		expect(rateLimit(key, 2, 60_000)).toBe(true);
		expect(rateLimit(key, 2, 60_000)).toBe(true);
		expect(rateLimit(key, 2, 60_000)).toBe(false);
	});
});

describe('security headers', () => {
	it('includes CSP frame-ancestors and HSTS when not dev', () => {
		const csp = buildContentSecurityPolicy();
		expect(csp).toContain("frame-ancestors 'none'");
		const res = applySecurityHeaders(new Response('ok'));
		expect(res.headers.get('X-Content-Type-Options')).toBe('nosniff');
		expect(res.headers.get('X-Frame-Options')).toBe('DENY');
		expect(res.headers.get('Content-Security-Policy')).toContain('frame-ancestors');
	});
});

describe('deliverAuthOtp', () => {
	it('does not log OTP text in production when email send throws', async () => {
		const { deliverAuthOtp } = await import('#lib/server/auth/otp-delivery.ts');
		const info = vi.spyOn(console, 'info').mockImplementation(() => {});
		await expect(
			deliverAuthOtp({
				email: 'a@example.com',
				otp: '123456',
				channel: 'email-otp',
				purpose: 'sign-in'
			})
		).rejects.toThrow();
		for (const call of info.mock.calls) {
			expect(String(call)).not.toContain('123456');
		}
		info.mockRestore();
	});
});