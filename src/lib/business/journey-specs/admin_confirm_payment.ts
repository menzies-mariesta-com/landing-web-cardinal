/** Integration spec: admin_confirm_payment (BUS journey e2e-spec). */
export const journeySlug = 'admin_confirm_payment' as const;

export const integrationSpec = {
	slug: journeySlug,
	funnelEvent: 'journey_admin_confirm_payment',
	runbook: 'docs/runbooks/journeys/admin_confirm_payment.md'
} as const;
