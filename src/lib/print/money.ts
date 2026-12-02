import { formatMoney } from '#lib/format.ts';

export function formatOrderMoney(cents: number, currency: string): string {
	return formatMoney(cents, currency);
}