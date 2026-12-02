import { db } from '#lib/server/db/index.ts';
import * as s from '#lib/server/db/schema';
import { count, eq } from 'drizzle-orm';
import { listOrdersForUser } from '#lib/server/orders/index.ts';

const ACTIVE_ORDER_STATUSES = [
	'placed',
	'pending_confirmation',
	'confirmed',
	'processing',
	'shipped'
] as const;

export async function getAccountDashboard(userId: string) {
	const [profile] = await db.select().from(s.user).where(eq(s.user.id, userId));
	if (!profile) return null;

	const connectedAccounts = await db
		.select({
			providerId: s.account.providerId,
			createdAt: s.account.createdAt,
			accountId: s.account.accountId
		})
		.from(s.account)
		.where(eq(s.account.userId, userId));

	const orders = await listOrdersForUser(userId);
	const recentOrders = orders.slice(0, 5);

	const [[{ addressCount }], [{ orderCount }], wishlistRows] = await Promise.all([
		db.select({ addressCount: count() }).from(s.address).where(eq(s.address.userId, userId)),
		db.select({ orderCount: count() }).from(s.order).where(eq(s.order.userId, userId)),
		db.select({ id: s.wishlistItem.id }).from(s.wishlistItem).innerJoin(s.wishlist, eq(s.wishlistItem.wishlistId, s.wishlist.id)).where(eq(s.wishlist.userId, userId))
	]);

	const activeOrders = orders.filter((o) =>
		(ACTIVE_ORDER_STATUSES as readonly string[]).includes(o.status)
	).length;

	const lifetimeSpendCents = orders
		.filter((o) => o.paymentStatus !== 'unpaid' && o.paymentStatus !== 'refunded')
		.reduce((sum, o) => sum + o.totalCents, 0);

	return {
		profile,
		connectedAccounts,
		recentOrders,
		stats: {
			orderCount: Number(orderCount ?? 0),
			activeOrders,
			addressCount: Number(addressCount ?? 0),
			wishlistCount: wishlistRows.length,
			lifetimeSpendCents
		}
	};
}