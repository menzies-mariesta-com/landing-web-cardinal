/** Integration spec: compare_to_checkout (BUS journey e2e-spec). */
export const journeySlug = 'compare_to_checkout' as const;

export const integrationSpec = {
	slug: journeySlug,
	funnelEvent: 'journey_compare_to_checkout',
	runbook: 'docs/runbooks/journeys/compare_to_checkout.md'
} as const;
