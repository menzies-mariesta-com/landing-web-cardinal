/** Integration spec: notification_read (BUS journey e2e-spec). */
export const journeySlug = 'notification_read' as const;

export const integrationSpec = {
	slug: journeySlug,
	funnelEvent: 'journey_notification_read',
	runbook: 'docs/runbooks/journeys/notification_read.md'
} as const;
