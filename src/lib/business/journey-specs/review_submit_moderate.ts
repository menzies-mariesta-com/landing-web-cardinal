/** Integration spec: review_submit_moderate (BUS journey e2e-spec). */
export const journeySlug = 'review_submit_moderate' as const;

export const integrationSpec = {
	slug: journeySlug,
	funnelEvent: 'journey_review_submit_moderate',
	runbook: 'docs/runbooks/journeys/review_submit_moderate.md'
} as const;
