import { fail, redirect } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import { requireUser } from '#lib/server/guards.ts';
import {
	getLatestApplicationForUser,
	getOrCreateDraftApplication,
	listActivePartnershipPlans,
	submitApplication,
	updateDraftApplication
} from '#lib/server/partnership/index.ts';
import { parseStaleUpdatedAt } from '#lib/domain/seller-route-ux.ts';
import { db } from '#lib/server/db/index.ts';
import * as s from '#lib/server/db/schema';
import { eq } from 'drizzle-orm';

export const load: PageServerLoad = async (event) => {
	const user = requireUser(event);
	const [plans, application] = await Promise.all([
		listActivePartnershipPlans(),
		getLatestApplicationForUser(user.id)
	]);
	const planSlug = event.url.searchParams.get('plan')?.trim();
	const planFromQuery = planSlug ? plans.find((p) => p.slug === planSlug) : undefined;
	const draft =
		application?.status === 'draft'
			? application
			: application?.status === 'approved' && application.organizationId
				? application
				: await getOrCreateDraftApplication(user.id);
	const resolvedApp = application ?? draft;
	if (planFromQuery && resolvedApp.status === 'draft' && !resolvedApp.planId) {
		await updateDraftApplication(resolvedApp.id, user.id, { planId: planFromQuery.id });
		resolvedApp.planId = planFromQuery.id;
	}
	const filled = [
		resolvedApp.businessName,
		resolvedApp.contactPhone,
		resolvedApp.intendedCategories,
		resolvedApp.payoutNotes
	].filter((v) => Boolean(v?.trim())).length;
	return {
		plans,
		application: resolvedApp,
		selectedPlanSlug: planFromQuery?.slug ?? null,
		ux: {
			stats: { status: resolvedApp.status, fieldsFilled: filled, fieldsTotal: 4 },
			payouts: { ledgerReachable: true }
		}
	};
};

export const actions: Actions = {
	save: async (event) => {
		const user = requireUser(event);
		const fd = await event.request.formData();
		const applicationId = Number(fd.get('applicationId'));
		const [row] = await db
			.select()
			.from(s.partnershipApplication)
			.where(eq(s.partnershipApplication.id, applicationId))
			.limit(1);
		if (row && parseStaleUpdatedAt(String(fd.get('updatedAt') ?? ''), row.updatedAt)) {
			return fail(409, { conflict: true, message: 'Application updated elsewhere.' });
		}
		const planSlug = String(fd.get('planSlug') ?? '');
		const plans = await listActivePartnershipPlans();
		const plan = plans.find((p) => p.slug === planSlug);
		try {
			await updateDraftApplication(applicationId, user.id, {
				planId: plan?.id ?? null,
				businessName: String(fd.get('businessName') ?? ''),
				contactPhone: String(fd.get('contactPhone') ?? ''),
				intendedCategories: String(fd.get('intendedCategories') ?? ''),
				payoutNotes: String(fd.get('payoutNotes') ?? ''),
				applicantNotes: String(fd.get('applicantNotes') ?? '')
			});
		} catch (e) {
			return fail(400, { message: e instanceof Error ? e.message : 'Save failed' });
		}
		return { saved: true };
	},
	submit: async (event) => {
		const user = requireUser(event);
		const applicationId = Number((await event.request.formData()).get('applicationId'));
		try {
			await submitApplication(applicationId, user.id);
		} catch (e) {
			return fail(400, { message: e instanceof Error ? e.message : 'Submit failed' });
		}
		return { submitted: true };
	},
	continueSetup: async (event) => {
		requireUser(event);
		throw redirect(302, '/seller/onboarding');
	},
	exportCsv: async (event) => {
		const user = requireUser(event);
		const app = await getLatestApplicationForUser(user.id);
		if (!app) return fail(404, { message: 'No application' });
		const lines = [
			'field,value',
			`status,${app.status}`,
			`business_name,${(app.businessName ?? '').replace(/,/g, ' ')}`
		];
		return { exportCsv: lines.join('\n'), filename: 'partnership-application.csv' };
	},
	autosave: async (event) => {
		const user = requireUser(event);
		const fd = await event.request.formData();
		const applicationId = Number(fd.get('applicationId'));
		await updateDraftApplication(applicationId, user.id, {
			businessName: String(fd.get('businessName') ?? '')
		});
		return { saved: true };
	},
	dismissTips: async (event) => {
		const tips = (await event.request.formData()).getAll('tipId').map(String);
		return { dismissedTips: tips };
	},
	undoDismissTips: async () => ({ restored: true })
};