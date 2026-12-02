/** Catalog variant prices are stored in USD cents. */

export const CATALOG_BASE_CURRENCY = 'USD' as const;

export const SHOP_DISPLAY_CURRENCIES = ['USD', 'MMK'] as const;
export type ShopDisplayCurrency = (typeof SHOP_DISPLAY_CURRENCIES)[number];

export const DISPLAY_CURRENCY_COOKIE = 'cardinal_display_currency';

export const SETTING_FX_USD_MMK = 'fx_usd_mmk';

/** MMK received for 1 USD (admin-maintained). */
export const DEFAULT_USD_MMK_RATE = 2100;

export const DEFAULT_SHOP_DISPLAY_CURRENCY: ShopDisplayCurrency = 'MMK';

export function parseShopDisplayCurrency(raw: string | undefined | null): ShopDisplayCurrency {
	if (raw === 'USD') return 'USD';
	if (raw === 'MMK') return 'MMK';
	return DEFAULT_SHOP_DISPLAY_CURRENCY;
}

export function parseUsdMmkRate(raw: string | undefined | null): number {
	const n = Number(raw);
	if (!Number.isFinite(n) || n <= 0) return DEFAULT_USD_MMK_RATE;
	return n;
}