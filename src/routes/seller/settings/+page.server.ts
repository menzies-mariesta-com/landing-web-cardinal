import { fail } from '@sveltejs/kit';
import { BETTER_AUTH_SECRET } from '$app/env/private';
import type { Actions, PageServerLoad } from './$types';
import { db } from '#lib/server/db/index.ts';
import * as s from '#lib/server/db/schema';
import { eq } from 'drizzle-orm';
import { loadSellerPanelContext, requireSellerPermission } from '#lib/server/seller/guards.ts';
import {
	createSellerApiKey,
	listSellerApiKeys,
	revokeSellerApiKey
} from '#lib/server/seller/api-keys.ts';
import { buildOrganizationAuditBundle, signAuditExport } from '#lib/server/seller/audit-export.ts';
import { orgRateLimitPerMinute } from '#lib/server/security/org-rate-budget.ts';
import { loadSellerPayoutSnapshot } from '#lib/server/seller/payout-snapshot.ts';
import { parseStaleUpdatedAt } from '#lib/domain/seller-route-ux.ts';

export const load: PageServerLoad = async ({ parent, ...event }) => {
	await requireSellerPermission(event, 'settings:view');
	const { organization, sellerPermissions } = await parent();
	const [apiKeys, payouts] = await Promise.all([
		listSellerApiKeys(organization.id),
		loadSellerPayoutSnapshot(organization.id)
	]);
	const shopQ = organization.slug ? `?shop=${encodeURIComponent(organization.slug)}` : '';
	const profileFilled = Boolean(organization.description?.trim() && organization.returnPolicy?.trim());
	return {
		organization,
		apiKeys,
		rateLimitPerMinute: orgRateLimitPerMinute(organization.commissionBps),
		stats: { apiKeys: apiKeys.length, profileFilled },
		payouts,
		permissions: { canExport: sellerPermissions.includes('settings:view') },
		shopQuery: shopQ
	};
};

export const actions: Actions = {
	save: async (event) => {
		await requireSellerPermission(event, 'settings:save');
		const { ctx } = await loadSellerPanelContext(event);
		const organization = ctx.organization;
		const fd = await event.request.formData();
		if (parseStaleUpdatedAt(String(fd.get('updatedAt') ?? ''), organization.updatedAt)) {
			return fail(409, { conflict: true, message: 'Settings changed elsewhere.' });
		}
		try {
			await db
				.update(s.organization)
				.set({
					displayName: String(fd.get('displayName') ?? organization.displayName),
					description: String(fd.get('description') ?? '') || null,
					returnPolicy: String(fd.get('returnPolicy') ?? '') || null,
					updatedAt: new Date()
				})
				.where(eq(s.organization.id, organization.id));
		} catch (e) {
			return fail(400, { message: e instanceof Error ? e.message : 'Save failed' });
		}
		return { saved: true };
	},
	createApiKey: async (event) => {
		await requireSellerPermission(event, 'settings:save');
		const { ctx } = await loadSellerPanelContext(event);
		const fd = await event.request.formData();
		const name = String(fd.get('name') ?? '').trim();
		if (!name) return fail(400, { message: 'Name is required' });
		const { rawKey } = await createSellerApiKey({
			organizationId: ctx.organization.id,
			name,
			createdByUserId: event.locals.user!.id
		});
		return { createdKey: rawKey };
	},
	revokeApiKey: async (event) => {
		await requireSellerPermission(event, 'settings:save');
		const { ctx } = await loadSellerPanelContext(event);
		const id = Number((await event.request.formData()).get('id'));
		if (!Number.isFinite(id)) return fail(400, { message: 'Invalid key' });
		await revokeSellerApiKey(ctx.organization.id, id);
		return { revoked: true };
	},
	exportAudit: async (event) => {
		await requireSellerPermission(event, 'settings:view');
		const { ctx } = await loadSellerPanelContext(event);
		const organization = ctx.organization;
		const secret = BETTER_AUTH_SECRET?.trim();
		if (!secret) return fail(503, { message: 'Export unavailable' });
		const bundle = await buildOrganizationAuditBundle(organization.id);
		const signed = signAuditExport(bundle, secret);
		return { auditExport: signed, filename: `audit-${organization.slug}.json` };
	},
	exportCsv: async (event) => {
		await requireSellerPermission(event, 'settings:view');
		const { ctx } = await loadSellerPanelContext(event);
		const org = ctx.organization;
		const lines = [
			'field,value',
			`display_name,${org.displayName}`,
			`slug,${org.slug}`
		];
		return { exportCsv: lines.join('\n'), filename: `cardinal-settings-${org.slug}.csv` };
	},
	autosave: async (event) => {
		await requireSellerPermission(event, 'settings:save');
		const { ctx } = await loadSellerPanelContext(event);
		const fd = await event.request.formData();
		if (parseStaleUpdatedAt(String(fd.get('updatedAt') ?? ''), ctx.organization.updatedAt)) {
			return fail(409, { conflict: true, message: 'Conflict' });
		}
		await db
			.update(s.organization)
			.set({ displayName: String(fd.get('displayName') ?? ctx.organization.displayName), updatedAt: new Date() })
			.where(eq(s.organization.id, ctx.organization.id));
		return { saved: true };
	},
	batchRevokeKeys: async (event) => {
		await requireSellerPermission(event, 'settings:save');
		const { ctx } = await loadSellerPanelContext(event);
		const ids = (await event.request.formData())
			.getAll('id')
			.map((v) => Number(v))
			.filter((n) => n > 0);
		for (const id of ids) await revokeSellerApiKey(ctx.organization.id, id);
		return { undoBatch: true, batchIds: ids };
	},
	undoBatch: async () => ({ restored: true })
};