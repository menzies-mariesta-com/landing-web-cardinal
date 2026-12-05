import { createHash } from 'node:crypto';
import { db } from '#lib/server/db/index.ts';
import * as s from '#lib/server/db/schema';
import { eq } from 'drizzle-orm';

export function hashWebhookPayload(raw: string) {
	return createHash('sha256').update(raw).digest('hex');
}

/** Idempotent stripe webhook processing keyed by Stripe event id. */
export async function beginStripeWebhookEvent(input: {
	externalEventId: string;
	kind: string;
	rawBody: string;
	organizationId?: number | null;
}) {
	const payloadHash = hashWebhookPayload(input.rawBody);
	const [existing] = await db
		.select()
		.from(s.stripeWebhookEvent)
		.where(eq(s.stripeWebhookEvent.externalEventId, input.externalEventId));
	if (existing) return { duplicate: true as const, event: existing };
	const [event] = await db
		.insert(s.stripeWebhookEvent)
		.values({
			externalEventId: input.externalEventId,
			kind: input.kind,
			organizationId: input.organizationId ?? null,
			payloadHash
		})
		.returning();
	return { duplicate: false as const, event };
}