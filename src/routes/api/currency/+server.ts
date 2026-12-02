import { json, error } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import {
	DISPLAY_CURRENCY_COOKIE,
	SHOP_DISPLAY_CURRENCIES,
	parseShopDisplayCurrency,
	type ShopDisplayCurrency
} from '#lib/domain/currency.ts';
import { getSetting } from '#lib/server/settings/index.ts';
import {
	assertDisplayCurrencyAllowed,
	CURRENCY_PREFERENCE_SETTING,
	multiCurrencyFlagFromSetting
} from '#lib/domain/currency-preference.ts';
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
		assertRouteSecurityPrelude(event, 'api.currency');
		if (!preferencesAllowed(readConsent(event.cookies))) {
			throw error(403, 'Enable preference cookies to save currency');
		}
		const body = await readValidatedJson(event, 'api.currency');
		const multiEnabled = multiCurrencyFlagFromSetting(
			await getSetting(CURRENCY_PREFERENCE_SETTING, '0')
		);
		const next = parseShopDisplayCurrency(body.currency);
		if (!SHOP_DISPLAY_CURRENCIES.includes(next as ShopDisplayCurrency)) {
			throw error(400, 'Unsupported currency');
		}
		const gate = assertDisplayCurrencyAllowed({ multiCurrencyEnabled: multiEnabled, requested: next });
		if (!gate.ok) throw error(gate.httpStatus, gate.message);
		event.cookies.set(DISPLAY_CURRENCY_COOKIE, next, {
			path: '/',
			maxAge: 60 * 60 * 24 * 365,
			sameSite: 'lax',
			httpOnly: false,
			secure: event.url.protocol === 'https:'
		});
		return withApiSecurityHeaders(json({ currency: next }), 'api.currency');
	} catch (e) {
		safeApiFailure('api.currency', e);
	}
};