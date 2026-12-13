import type { Actions, PageServerLoad } from './$types';
import { db } from '#lib/server/db/index.ts';
import * as s from '#lib/server/db/schema';
import { and, desc, eq } from 'drizzle-orm';
import { requireAdminPermission } from '#lib/server/admin/guards.ts';

export const load: PageServerLoad = async (event) => {
	await requireAdminPermission(event, 'products:view');
	const rows = await db
		.select({
			product: s.product,
			organization: s.organization
		})
		.from(s.product)
		.innerJoin(s.organization, eq(s.organization.id, s.product.organizationId))
		.where(and(eq(s.product.status, 'draft'), eq(s.organization.isPlatform, false)))
		.orderBy(desc(s.product.createdAt))
		.limit(100);
	return { rows };
};

export const actions: Actions = {
	approve: async (event) => {
		await requireAdminPermission(event, 'products:create');
		const productId = Number((await event.request.formData()).get('productId'));
		await db.update(s.product).set({ status: 'active' }).where(eq(s.product.id, productId));
		return { approved: true };
	},
	reject: async (event) => {
		await requireAdminPermission(event, 'products:create');
		const productId = Number((await event.request.formData()).get('productId'));
		await db.update(s.product).set({ status: 'archived' }).where(eq(s.product.id, productId));
		return { rejected: true };
	}
};