/** Integration spec: split_shipment_partial (BUS journey e2e-spec). */
export const journeySlug = 'split_shipment_partial' as const;

export const integrationSpec = {
	slug: journeySlug,
	funnelEvent: 'journey_split_shipment_partial',
	runbook: 'docs/runbooks/journeys/split_shipment_partial.md'
} as const;
