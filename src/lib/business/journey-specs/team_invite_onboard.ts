/** Integration spec: team_invite_onboard (BUS journey e2e-spec). */
export const journeySlug = 'team_invite_onboard' as const;

export const integrationSpec = {
	slug: journeySlug,
	funnelEvent: 'journey_team_invite_onboard',
	runbook: 'docs/runbooks/journeys/team_invite_onboard.md'
} as const;
