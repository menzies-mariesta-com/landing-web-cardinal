import { fail } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import { parsePageParam, slicePage } from '#lib/account/pagination.ts';
import { getAccountDashboard } from '#lib/server/account/summary.ts';
import { listOrdersForUser } from '#lib/server/orders/index.ts';
import { listWishlist } from '#lib/server/wishlist/index.ts';
import { db } from '#lib/server/db/index.ts';
import * as s from '#lib/server/db/schema';
import { eq } from 'drizzle-orm';
import { publicUrlForKey } from '#lib/server/storage/products.ts';
import { unreadNotificationCount } from '#lib/server/notifications/index.ts';
import { requireUser } from '#lib/server/guards.ts';
import { applyEmailPrefsFromForm } from '#lib/server/account/email-prefs-cookie.ts';

export const load: PageServerLoad = async ({ parent, url }) => {
	const { user } = await parent();
	const dashboard = await getAccountDashboard(user.id);
	const unreadNotifications = await unreadNotificationCount(user.id);
	const orders = await listOrdersForUser(user.id);
	const { page, pageSize } = parsePageParam(url.searchParams.get('page'), 5);
	const { slice, total, page: p, pageSize: size } = slicePage(orders, page, 5);
	const wishlistPreview = (await listWishlist(user.id)).slice(0, 3);
	return {
		dashboard,
		unreadNotifications,
		orderHistory: { items: slice, page: p, pageSize: size, total },
		wishlistPreview
	};
};

export const actions: Actions = {
	saveEmailPrefs: async (event) => {
		requireUser(event);
		return applyEmailPrefsFromForm(event);
	},
	setAvatar: async (event) => {
		const user = event.locals.user!;
		const key = String((await event.request.formData()).get('storageKey') ?? '').trim();
		if (!key.startsWith(`avatars/${user.id}/`)) {
			return fail(400, { avatarError: 'Invalid upload' });
		}
		const image = publicUrlForKey(key);
		await db.update(s.user).set({ image }).where(eq(s.user.id, user.id));
		return { avatarUpdated: true };
	}
};