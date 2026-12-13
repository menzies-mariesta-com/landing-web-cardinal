import { formatMoney, parseGroupedAmount } from '#lib/format.ts';
import type { CatalogBaseCurrency, ShopDisplayCurrency } from '#lib/domain/currency.ts';
import { activeBcp47Locale } from '#lib/i18n/locale-bcp47.ts';

export function usdCentsToKyats(usdCents: number, usdToMmk: number): number {
	return Math.round((usdCents / 100) * usdToMmk);
}

export function kyatsToUsdCents(kyats: number, usdToMmk: number): number {
	if (usdToMmk <= 0) return 0;
	return Math.round((kyats / usdToMmk) * 100);
}

function formatMmkKyats(kyats: number, localeTag: string): string {
	try {
		return new Intl.NumberFormat(localeTag, {
			style: 'currency',
			currency: 'MMK',
			maximumFractionDigits: 0,
			useGrouping: true,
			numberingSystem: 'latn'
		}).format(kyats);
	} catch {
		return `MMK ${kyats.toLocaleString(localeTag, { useGrouping: true, numberingSystem: 'latn' })}`;
	}
}

/** Convert catalog-base minor units to USD cents (canonical FX pivot). */
export function catalogMinorToUsdCents(
	minor: number,
	catalogBase: CatalogBaseCurrency,
	usdToMmk: number
): number {
	if (catalogBase === 'USD') return minor;
	return kyatsToUsdCents(minor, usdToMmk);
}

/** Convert catalog-base minor units to whole MMK kyats. */
export function catalogMinorToKyats(
	minor: number,
	catalogBase: CatalogBaseCurrency,
	usdToMmk: number
): number {
	if (catalogBase === 'MMK') return minor;
	return usdCentsToKyats(minor, usdToMmk);
}

/** Display major units (USD dollars or whole MMK) for a catalog-base minor amount. */
export function catalogMinorToDisplayMajor(
	minor: number,
	display: ShopDisplayCurrency,
	catalogBase: CatalogBaseCurrency,
	usdToMmk: number
): number {
	if (display === catalogBase) {
		if (display === 'USD') return minor / 100;
		return minor;
	}
	if (display === 'MMK') return catalogMinorToKyats(minor, catalogBase, usdToMmk);
	return catalogMinorToUsdCents(minor, catalogBase, usdToMmk) / 100;
}

/** Convert a major-unit filter amount in the shopper's display currency to catalog-base minor units. */
export function displayMajorToCatalogMinor(
	amount: number,
	display: ShopDisplayCurrency,
	catalogBase: CatalogBaseCurrency,
	usdToMmk: number
): number {
	if (display === catalogBase) {
		if (display === 'USD') return Math.round(amount * 100);
		return Math.round(amount);
	}
	const usdCents =
		display === 'MMK' ? kyatsToUsdCents(amount, usdToMmk) : Math.round(amount * 100);
	if (catalogBase === 'USD') return usdCents;
	return usdCentsToKyats(usdCents, usdToMmk);
}

/** @deprecated Use {@link displayMajorToCatalogMinor} with catalog base. */
export function displayMajorToUsdCents(
	amount: number,
	display: ShopDisplayCurrency,
	usdToMmk: number,
	catalogBase: CatalogBaseCurrency = 'USD'
): number {
	return displayMajorToCatalogMinor(amount, display, catalogBase, usdToMmk);
}

/** @deprecated Use {@link catalogMinorToDisplayMajor}. */
export function usdCentsToDisplayMajor(
	minor: number,
	display: ShopDisplayCurrency,
	usdToMmk: number,
	catalogBase: CatalogBaseCurrency = 'USD'
): number {
	return catalogMinorToDisplayMajor(minor, display, catalogBase, usdToMmk);
}

export function formatCatalogMinor(
	minor: number,
	catalogBase: CatalogBaseCurrency,
	display: ShopDisplayCurrency,
	usdToMmk: number,
	localeTag = activeBcp47Locale()
): string {
	if (display === catalogBase) {
		if (display === 'USD') return formatMoney(minor, 'USD', localeTag);
		return formatMmkKyats(minor, localeTag);
	}
	if (display === 'USD') {
		const usdCents = catalogMinorToUsdCents(minor, catalogBase, usdToMmk);
		return formatMoney(usdCents, 'USD', localeTag);
	}
	const kyats = catalogMinorToKyats(minor, catalogBase, usdToMmk);
	return formatMmkKyats(kyats, localeTag);
}

/** @deprecated Use {@link formatCatalogMinor} with catalog base. */
export function formatUsdCatalogCents(
	minor: number,
	display: ShopDisplayCurrency,
	usdToMmk: number,
	catalogBase: CatalogBaseCurrency = 'USD'
): string {
	return formatCatalogMinor(minor, catalogBase, display, usdToMmk);
}

/** JSON-LD / structured data major amount string in a target display currency. */
export function catalogMinorToDisplayMajorString(
	minor: number,
	targetDisplay: ShopDisplayCurrency,
	catalogBase: CatalogBaseCurrency,
	usdToMmk: number
): string {
	const major = catalogMinorToDisplayMajor(minor, targetDisplay, catalogBase, usdToMmk);
	if (targetDisplay === 'USD') return major.toFixed(2);
	return String(Math.round(major));
}

export function displayCurrencyLabel(code: ShopDisplayCurrency): string {
	return code === 'MMK' ? 'MMK' : 'USD';
}

/** Parse admin product price input into catalog-base minor units. */
export function parseAdminPriceToCatalogMinor(
	raw: string | number,
	catalogBase: CatalogBaseCurrency
): number {
	const n = parseGroupedAmount(raw);
	if (!Number.isFinite(n) || n < 0) return 0;
	if (catalogBase === 'MMK') return Math.round(n);
	return Math.round(n * 100);
}

/** Convert catalog-base minor units to minor units in the shopper settlement currency. */
export function catalogMinorToSettlementMinor(
	minor: number,
	lineCatalogBase: CatalogBaseCurrency,
	settlement: ShopDisplayCurrency,
	usdToMmk: number
): number {
	if (lineCatalogBase === settlement) return minor;
	const usdCents = catalogMinorToUsdCents(minor, lineCatalogBase, usdToMmk);
	if (settlement === 'USD') return usdCents;
	return usdCentsToKyats(usdCents, usdToMmk);
}

export function sumCatalogLinesInSettlementMinor(
	lines: { minor: number; qty: number; lineCatalogBase: CatalogBaseCurrency }[],
	settlement: ShopDisplayCurrency,
	usdToMmk: number
): number {
	return lines.reduce(
		(sum, line) =>
			sum +
			catalogMinorToSettlementMinor(line.minor * line.qty, line.lineCatalogBase, settlement, usdToMmk),
		0
	);
}

/** Opposite display currency for secondary checkout labels. */
export function alternateShopDisplayCurrency(
	catalogBase: CatalogBaseCurrency
): ShopDisplayCurrency {
	return catalogBase === 'USD' ? 'MMK' : 'USD';
}