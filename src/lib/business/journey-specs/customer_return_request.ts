/** Integration spec: customer_return_request (BUS journey e2e-spec). */
export const journeySlug = 'customer_return_request' as const;

export const integrationSpec = {
	slug: journeySlug,
	funnelEvent: 'journey_customer_return_request',
	runbook: 'docs/runbooks/journeys/customer_return_request.md'
} as const;
