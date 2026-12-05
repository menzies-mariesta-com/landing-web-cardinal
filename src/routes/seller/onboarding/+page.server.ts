import { fail, redirect } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import { requireUser } from '#lib/server/guards.ts';
import { db } from '#lib/server/db/index.ts';
import * as s from '#lib/server/db/schema';
import { and, eq } from 'drizzle-orm';
import {
	activateOrganization,
	getPrimarySellerContext
} from '#lib/server/organization/index.ts';
import { slugifyOrganizationName } from '#lib/domain/marketplace.ts';
import { loadSellerPayoutSnapshot } from '#lib/server/seller/payout-snapshot.ts';

function csvEscape(v: string) {
	if (/[",\n]/.test(v)) return `"${v.replace(/"/g, '""')}"`;
	return v;
}

function parseClientUpdatedAt(iso: string, server: Date) {
	if (!iso) return false;
	const ms = Date.parse(iso);
	if (Number.isNaN(ms)) return false;
	return server.getTime() > ms;
}

export const load: PageServerLoad = async (event) => {
	const user = requireUser(event);
	const shopSlug = event.url.searchParams.get('shop')?.trim() || null;
	const ctx = await getPrimarySellerContext(user.id, shopSlug);
	if (!ctx) throw redirect(302, '/account/partnership');
	if (ctx.organization.status === 'active') throw redirect(302, `/seller${shopSlug ? `?shop=${encodeURIComponent(shopSlug)}` : ''}`);
	const payouts = await loadSellerPayoutSnapshot(ctx.organization.id);
	const shopQ = ctx.organization.slug ? `?shop=${encodeURIComponent(ctx.organization.slug)}` : '';
	return {
		profile: {
			displayName: ctx.organization.displayName,
			slug: ctx.organization.slug,
			description: ctx.organization.description ?? '',
			updatedAtIso: ctx.organization.updatedAt.toISOString()
		},
		payouts: { ledgerReachable: payouts.ledgerReachable },
		permissions: { canExport: ctx.member.role === 'owner' },
		shopQuery: shopQ
	};
};

async function ownerOrg(userId: string) {
	const [ctx] = await db
		.select({ org: s.organization, member: s.organizationMember })
		.from(s.organizationMember)
		.innerJoin(s.organization, eq(s.organization.id, s.organizationMember.organizationId))
		.where(and(eq(s.organizationMember.userId, userId), eq(s.organizationMember.role, 'owner')))
		.limit(1);
	return ctx ?? null;
}

export const actions: Actions = {
	complete: async (event) => {
		const user = requireUser(event);
		const fd = await event.request.formData();
		const displayName = String(fd.get('displayName') ?? '').trim();
		const slugRaw = String(fd.get('slug') ?? '').trim();
		const slug = slugRaw || slugifyOrganizationName(displayName);
		const ctx = await ownerOrg(user.id);
		if (!ctx) return fail(400, { message: 'No organization to configure' });
		if (parseClientUpdatedAt(String(fd.get('updatedAt') ?? ''), ctx.org.updatedAt)) {
			return fail(409, { conflict: true, message: 'Profile was updated elsewhere. Refresh and try again.' });
		}
		try {
			await db
				.update(s.organization)
				.set({
					displayName,
					slug,
					description: String(fd.get('description') ?? '') || null,
					updatedAt: new Date()
				})
				.where(eq(s.organization.id, ctx.org.id));
			await activateOrganization(ctx.org.id);
		} catch (e) {
			return fail(400, { message: e instanceof Error ? e.message : 'Setup failed' });
		}
		throw redirect(302, '/seller');
	},

	autosave: async (event) => {
		const user = requireUser(event);
		const fd = await event.request.formData();
		const ctx = await ownerOrg(user.id);
		if (!ctx) return fail(400, { message: 'No organization' });
		if (parseClientUpdatedAt(String(fd.get('updatedAt') ?? ''), ctx.org.updatedAt)) {
			return fail(409, { conflict: true, message: 'Profile changed on another device.' });
		}
		const displayName = String(fd.get('displayName') ?? '').trim();
		await db
			.update(s.organization)
			.set({ displayName, updatedAt: new Date() })
			.where(eq(s.organization.id, ctx.org.id));
		return { saved: true };
	},

	exportCsv: async (event) => {
		const user = requireUser(event);
		const ctx = await ownerOrg(user.id);
		if (!ctx) return fail(403, { message: 'Export denied' });
		const lines = [
			'field,value',
			['display_name', csvEscape(ctx.org.displayName)].join(','),
			['slug', csvEscape(ctx.org.slug)].join(','),
			['description', csvEscape(ctx.org.description ?? '')].join(',')
		];
		return {
			exportCsv: lines.join('\n'),
			filename: `cardinal-onboarding-${ctx.org.slug}.csv`
		};
	},

	dismissTips: async (event) => {
		const fd = await event.request.formData();
		const dismissedTips = fd.getAll('tipId').map((v) => String(v));
		if (!dismissedTips.length) return fail(400, { message: 'Select at least one tip' });
		return { dismissedTips };
	},

	undoDismissTips: async () => {
		return { restoredTips: true };
	}
};