/**
 * Catalog variant `price_cents` stores minor units in the admin catalog base currency
 * (USD → cents, MMK → whole kyats).
 */

export const CATALOG_BASE_CURRENCIES = ['USD', 'MMK'] as const;
export type CatalogBaseCurrency = (typeof CATALOG_BASE_CURRENCIES)[number];

/** Default catalog base when the setting is unset (matches legacy USD-cent rows). */
export const DEFAULT_CATALOG_BASE_CURRENCY: CatalogBaseCurrency = 'USD';

export const SETTING_CATALOG_BASE_CURRENCY = 'catalog_base_currency';

/** @deprecated Use resolved setting via `parseCatalogBaseCurrency`; kept for labels/print fallbacks. */
export const CATALOG_BASE_CURRENCY = DEFAULT_CATALOG_BASE_CURRENCY;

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

export function parseCatalogBaseCurrency(raw: string | undefined | null): CatalogBaseCurrency {
	if (raw === 'MMK') return 'MMK';
	if (raw === 'USD') return 'USD';
	return DEFAULT_CATALOG_BASE_CURRENCY;
}

/** Per-product price entry currency (same codes as catalog base). */
export function parseProductPriceCurrency(raw: string | undefined | null): CatalogBaseCurrency {
	return parseCatalogBaseCurrency(raw);
}