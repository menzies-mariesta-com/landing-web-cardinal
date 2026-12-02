import { error, json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { recordAnalyticsEvent } from '#lib/server/analytics/ingest.ts';
import { readConsent } from '#lib/server/shop/preference-cookies.ts';
import { preferencesAllowed } from '#lib/domain/shop-cookies.ts';
import {
	assertRouteSecurityPrelude,
	readValidatedJson,
	safeApiFailure,
	withApiSecurityHeaders
} from '#lib/server/http/route-security-boundary.ts';

export const POST: RequestHandler = async (event) => {
	try {
		assertRouteSecurityPrelude(event, 'api.events');
		if (!preferencesAllowed(readConsent(event.cookies))) {
			return withApiSecurityHeaders(json({ ok: false, reason: 'consent_required' }), 'api.events');
		}
		const body = await readValidatedJson(event, 'api.events');
		await recordAnalyticsEvent({
			name: body.name,
			payload: body.payload,
			path: body.path,
			userId: event.locals.user?.id,
			sessionId: event.locals.session?.id
		});
		return withApiSecurityHeaders(json({ ok: true }), 'api.events');
	} catch (e) {
		safeApiFailure('api.events', e);
	}
};