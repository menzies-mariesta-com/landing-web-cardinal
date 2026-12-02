/** Integration spec: wishlist_to_cart (BUS journey e2e-spec). */
export const journeySlug = 'wishlist_to_cart' as const;

export const integrationSpec = {
	slug: journeySlug,
	funnelEvent: 'journey_wishlist_to_cart',
	runbook: 'docs/runbooks/journeys/wishlist_to_cart.md'
} as const;
