import { error, isHttpError, isRedirect } from '@sveltejs/kit';
import type { RequestEvent } from '@sveltejs/kit';
import type { z } from 'zod';
import { assertRateLimit, clientRateLimitKey } from '#lib/server/http/rate-limit-response.ts';
import { assertSameOriginMutation } from '#lib/server/http/json-csrf.ts';
import { ROUTE_SECURITY_PROFILES, type RouteSecurityId } from './route-security-registry.ts';
import type { RouteSecurityProfile } from './route-security-types.ts';
import { recordAdminAudit } from '#lib/server/admin/audit.ts';

export function getRouteSecurityProfile(routeId: RouteSecurityId): RouteSecurityProfile {
	return ROUTE_SECURITY_PROFILES[routeId];
}

/** Guards at the API boundary: size, rate limit, CSRF (optional skip for API-key callers). */
export function assertRouteSecurityPrelude(
	event: RequestEvent,
	routeId: RouteSecurityId,
	opts?: { skipCsrf?: boolean }
): void {
	const profile = getRouteSecurityProfile(routeId);
	if (profile.rateLimit) {
		const { bucket, limit, windowMs } = profile.rateLimit;
		assertRateLimit(clientRateLimitKey(event.request, bucket), limit, windowMs);
	}
	if (profile.maxBodyBytes) {
		const raw = event.request.headers.get('content-length');
		if (raw) {
			const len = Number(raw);
			if (Number.isFinite(len) && len > profile.maxBodyBytes) {
				throw error(413, 'Request too large');
			}
		}
	}
	if (profile.csrfOnMutation && !opts?.skipCsrf) {
		assertSameOriginMutation(event.request);
	}
}

export type RouteJsonBody<R extends RouteSecurityId> =
	(typeof ROUTE_SECURITY_PROFILES)[R] extends { bodySchema: infer S }
		? S extends z.ZodType
			? z.infer<S>
			: never
		: never;

export async function readValidatedJson<R extends RouteSecurityId>(
	event: RequestEvent,
	routeId: R
): Promise<RouteJsonBody<R>>;
export async function readValidatedJson<S extends z.ZodType, R extends RouteSecurityId>(
	event: RequestEvent,
	routeId: R,
	schema: S
): Promise<z.infer<S>>;
export async function readValidatedJson<S extends z.ZodType, R extends RouteSecurityId>(
	event: RequestEvent,
	routeId: R,
	schema?: S
): Promise<RouteJsonBody<R> | z.infer<S>> {
	const profile = getRouteSecurityProfile(routeId);
	const zodSchema = (schema ?? profile.bodySchema) as z.ZodType | undefined;
	if (!zodSchema) {
		throw error(500, 'Misconfigured route validation');
	}
	let raw: unknown;
	try {
		raw = await event.request.json();
	} catch {
		throw error(400, 'Invalid JSON');
	}
	const parsed = zodSchema.safeParse(raw);
	if (!parsed.success) {
		throw error(400, 'Invalid request');
	}
	return parsed.data as RouteJsonBody<R> | z.infer<S>;
}

export async function recordPermissionDenied(event: RequestEvent, permission: string): Promise<void> {
	await recordAdminAudit({
		actorUserId: event.locals.user?.id ?? null,
		action: 'permission_denied',
		resource: permission,
		detail: { path: event.url.pathname, method: event.request.method }
	});
}

/** Attach explicit API CORS policy marker (same-origin JSON APIs are not wide-open). */
export function withApiSecurityHeaders(response: Response, routeId: RouteSecurityId): Response {
	const profile = getRouteSecurityProfile(routeId);
	const headers = new Headers(response.headers);
	headers.set('X-Content-Type-Options', 'nosniff');
	headers.set('X-Cardinal-Api-Cors', profile.cors);
	if (profile.cors === 'same-origin-only') {
		headers.set('Cache-Control', 'no-store');
	}
	return new Response(response.body, {
		status: response.status,
		statusText: response.statusText,
		headers
	});
}

/** Map unexpected errors to safe API responses (no stack traces). */
export function safeApiFailure(routeId: RouteSecurityId, err: unknown): never {
	const profile = getRouteSecurityProfile(routeId);
	if (isRedirect(err) || isHttpError(err)) {
		throw err;
	}
	if (err instanceof Error && err.message === 'Object storage is not configured') {
		throw error(503, 'Uploads unavailable');
	}
	if (err instanceof Error && (err.message === 'File too large' || err.message === 'Invalid content type')) {
		throw error(400, 'Invalid upload');
	}
	throw error(500, profile.path.includes('webhook') ? 'Webhook processing failed' : 'Request failed');
}