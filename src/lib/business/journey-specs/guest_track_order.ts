/** Integration spec: guest_track_order (BUS journey e2e-spec). */
export const journeySlug = 'guest_track_order' as const;

export const integrationSpec = {
	slug: journeySlug,
	funnelEvent: 'journey_guest_track_order',
	runbook: 'docs/runbooks/journeys/guest_track_order.md'
} as const;
