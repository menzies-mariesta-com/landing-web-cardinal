import { formatMoney } from '#lib/format.ts';
import { activeBcp47Locale } from '#lib/i18n/locale-bcp47.ts';

/** Order totals use catalog-base minor units (USD cents or whole MMK kyats). */
export function formatOrderMoney(minor: number, currency: string, localeTag = activeBcp47Locale()): string {
	if (currency === 'MMK') {
		try {
			return new Intl.NumberFormat(localeTag, {
				style: 'currency',
				currency: 'MMK',
				maximumFractionDigits: 0,
				useGrouping: true,
				numberingSystem: 'latn'
			}).format(minor);
		} catch {
			return `MMK ${minor.toLocaleString(localeTag, { useGrouping: true, numberingSystem: 'latn' })}`;
		}
	}
	return formatMoney(minor, currency, localeTag);
}