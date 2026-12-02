import { error, json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { presignProductUpload } from '#lib/server/storage/products.ts';
import { requireUserApi } from '#lib/server/guards.ts';
import { requireAdminPermission } from '#lib/server/admin/guards.ts';
import {
	assertRouteSecurityPrelude,
	readValidatedJson,
	safeApiFailure,
	withApiSecurityHeaders
} from '#lib/server/http/route-security-boundary.ts';

const MAX_UPLOAD_BYTES = 8 * 1024 * 1024;

export const POST: RequestHandler = async (event) => {
	try {
		assertRouteSecurityPrelude(event, 'api.upload.presign');
		requireUserApi(event);
		const body = await readValidatedJson(event, 'api.upload.presign');
		if (body.contentLength > MAX_UPLOAD_BYTES) {
			throw error(400, 'Invalid upload size');
		}
		const isCategory = body.scope === 'category';
		await requireAdminPermission(event, isCategory ? 'categories:save' : 'products:create', {
			auditOnDeny: true
		});
		const scope = isCategory ? 'categories' : 'products';
		const owner = body.productId ?? body.categoryId ?? 'new';
		const key = `${scope}/${owner}/${crypto.randomUUID()}`;
		const url = await presignProductUpload(key, body.contentType, body.contentLength);
		return withApiSecurityHeaders(json({ url, key }), 'api.upload.presign');
	} catch (e) {
		safeApiFailure('api.upload.presign', e);
	}
};