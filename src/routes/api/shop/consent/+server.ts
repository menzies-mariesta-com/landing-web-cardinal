import { json, error } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { applyConsent } from '#lib/server/shop/preference-cookies.ts';
import { DISPLAY_CURRENCY_COOKIE } from '#lib/domain/currency.ts';
import {
	assertRouteSecurityPrelude,
	readValidatedJson,
	safeApiFailure,
	withApiSecurityHeaders
} from '#lib/server/http/route-security-boundary.ts';

export const POST: RequestHandler = async (event) => {
	try {
		assertRouteSecurityPrelude(event, 'api.shop.consent');
		const body = await readValidatedJson(event, 'api.shop.consent');
		const secure = event.url.protocol === 'https:';
		applyConsent(event.cookies, body.choice, secure);
		if (body.choice === 'essential') {
			event.cookies.delete(DISPLAY_CURRENCY_COOKIE, { path: '/' });
		}
		return withApiSecurityHeaders(json({ ok: true, choice: body.choice }), 'api.shop.consent');
	} catch (e) {
		safeApiFailure('api.shop.consent', e);
	}
};