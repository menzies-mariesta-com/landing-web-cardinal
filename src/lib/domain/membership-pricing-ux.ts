/** Membership pricing page UX rules (no dark patterns). */

export type PlanCompareRow = {
	id: string;
	label: string;
	values: Record<string, string | boolean>;
};

export function buildPlanComparisonRows(
	plans: { id: number; name: string; percentOffBps: number; freeShipping: boolean }[]
): PlanCompareRow[] {
	const keys = plans.map((p) => String(p.id));
	return [
		{
			id: 'discount',
			label: 'Order discount',
			values: Object.fromEntries(
				plans.map((p) => [String(p.id), `${(p.percentOffBps / 100).toFixed(0)}% off eligible items`])
			)
		},
		{
			id: 'shipping',
			label: 'Free shipping perk',
			values: Object.fromEntries(plans.map((p) => [String(p.id), p.freeShipping]))
		},
		{
			id: 'cancel',
			label: 'Cancel anytime',
			values: Object.fromEntries(plans.map((p) => [String(p.id), true]))
		}
	].map((row) => ({
		...row,
		values: Object.fromEntries(keys.map((k) => [k, row.values[k] ?? '—']))
	}));
}

export function formatRenewalInTimezone(iso: string, timeZone: string): string {
	const d = new Date(iso);
	if (Number.isNaN(d.getTime())) return '—';
	return new Intl.DateTimeFormat(undefined, {
		dateStyle: 'medium',
		timeStyle: 'short',
		timeZone
	}).format(d);
}

export function prorationHint(changingPlan: boolean): string | null {
	if (!changingPlan) return null;
	return 'Plan changes are prorated. Your next renewal date stays the same unless you change billing interval.';
}