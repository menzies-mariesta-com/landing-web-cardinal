import { error, json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { putProductUpload } from '#lib/server/storage/products.ts';
import { requireUserApi } from '#lib/server/guards.ts';
import {
	assertRouteSecurityPrelude,
	safeApiFailure,
	withApiSecurityHeaders
} from '#lib/server/http/route-security-boundary.ts';

const MAX_REVIEW_IMAGE_BYTES = 4 * 1024 * 1024;

export const POST: RequestHandler = async (event) => {
	try {
		assertRouteSecurityPrelude(event, 'api.reviews.blob');
		requireUserApi(event);
		const form = await event.request.formData();
		const file = form.get('file');
		const productId = Number(form.get('productId'));
		if (!(file instanceof File)) throw error(400, 'Invalid upload');
		if (!file.type.startsWith('image/')) throw error(400, 'Invalid upload');
		if (file.size > MAX_REVIEW_IMAGE_BYTES) throw error(400, 'Invalid upload size');
		if (!Number.isInteger(productId) || productId <= 0) throw error(400, 'Invalid request');

		const key = `reviews/${productId}/${crypto.randomUUID()}`;
		const bytes = new Uint8Array(await file.arrayBuffer());
		await putProductUpload(key, file.type, bytes);

		return withApiSecurityHeaders(json({ key }), 'api.reviews.blob');
	} catch (e) {
		safeApiFailure('api.reviews.blob', e);
	}
};