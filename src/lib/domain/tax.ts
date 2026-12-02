import type { AddressSnapshot } from '#lib/server/db/schema';

export type TaxRule = {
	country: string;
	state?: string;
	rateBps: number;
	label?: string;
};

export function parseTaxRules(raw: string): TaxRule[] {
	if (!raw.trim()) return [];
	try {
		const parsed = JSON.parse(raw) as unknown;
		if (!Array.isArray(parsed)) return [];
		return parsed.filter(
			(row): row is TaxRule =>
				typeof row === 'object' &&
				row !== null &&
				typeof (row as TaxRule).country === 'string' &&
				typeof (row as TaxRule).rateBps === 'number'
		);
	} catch {
		return [];
	}
}

export function resolveTaxRule(rules: TaxRule[], address: Pick<AddressSnapshot, 'country' | 'state'>): TaxRule | null {
	const country = (address.country ?? 'MM').toUpperCase();
	const state = address.state?.toUpperCase();
	const stateMatch = rules.find(
		(r) => r.country.toUpperCase() === country && r.state?.toUpperCase() === state
	);
	if (stateMatch) return stateMatch;
	return rules.find((r) => r.country.toUpperCase() === country && !r.state) ?? null;
}

/** Tax on subtotal after discounts, in cents. */
export function quoteTaxCents(taxableSubtotalCents: number, rateBps: number): number {
	if (rateBps <= 0 || taxableSubtotalCents <= 0) return 0;
	return Math.floor((taxableSubtotalCents * rateBps) / 10_000);
}