import { db } from '#lib/server/db/index.ts';
import * as s from '#lib/server/db/schema';
import { isAnalyticsEventName, type AnalyticsPayload } from '#lib/analytics/events.ts';

export async function recordAnalyticsEvent(input: {
	name: string;
	payload?: AnalyticsPayload;
	path?: string;
	userId?: string | null;
	sessionId?: string | null;
}) {
	if (!isAnalyticsEventName(input.name)) return;
	await db.insert(s.analyticsEvent).values({
		name: input.name,
		path: input.path ?? null,
		payload: input.payload ?? null,
		userId: input.userId ?? null,
		sessionId: input.sessionId ?? null
	});
}