import { error, json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { requireUserApi } from '#lib/server/guards.ts';
import { markReviewHelpful } from '#lib/server/reviews/index.ts';
import {
	assertRouteSecurityPrelude,
	safeApiFailure,
	withApiSecurityHeaders
} from '#lib/server/http/route-security-boundary.ts';

export const POST: RequestHandler = async (event) => {
	try {
		assertRouteSecurityPrelude(event, 'api.reviews.id.helpful');
		const user = requireUserApi(event);
		const reviewId = Number(event.params.id);
		if (!Number.isFinite(reviewId)) throw error(400, 'Invalid review');
		try {
			const result = await markReviewHelpful(reviewId, user.id);
			return withApiSecurityHeaders(json(result), 'api.reviews.id.helpful');
		} catch {
			throw error(404, 'Review not found');
		}
	} catch (e) {
		safeApiFailure('api.reviews.id.helpful', e);
	}
};