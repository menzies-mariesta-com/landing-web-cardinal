import { json, error, type RequestHandler } from '@sveltejs/kit';
import { sendLowStockAlertEmailIfEnabled } from '#lib/server/admin/low-stock-alerts.ts';
import {
	assertRouteSecurityPrelude,
	safeApiFailure,
	withApiSecurityHeaders
} from '#lib/server/http/route-security-boundary.ts';

export const POST: RequestHandler = async (event) => {
	try {
		assertRouteSecurityPrelude(event, 'api.cron.low-stock');
		const secret = process.env.CRON_SECRET?.trim();
		if (!secret) throw error(503, 'CRON_SECRET not configured');
		const auth = event.request.headers.get('authorization');
		const bearer = auth?.startsWith('Bearer ') ? auth.slice(7).trim() : '';
		if (bearer !== secret) throw error(401, 'Unauthorized');
		const result = await sendLowStockAlertEmailIfEnabled();
		return withApiSecurityHeaders(json(result), 'api.cron.low-stock');
	} catch (e) {
		safeApiFailure('api.cron.low-stock', e);
	}
};