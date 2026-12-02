/** Integration spec: guest_browse_to_checkout (BUS journey e2e-spec). */
export const journeySlug = 'guest_browse_to_checkout' as const;

export const integrationSpec = {
	slug: journeySlug,
	funnelEvent: 'journey_guest_browse_to_checkout',
	runbook: 'docs/runbooks/journeys/guest_browse_to_checkout.md'
} as const;
