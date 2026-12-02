import type { Actions, PageServerLoad } from './$types';
import { parsePageParam, slicePage } from '#lib/account/pagination.ts';
import { listWishlist } from '#lib/server/wishlist/index.ts';
import { db } from '#lib/server/db/index.ts';
import * as s from '#lib/server/db/schema';
import { and, eq } from 'drizzle-orm';
import { fail } from '@sveltejs/kit';

export const load: PageServerLoad = async ({ parent, url }) => {
	const { user } = await parent();
	const all = await listWishlist(user.id);
	const { page, pageSize } = parsePageParam(url.searchParams.get('page'));
	const { slice, total, page: p, pageSize: size } = slicePage(all, page);
	return { items: slice, page: p, pageSize: size, totalItems: total };
};

export const actions: Actions = {
	remove: async (event) => {
		const user = event.locals.user!;
		const fd = await event.request.formData();
		const itemId = Number(fd.get('itemId'));
		const confirm = String(fd.get('confirm') ?? '');
		if (confirm.toUpperCase() !== 'DELETE') return fail(400, { message: 'Type DELETE to remove.' });
		if (!Number.isFinite(itemId)) return fail(400, { message: 'Invalid item' });
		const [wish] = await db.select().from(s.wishlist).where(eq(s.wishlist.userId, user.id)).limit(1);
		if (!wish) return fail(404, { message: 'Wish list not found' });
		await db
			.delete(s.wishlistItem)
			.where(and(eq(s.wishlistItem.wishlistId, wish.id), eq(s.wishlistItem.id, itemId)));
		return { removed: true };
	}
};