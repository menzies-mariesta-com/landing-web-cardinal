/** Integration spec: csv_product_import (BUS journey e2e-spec). */
export const journeySlug = 'csv_product_import' as const;

export const integrationSpec = {
	slug: journeySlug,
	funnelEvent: 'journey_csv_product_import',
	runbook: 'docs/runbooks/journeys/csv_product_import.md'
} as const;
