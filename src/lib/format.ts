import { activeBcp47Locale } from '#lib/i18n/locale-bcp47.ts';

export function formatMoney(cents: number, currency = 'MMK', localeTag = activeBcp47Locale()): string {
	const amount = cents / 100;
	try {
		return new Intl.NumberFormat(localeTag, { style: 'currency', currency }).format(amount);
	} catch {
		return `${currency} ${amount.toLocaleString(localeTag)}`;
	}
}