/** Integration spec: admin_fulfill_ship (BUS journey e2e-spec). */
export const journeySlug = 'admin_fulfill_ship' as const;

export const integrationSpec = {
	slug: journeySlug,
	funnelEvent: 'journey_admin_fulfill_ship',
	runbook: 'docs/runbooks/journeys/admin_fulfill_ship.md'
} as const;
