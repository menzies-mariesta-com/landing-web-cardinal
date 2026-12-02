/** Integration spec: registered_checkout (BUS journey e2e-spec). */
export const journeySlug = 'registered_checkout' as const;

export const integrationSpec = {
	slug: journeySlug,
	funnelEvent: 'journey_registered_checkout',
	runbook: 'docs/runbooks/journeys/registered_checkout.md'
} as const;
