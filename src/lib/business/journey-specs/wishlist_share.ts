/** Integration spec: wishlist_share (BUS journey e2e-spec). */
export const journeySlug = 'wishlist_share' as const;

export const integrationSpec = {
	slug: journeySlug,
	funnelEvent: 'journey_wishlist_share',
	runbook: 'docs/runbooks/journeys/wishlist_share.md'
} as const;
