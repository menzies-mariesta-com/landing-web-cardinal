import { error, json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { presignProductUpload } from '#lib/server/storage/products.ts';
import { requireUserApi, requireVerifiedEmail } from '#lib/server/guards.ts';
import { userMayReviewProduct } from '#lib/server/reviews/eligibility.ts';
import {
	assertRouteSecurityPrelude,
	readValidatedJson,
	safeApiFailure,
	withApiSecurityHeaders
} from '#lib/server/http/route-security-boundary.ts';

export const POST: RequestHandler = async (event) => {
	try {
		assertRouteSecurityPrelude(event, 'api.reviews.presign');
		requireUserApi(event);
		await requireVerifiedEmail(event);
		const body = await readValidatedJson(event, 'api.reviews.presign');
		const user = event.locals.user!;
		const allowed = await userMayReviewProduct(user.id, body.productId);
		if (!allowed) throw error(403, 'Not eligible to review');
		const key = `reviews/${body.productId}/${user.id}/${crypto.randomUUID()}`;
		const url = await presignProductUpload(key, body.contentType, body.contentLength);
		return withApiSecurityHeaders(json({ url, key }), 'api.reviews.presign');
	} catch (e) {
		safeApiFailure('api.reviews.presign', e);
	}
};