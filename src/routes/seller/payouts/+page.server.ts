import type { Actions, PageServerLoad } from './$types';
import { db } from '#lib/server/db/index.ts';
import * as s from '#lib/server/db/schema';
import { desc, eq } from 'drizzle-orm';
import { loadSellerPanelContext, requireSellerPermission } from '#lib/server/seller/guards.ts';
import { loadSellerPayoutSnapshot } from '#lib/server/seller/payout-snapshot.ts';

export const load: PageServerLoad = async ({ parent, ...event }) => {
	await requireSellerPermission(event, 'payouts:view');
	const { organization, sellerPermissions } = await parent();
	const [payouts, entries] = await Promise.all([
		loadSellerPayoutSnapshot(organization.id),
		db
			.select()
			.from(s.payoutLedgerEntry)
			.where(eq(s.payoutLedgerEntry.organizationId, organization.id))
			.orderBy(desc(s.payoutLedgerEntry.createdAt))
			.limit(100)
	]);
	const shopQ = organization.slug ? `?shop=${encodeURIComponent(organization.slug)}` : '';
	return {
		stats: { entryCount: entries.length, pendingCents: payouts.pendingCents },
		payouts,
		permissions: { canExport: sellerPermissions.includes('payouts:view') },
		shopQuery: shopQ,
		entries
	};
};

export const actions: Actions = {
	exportCsv: async (event) => {
		await requireSellerPermission(event, 'payouts:view');
		const { ctx } = await loadSellerPanelContext(event);
		const rows = await db
			.select()
			.from(s.payoutLedgerEntry)
			.where(eq(s.payoutLedgerEntry.organizationId, ctx.organization.id))
			.limit(500);
		const lines = [
			'entry_id,amount_cents,currency,note',
			...rows.map((r) => [r.id, r.amountCents, r.currency, (r.note ?? '').replace(/,/g, ' ')].join(','))
		];
		return { exportCsv: lines.join('\n'), filename: `cardinal-payouts-${ctx.organization.slug}.csv` };
	}
};