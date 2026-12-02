import { formatMoney } from '#lib/format.ts';
import type { ShopDisplayCurrency } from '#lib/domain/currency.ts';
import { activeBcp47Locale } from '#lib/i18n/locale-bcp47.ts';

export function usdCentsToKyats(usdCents: number, usdToMmk: number): number {
	return Math.round((usdCents / 100) * usdToMmk);
}

export function kyatsToUsdCents(kyats: number, usdToMmk: number): number {
	if (usdToMmk <= 0) return 0;
	return Math.round((kyats / usdToMmk) * 100);
}

/** Convert a major-unit filter amount (USD dollars or whole MMK) to USD cents for queries. */
export function displayMajorToUsdCents(
	amount: number,
	display: ShopDisplayCurrency,
	usdToMmk: number
): number {
	if (display === 'MMK') return kyatsToUsdCents(amount, usdToMmk);
	return Math.round(amount * 100);
}

export function usdCentsToDisplayMajor(
	usdCents: number,
	display: ShopDisplayCurrency,
	usdToMmk: number
): number {
	if (display === 'MMK') return usdCentsToKyats(usdCents, usdToMmk);
	return usdCents / 100;
}

export function formatUsdCatalogCents(
	usdCents: number,
	display: ShopDisplayCurrency,
	usdToMmk: number,
	localeTag = activeBcp47Locale()
): string {
	if (display === 'USD') return formatMoney(usdCents, 'USD', localeTag);
	const kyats = usdCentsToKyats(usdCents, usdToMmk);
	try {
		return new Intl.NumberFormat(localeTag, {
			style: 'currency',
			currency: 'MMK',
			maximumFractionDigits: 0
		}).format(kyats);
	} catch {
		return `MMK ${kyats.toLocaleString(localeTag)}`;
	}
}

export function displayCurrencyLabel(code: ShopDisplayCurrency): string {
	return code === 'MMK' ? 'MMK' : 'USD';
}