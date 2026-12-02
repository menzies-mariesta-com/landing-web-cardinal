import { dev } from '$app/env';
import { buildContentSecurityPolicy } from '#lib/server/http/csp.ts';

/** Baseline security headers for HTML and API responses. */
export function applySecurityHeaders(response: Response): Response {
	const headers = new Headers(response.headers);
	headers.set('X-Content-Type-Options', 'nosniff');
	headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
	headers.set('X-Frame-Options', 'DENY');
	headers.set(
		'Permissions-Policy',
		'camera=(), microphone=(), geolocation=(), payment=()'
	);
	if (!dev) {
		headers.set('Strict-Transport-Security', 'max-age=31536000; includeSubDomains; preload');
	}
	headers.set('Content-Security-Policy', buildContentSecurityPolicy());
	return new Response(response.body, {
		status: response.status,
		statusText: response.statusText,
		headers
	});
}