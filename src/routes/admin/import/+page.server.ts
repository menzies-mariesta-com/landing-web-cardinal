import { fail } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import { requireAdminPermission } from '#lib/server/admin/guards.ts';
import { assertRateLimit, clientRateLimitKey } from '#lib/server/http/rate-limit-response.ts';
import { runProductImportCsv } from '#lib/server/admin/import-csv-runner.ts';
import {
	createImportApiKey,
	listImportApiKeys,
	revokeImportApiKey
} from '#lib/server/admin/import-api-keys.ts';
import { recordAdminAudit } from '#lib/server/admin/audit.ts';

export const load: PageServerLoad = async (event) => {
	await requireAdminPermission(event, 'import:view');
	const apiKeys = await listImportApiKeys();
	return {
		apiKeys,
		columns: [
		{ name: 'slug', required: true },
		{ name: 'title', required: true },
		{ name: 'description', required: false },
		{ name: 'category_slug', required: false },
		{ name: 'lineage_tag', required: true },
		{ name: 'sku', required: true },
		{ name: 'price', required: true },
		{ name: 'stock', required: false }
		]
	};
};

export const actions: Actions = {
	import: async (event) => {
		assertRateLimit(clientRateLimitKey(event.request, 'admin-import'), 5, 60_000);
		await requireAdminPermission(event, 'import:run');
		const fd = await event.request.formData();
		const file = fd.get('file');
		if (!(file instanceof File)) return fail(400, { message: 'CSV file required' });
		const text = await file.text();
		const count = await runProductImportCsv(text);
		await recordAdminAudit({
			actorUserId: event.locals.user?.id,
			action: 'import_csv',
			resource: 'import',
			detail: { count }
		});
		return { imported: count };
	},
	createApiKey: async (event) => {
		await requireAdminPermission(event, 'import:manage_keys');
		const name = String((await event.request.formData()).get('name') ?? '').trim();
		if (!name) return fail(400, { message: 'Name required' });
		const { rawKey } = await createImportApiKey(name, event.locals.user!.id);
		await recordAdminAudit({
			actorUserId: event.locals.user?.id,
			action: 'create_import_key',
			resource: 'import'
		});
		return { createdKey: rawKey };
	},
	revokeApiKey: async (event) => {
		await requireAdminPermission(event, 'import:manage_keys');
		const id = Number((await event.request.formData()).get('id'));
		if (!id) return fail(400);
		await revokeImportApiKey(id);
		return { revokedKey: true };
	}
};