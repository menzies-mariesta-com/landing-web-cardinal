import { error, json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { resolveImportApiKeyUserId } from '#lib/server/admin/import-api-keys.ts';
import { getEffectiveAdminPermissions, permissionSetHas } from '#lib/server/admin/permissions.ts';
import { runProductImportCsv } from '#lib/server/admin/import-csv-runner.ts';
import { recordAdminAudit } from '#lib/server/admin/audit.ts';
import { recordPermissionDenied } from '#lib/server/http/route-security-boundary.ts';
import { db } from '#lib/server/db/index.ts';
import * as schema from '#lib/server/db/schema';
import { eq } from 'drizzle-orm';
import {
	assertRouteSecurityPrelude,
	safeApiFailure,
	withApiSecurityHeaders
} from '#lib/server/http/route-security-boundary.ts';

export const POST: RequestHandler = async (event) => {
	try {
		const authHeader = event.request.headers.get('authorization');
		const keyUserId = await resolveImportApiKeyUserId(authHeader);
		assertRouteSecurityPrelude(event, 'api.import.catalog', { skipCsrf: Boolean(keyUserId) });

		let actorUserId = keyUserId;
		if (!actorUserId && event.locals.user) {
			actorUserId = event.locals.user.id;
		}
		if (!actorUserId) throw error(401, 'API key or session required');

		const [user] = await db.select().from(schema.user).where(eq(schema.user.id, actorUserId));
		if (!user) throw error(401, 'Invalid credentials');

		const perms = await getEffectiveAdminPermissions(actorUserId, user.role as 'customer' | 'staff' | 'admin');
		if (!permissionSetHas(perms, 'import:run')) {
			await recordPermissionDenied(event, 'import:run');
			throw error(403, 'Forbidden');
		}

		const contentType = event.request.headers.get('content-type') ?? '';
		let csvText: string;
		if (contentType.includes('text/csv') || contentType.includes('text/plain')) {
			csvText = await event.request.text();
		} else if (contentType.includes('application/json')) {
			const body = (await event.request.json()) as { csv?: string };
			csvText = body.csv ?? '';
		} else {
			throw error(400, 'Send CSV body or JSON { csv }');
		}
		if (!csvText.trim()) throw error(400, 'Empty CSV');

		const count = await runProductImportCsv(csvText);
		await recordAdminAudit({
			actorUserId,
			action: 'import_api',
			resource: 'import',
			detail: { count, via: keyUserId ? 'api_key' : 'session' }
		});
		return withApiSecurityHeaders(json({ imported: count }), 'api.import.catalog');
	} catch (e) {
		safeApiFailure('api.import.catalog', e);
	}
};