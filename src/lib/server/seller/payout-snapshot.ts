import { db } from '#lib/server/db/index.ts';
import * as s from '#lib/server/db/schema';
import { eq, sql } from 'drizzle-orm';

export async function loadSellerPayoutSnapshot(organizationId: number) {
	let pendingCents = 0;
	let ledgerReachable = true;
	try {
		const [row] = await db
			.select({
				total: sql<number>`coalesce(sum(${s.payoutLedgerEntry.amountCents}), 0)::int`
			})
			.from(s.payoutLedgerEntry)
			.where(eq(s.payoutLedgerEntry.organizationId, organizationId));
		pendingCents = row?.total ?? 0;
	} catch {
		ledgerReachable = false;
	}
	return { ledgerReachable, pendingCents };
}