import { db } from '#lib/server/db/index.ts';
import * as s from '#lib/server/db/schema';
import { and, eq, isNull, lte } from 'drizzle-orm';
import { sendTransactionalEmail } from '#lib/server/email/send.ts';
import { isSettingEnabled, SETTING_FEATURE_ABANDONED_CART } from '#lib/domain/settings-keys.ts';
import { getSetting } from '#lib/server/settings/index.ts';

const REMIND_DELAY_MS = 60 * 60 * 1000;

/** Record checkout activity for abandoned-cart recovery (env-gated sender). */
export async function touchCheckoutAbandonment(cartId: number, guestEmail?: string) {
	const enabled = isSettingEnabled(await getSetting(SETTING_FEATURE_ABANDONED_CART, '0'));
	if (!enabled) return;

	const remindAfter = new Date(Date.now() + REMIND_DELAY_MS);
	const email = guestEmail?.trim().toLowerCase() || null;

	const [existing] = await db
		.select()
		.from(s.checkoutAbandonment)
		.where(eq(s.checkoutAbandonment.cartId, cartId));

	if (existing) {
		await db
			.update(s.checkoutAbandonment)
			.set({ lastSeenAt: new Date(), guestEmail: email ?? existing.guestEmail, remindAfter })
			.where(eq(s.checkoutAbandonment.id, existing.id));
		return;
	}

	await db.insert(s.checkoutAbandonment).values({ cartId, guestEmail: email, remindAfter });
}

/** Stub queue processor: sends when email API is configured, otherwise dev-log only. */
export async function processDueAbandonedCartReminders() {
	const enabled = isSettingEnabled(await getSetting(SETTING_FEATURE_ABANDONED_CART, '0'));
	if (!enabled) return 0;

	const now = new Date();
	const due = await db
		.select()
		.from(s.checkoutAbandonment)
		.where(
			and(isNull(s.checkoutAbandonment.remindedAt), lte(s.checkoutAbandonment.remindAfter, now))
		);

	let sent = 0;
	for (const row of due) {
		if (!row.guestEmail) continue;
		try {
			await sendTransactionalEmail({
				to: row.guestEmail,
				subject: 'You left items in your cart',
				text: 'Your Cardinal cart is still waiting. Return to checkout when you are ready.'
			});
			await db
				.update(s.checkoutAbandonment)
				.set({ remindedAt: new Date() })
				.where(eq(s.checkoutAbandonment.id, row.id));
			sent++;
		} catch {
			// Provider not configured; leave row for a later cron run.
		}
	}
	return sent;
}
