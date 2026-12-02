import { json, error, type RequestHandler } from '@sveltejs/kit';
import { processDueAbandonedCartReminders } from '#lib/server/checkout/abandoned-cart.ts';
import {
	assertRouteSecurityPrelude,
	safeApiFailure,
	withApiSecurityHeaders
} from '#lib/server/http/route-security-boundary.ts';

export const POST: RequestHandler = async (event) => {
	try {
		assertRouteSecurityPrelude(event, 'api.cron.abandoned-cart');
		const secret = process.env.CRON_SECRET?.trim();
		if (!secret) throw error(503, 'CRON_SECRET not configured');
		const auth = event.request.headers.get('authorization');
		const bearer = auth?.startsWith('Bearer ') ? auth.slice(7).trim() : '';
		if (bearer !== secret) throw error(401, 'Unauthorized');
		const sent = await processDueAbandonedCartReminders();
		return withApiSecurityHeaders(json({ sent }), 'api.cron.abandoned-cart');
	} catch (e) {
		safeApiFailure('api.cron.abandoned-cart', e);
	}
};