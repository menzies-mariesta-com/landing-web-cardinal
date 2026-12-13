import { activeBcp47Locale } from '#lib/i18n/locale-bcp47.ts';

const groupedNumberOpts = (maximumFractionDigits: number): Intl.NumberFormatOptions => {
	const opts: Intl.NumberFormatOptions = {
		useGrouping: true,
		numberingSystem: 'latn',
		maximumFractionDigits
	};
	if (maximumFractionDigits > 0) {
		opts.minimumFractionDigits = maximumFractionDigits;
	}
	return opts;
};

export function formatGroupedAmount(
	value: number,
	maximumFractionDigits = 0,
	localeTag = activeBcp47Locale()
): string {
	return new Intl.NumberFormat(localeTag, groupedNumberOpts(maximumFractionDigits)).format(value);
}

export function parseGroupedAmount(raw: string | number): number {
	if (typeof raw === 'number') {
		if (!Number.isFinite(raw) || raw < 0) return 0;
		return raw;
	}
	const n = Number(String(raw).replace(/,/g, '').replace(/\s/g, ''));
	if (!Number.isFinite(n) || n < 0) return 0;
	return n;
}

export function formatMoney(cents: number, currency = 'MMK', localeTag = activeBcp47Locale()): string {
	const amount = cents / 100;
	try {
		return new Intl.NumberFormat(localeTag, {
			style: 'currency',
			currency,
			useGrouping: true,
			numberingSystem: 'latn'
		}).format(amount);
	} catch {
		return `${currency} ${formatGroupedAmount(amount, currency === 'MMK' ? 0 : 2, localeTag)}`;
	}
}