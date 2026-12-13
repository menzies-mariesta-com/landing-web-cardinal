import { error, json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import {
	adminMediaObjectKey,
	putProductUpload,
	resolveUploadContentType
} from '#lib/server/storage/products.ts';
import { requireUserApi } from '#lib/server/guards.ts';
import { requireAdminPermission } from '#lib/server/admin/guards.ts';
import {
	assertRouteSecurityPrelude,
	safeApiFailure,
	withApiSecurityHeaders
} from '#lib/server/http/route-security-boundary.ts';

const MAX_UPLOAD_BYTES = 8 * 1024 * 1024;

export const POST: RequestHandler = async (event) => {
	try {
		assertRouteSecurityPrelude(event, 'api.upload.blob');
		requireUserApi(event);
		const form = await event.request.formData();
		const file = form.get('file');
		if (!(file instanceof File)) throw error(400, 'Invalid upload');
		if (file.size > MAX_UPLOAD_BYTES) throw error(400, 'Invalid upload size');

		const scopeRaw = String(form.get('scope') ?? 'product');
		const scope = scopeRaw === 'category' ? 'category' : 'product';
		const productId = form.get('productId') ? Number(form.get('productId')) : undefined;
		const categoryId = form.get('categoryId') ? Number(form.get('categoryId')) : undefined;

		const isCategory = scope === 'category';
		await requireAdminPermission(event, isCategory ? 'categories:save' : 'products:create', {
			auditOnDeny: true
		});

		const key = adminMediaObjectKey(scope, productId, categoryId);
		const bytes = new Uint8Array(await file.arrayBuffer());
		const contentType = resolveUploadContentType(file);
		await putProductUpload(key, contentType, bytes);

		return withApiSecurityHeaders(
			json({ key, contentType }),
			'api.upload.blob'
		);
	} catch (e) {
		safeApiFailure('api.upload.blob', e);
	}
};