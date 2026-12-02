/** Integration spec: admin_return_approve (BUS journey e2e-spec). */
export const journeySlug = 'admin_return_approve' as const;

export const integrationSpec = {
	slug: journeySlug,
	funnelEvent: 'journey_admin_return_approve',
	runbook: 'docs/runbooks/journeys/admin_return_approve.md'
} as const;
