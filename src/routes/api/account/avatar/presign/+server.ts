import { error, json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { presignProductUpload } from '#lib/server/storage/products.ts';
import { requireUserApi, requireVerifiedEmail } from '#lib/server/guards.ts';
import {
	assertRouteSecurityPrelude,
	readValidatedJson,
	safeApiFailure,
	withApiSecurityHeaders
} from '#lib/server/http/route-security-boundary.ts';

export const POST: RequestHandler = async (event) => {
	try {
		assertRouteSecurityPrelude(event, 'api.account.avatar.presign');
		requireUserApi(event);
		await requireVerifiedEmail(event);
		const body = await readValidatedJson(event, 'api.account.avatar.presign');
		const user = event.locals.user!;
		const key = `avatars/${user.id}/${crypto.randomUUID()}`;
		const url = await presignProductUpload(key, body.contentType, body.contentLength);
		return withApiSecurityHeaders(json({ url, key }), 'api.account.avatar.presign');
	} catch (e) {
		safeApiFailure('api.account.avatar.presign', e);
	}
};