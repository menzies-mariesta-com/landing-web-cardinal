import { error } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';
import { trackingUrlForCarrier } from '#lib/domain/carrier-tracking.ts';
import { storeReturnIneligibleReason, STORE_RETURN_WINDOW_DAYS } from '#lib/domain/policies.ts';
import { getOrderDetail, getOrderForUser } from '#lib/server/orders/index.ts';
import { deliveredAtFromEvents } from '#lib/server/orders/delivery.ts';

export const load: PageServerLoad = async ({ params, parent }) => {
	const { user } = await parent();
	const orderId = Number(params.id);
	const allowed = await getOrderForUser(orderId, user.id);
	if (!allowed) throw error(404);
	const detail = await getOrderDetail(orderId);
	const deliveredAt = detail ? deliveredAtFromEvents(detail.events) : null;
	const returnBlockReason = storeReturnIneligibleReason(deliveredAt);
	const shipments = (detail?.shipments ?? []).map((sh) => ({
		...sh,
		trackingUrl: sh.trackingNumber
			? trackingUrlForCarrier(sh.carrier, sh.trackingNumber)
			: null
	}));

	return {
		detail: detail ? { ...detail, shipments } : detail,
		returnPolicy: {
			windowDays: STORE_RETURN_WINDOW_DAYS,
			canRequestStoreReturn: !returnBlockReason,
			blockReason: returnBlockReason
		}
	};
};