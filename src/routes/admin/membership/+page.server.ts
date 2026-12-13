import { fail, redirect } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import { requireAdminPermission } from '#lib/server/admin/guards.ts';
import {
	listAllMembershipPlans,
	saveMembershipPlan,
	saveMembershipPlanPrice
} from '#lib/server/membership/index.ts';
import {
	listAllPartnershipPlansForAdmin,
	savePartnershipPlan
} from '#lib/server/partnership/plans-admin.ts';
import type { MembershipInterval } from '#lib/domain/membership.ts';
import { parseGroupedAmount } from '#lib/format.ts';

export type AdminPlansTab = 'consumer' | 'seller';

function parseTab(value: string | null): AdminPlansTab {
	return value === 'seller' ? 'seller' : 'consumer';
}

export const load: PageServerLoad = async (event) => {
	await requireAdminPermission(event, 'membership:view');
	const tab = parseTab(event.url.searchParams.get('tab'));
	const plansWithPrices = await listAllMembershipPlans();
	const pricesByPlan = Object.fromEntries(plansWithPrices.map((p) => [p.id, p.prices]));
	const sellerPlans = tab === 'seller' ? await listAllPartnershipPlansForAdmin() : [];
	return { tab, plans: plansWithPrices, pricesByPlan, sellerPlans };
};

export const actions: Actions = {
	savePlan: async (event) => {
		await requireAdminPermission(event, 'membership:save_plans');
		const fd = await event.request.formData();
		const idRaw = fd.get('id');
		const benefitsRaw = String(fd.get('benefits') ?? '');
		const benefits = benefitsRaw
			.split('\n')
			.map((l) => l.trim())
			.filter(Boolean);
		const tab = parseTab(String(fd.get('tab') ?? 'consumer'));
		try {
			await saveMembershipPlan({
				id: idRaw ? Number(idRaw) : undefined,
				slug: String(fd.get('slug') ?? '').trim(),
				name: String(fd.get('name') ?? ''),
				tagline: String(fd.get('tagline') ?? '') || null,
				percentOffBps: Number(fd.get('percentOffBps') ?? 0),
				freeShipping: fd.get('freeShipping') === 'on',
				maxDiscountCents: fd.get('maxDiscountCents') ? Number(fd.get('maxDiscountCents')) : null,
				sortOrder: Number(fd.get('sortOrder') ?? 0),
				isActive: fd.get('isActive') === 'on',
				highlight: fd.get('highlight') === 'on',
				benefits
			});
		} catch (e) {
			return fail(400, { message: e instanceof Error ? e.message : 'Save failed', tab });
		}
		throw redirect(303, `/admin/membership?tab=${tab}`);
	},
	saveSellerPlan: async (event) => {
		await requireAdminPermission(event, 'partnership:save_plans');
		const fd = await event.request.formData();
		const idRaw = fd.get('id');
		const features = String(fd.get('features') ?? '')
			.split('\n')
			.map((l) => l.trim())
			.filter(Boolean);
		const dashboardPermissions = fd
			.getAll('dashboardPermissions')
			.flatMap((value) => String(value).split('\n'))
			.map((line) => line.trim())
			.filter(Boolean);
		try {
			await savePartnershipPlan({
				id: idRaw ? Number(idRaw) : undefined,
				slug: String(fd.get('slug') ?? '').trim(),
				name: String(fd.get('name') ?? ''),
				tagline: String(fd.get('tagline') ?? '') || null,
				monthlyFeeCents: parseGroupedAmount(String(fd.get('monthlyFeeCents') ?? 0)),
				commissionBps: Number(fd.get('commissionBps') ?? 800),
				features,
				dashboardPermissions,
				sortOrder: Number(fd.get('sortOrder') ?? 0),
				isActive: fd.get('isActive') === 'on'
			});
		} catch (e) {
			return fail(400, { message: e instanceof Error ? e.message : 'Save failed', tab: 'seller' });
		}
		throw redirect(303, '/admin/membership?tab=seller');
	},
	savePrice: async (event) => {
		await requireAdminPermission(event, 'membership:save_plans');
		const fd = await event.request.formData();
		const idRaw = fd.get('id');
		const tab = parseTab(String(fd.get('tab') ?? 'consumer'));
		try {
			await saveMembershipPlanPrice({
				id: idRaw ? Number(idRaw) : undefined,
				planId: Number(fd.get('planId')),
				interval: String(fd.get('interval')) as MembershipInterval,
				amountCents: parseGroupedAmount(String(fd.get('amountCents') ?? 0)),
				currency: String(fd.get('currency') ?? 'USD'),
				isActive: fd.get('isActive') === 'on'
			});
		} catch (e) {
			return fail(400, { message: e instanceof Error ? e.message : 'Save failed', tab });
		}
		throw redirect(303, `/admin/membership?tab=${tab}`);
	}
};