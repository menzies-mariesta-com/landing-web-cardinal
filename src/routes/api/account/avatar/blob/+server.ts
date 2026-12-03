import { error, json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { putProductUpload } from '#lib/server/storage/products.ts';
import { requireUserApi, requireVerifiedEmail } from '#lib/server/guards.ts';
import {
	assertRouteSecurityPrelude,
	safeApiFailure,
	withApiSecurityHeaders
} from '#lib/server/http/route-security-boundary.ts';

const MAX_AVATAR_BYTES = 2 * 1024 * 1024;

export const POST: RequestHandler = async (event) => {
	try {
		assertRouteSecurityPrelude(event, 'api.account.avatar.blob');
		requireUserApi(event);
		await requireVerifiedEmail(event);
		const user = event.locals.user!;
		const form = await event.request.formData();
		const file = form.get('file');
		if (!(file instanceof File)) throw error(400, 'Invalid upload');
		if (!file.type.startsWith('image/')) throw error(400, 'Invalid upload');
		if (file.size > MAX_AVATAR_BYTES) throw error(400, 'Invalid upload size');

		const key = `avatars/${user.id}/${crypto.randomUUID()}`;
		const bytes = new Uint8Array(await file.arrayBuffer());
		await putProductUpload(key, file.type, bytes);

		return withApiSecurityHeaders(json({ key }), 'api.account.avatar.blob');
	} catch (e) {
		safeApiFailure('api.account.avatar.blob', e);
	}
};