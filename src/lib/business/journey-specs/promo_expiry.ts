/** Integration spec: promo_expiry (BUS journey e2e-spec). */
export const journeySlug = 'promo_expiry' as const;

export const integrationSpec = {
	slug: journeySlug,
	funnelEvent: 'journey_promo_expiry',
	runbook: 'docs/runbooks/journeys/promo_expiry.md'
} as const;
