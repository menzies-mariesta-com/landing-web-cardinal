import { fail } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import { lookupGuestOrder } from '#lib/server/orders/guest-lookup.ts';
import { assertRateLimit, clientRateLimitKey } from '#lib/server/http/rate-limit-response.ts';

export const load: PageServerLoad = async () => ({ lookup: null as Awaited<ReturnType<typeof lookupGuestOrder>> });

export const actions: Actions = {
	lookup: async (event) => {
		try {
			assertRateLimit(clientRateLimitKey(event.request, 'guest-order-lookup'), 10, 60_000);
		} catch {
			return fail(429, { rateLimited: true, message: 'Too many lookups. Wait a minute and try again.' });
		}
		const fd = await event.request.formData();
		const email = String(fd.get('email') ?? '');
		const orderNumber = String(fd.get('orderNumber') ?? '');
		const lookup = await lookupGuestOrder(email, orderNumber);
		if (!lookup) {
			return fail(404, { message: 'No order found for that email and order number.' });
		}
		return { lookup };
	}
};