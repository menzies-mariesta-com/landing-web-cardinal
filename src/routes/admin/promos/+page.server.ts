import type { Actions, PageServerLoad } from './$types';
import { db } from '#lib/server/db/index.ts';
import * as s from '#lib/server/db/schema';
import { parseGroupedAmount } from '#lib/format.ts';
import { requireAdminPermission } from '#lib/server/admin/guards.ts';

export const load: PageServerLoad = async (event) => {
	await requireAdminPermission(event, 'promos:view');
	const coupons = await db.select().from(s.coupon);
	const activeCount = coupons.filter((c) => c.isActive).length;
	return { coupons, activeCount };
};

export const actions: Actions = {
	create: async (event) => {
		await requireAdminPermission(event, 'promos:create');
		const fd = await event.request.formData();
		await db.insert(s.coupon).values({
			code: String(fd.get('code')).toUpperCase(),
			type: String(fd.get('type')) as 'percent' | 'fixed' | 'free_shipping',
			value: Math.floor(parseGroupedAmount(String(fd.get('value') ?? 0)))
		});
		return { created: true };
	}
};