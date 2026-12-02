import { error } from '@sveltejs/kit';
import { ORIGIN } from '$app/env/private';

const MUTATING = new Set(['POST', 'PUT', 'PATCH', 'DELETE']);

/**
 * CSRF guard for state-changing JSON API routes from the browser.
 * Rejects cross-site posts; requires Origin or Sec-Fetch-Site same-origin/same-site when present.
 */
export function assertSameOriginMutation(request: Request): void {
	if (!MUTATING.has(request.method)) return;

	const fetchSite = request.headers.get('sec-fetch-site');
	if (fetchSite === 'cross-site') {
		throw error(403, 'Cross-site request blocked');
	}

	const expected = ORIGIN?.trim();
	if (!expected) return;

	const origin = request.headers.get('origin');
	if (origin && origin !== expected) {
		throw error(403, 'Invalid origin');
	}

	const referer = request.headers.get('referer');
	if (!origin && referer) {
		try {
			const refOrigin = new URL(referer).origin;
			if (refOrigin !== new URL(expected).origin) {
				throw error(403, 'Invalid referer');
			}
		} catch {
			throw error(403, 'Invalid referer');
		}
	}
}