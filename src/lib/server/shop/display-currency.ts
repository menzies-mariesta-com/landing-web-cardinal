import type { RequestEvent } from '@sveltejs/kit';
import {
	DEFAULT_SHOP_DISPLAY_CURRENCY,
	DISPLAY_CURRENCY_COOKIE,
	parseShopDisplayCurrency,
	type ShopDisplayCurrency
} from '#lib/domain/currency.ts';

export function shopDisplayCurrencyFromCookies(
	cookies: RequestEvent['cookies']
): ShopDisplayCurrency {
	const raw = cookies.get(DISPLAY_CURRENCY_COOKIE);
	return raw ? parseShopDisplayCurrency(raw) : DEFAULT_SHOP_DISPLAY_CURRENCY;
}