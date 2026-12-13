import { fail } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import { db } from '#lib/server/db/index.ts';
import * as s from '#lib/server/db/schema';
import { desc, eq } from 'drizzle-orm';
import { requireAdminPermission } from '#lib/server/admin/guards.ts';
import { activateOrganization, createOrganizationForOwner } from '#lib/server/organization/index.ts';

export const load: PageServerLoad = async (event) => {
	await requireAdminPermission(event, 'organizations:view');
	const organizations = await db.select().from(s.organization).orderBy(desc(s.organization.createdAt));
	return { organizations };
};

export const actions: Actions = {
	createPlatform: async (event) => {
		await requireAdminPermission(event, 'organizations:create');
		const fd = await event.request.formData();
		const displayName = String(fd.get('displayName') ?? 'Cardinal Shop').trim();
		const slug = String(fd.get('slug') ?? 'cardinal-shop').trim();
		try {
			await createOrganizationForOwner({
				userId: event.locals.user!.id,
				displayName,
				slug,
				isPlatform: true,
				status: 'active'
			});
		} catch (e) {
			return fail(400, { message: e instanceof Error ? e.message : 'Create failed' });
		}
		return { created: true };
	},
	suspend: async (event) => {
		await requireAdminPermission(event, 'organizations:suspend');
		const orgId = Number((await event.request.formData()).get('organizationId'));
		await db
			.update(s.organization)
			.set({ status: 'suspended', updatedAt: new Date() })
			.where(eq(s.organization.id, orgId));
		return { suspended: true };
	},
	activate: async (event) => {
		await requireAdminPermission(event, 'organizations:create');
		const orgId = Number((await event.request.formData()).get('organizationId'));
		await activateOrganization(orgId);
		return { activated: true };
	}
};