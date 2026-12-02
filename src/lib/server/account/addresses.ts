import { db } from '#lib/server/db/index.ts';
import * as s from '#lib/server/db/schema';
import { and, eq } from 'drizzle-orm';

export async function setDefaultAddress(userId: string, addressId: number) {
	const [row] = await db
		.select({ id: s.address.id })
		.from(s.address)
		.where(and(eq(s.address.id, addressId), eq(s.address.userId, userId)));
	if (!row) throw new Error('Address not found');

	await db.transaction(async (tx) => {
		await tx.update(s.address).set({ isDefault: 0 }).where(eq(s.address.userId, userId));
		await tx.update(s.address).set({ isDefault: 1 }).where(eq(s.address.id, addressId));
	});
}