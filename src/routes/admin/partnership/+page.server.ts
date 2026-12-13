import { fail } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import { db } from '#lib/server/db/index.ts';
import * as s from '#lib/server/db/schema';
import { asc, eq } from 'drizzle-orm';
import { requireAdminPermission } from '#lib/server/admin/guards.ts';
import { listApplicationsForAdmin, reviewApplication } from '#lib/server/partnership/index.ts';

export const load: PageServerLoad = async (event) => {
	await requireAdminPermission(event, 'partnership:view');
	const blocks = await db
		.select()
		.from(s.partnershipPageBlock)
		.orderBy(asc(s.partnershipPageBlock.sortOrder));
	const applications = await listApplicationsForAdmin();
	const plans = await db.select().from(s.partnershipPlan).orderBy(asc(s.partnershipPlan.sortOrder));
	return { plans, blocks, applications };
};

export const actions: Actions = {
	saveHero: async (event) => {
		await requireAdminPermission(event, 'partnership:save_page');
		const fd = await event.request.formData();
		const id = Number(fd.get('id'));
		await db
			.update(s.partnershipPageBlock)
			.set({
				title: String(fd.get('title') ?? ''),
				body: String(fd.get('body') ?? ''),
				updatedAt: new Date()
			})
			.where(eq(s.partnershipPageBlock.id, id));
		return { pageSaved: true };
	},
	review: async (event) => {
		await requireAdminPermission(event, 'partnership:review_applications');
		const fd = await event.request.formData();
		const applicationId = Number(fd.get('applicationId'));
		const decision = String(fd.get('decision'));
		try {
			await reviewApplication({
				applicationId,
				reviewerUserId: event.locals.user!.id,
				approve: decision === 'approve',
				reviewNotes: String(fd.get('reviewNotes') ?? '')
			});
		} catch (e) {
			return fail(400, { message: e instanceof Error ? e.message : 'Review failed' });
		}
		return { reviewed: true };
	}
};