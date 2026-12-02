import { fail } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import {
	confirmPayment,
	createPartialShipment,
	getOrderDetail,
	setShipment,
	transitionOrder
} from '#lib/server/orders/index.ts';
import { requireAdminPermission } from '#lib/server/admin/guards.ts';

export const load: PageServerLoad = async (event) => {
	await requireAdminPermission(event, 'orders:view');
	return {
		detail: await getOrderDetail(Number(event.params.id))
	};
};

export const actions: Actions = {
	confirmPayment: async (event) => {
		await requireAdminPermission(event, 'orders:confirm_payment');
		await confirmPayment(Number(event.params.id), event.locals.user!.id, 'paid_manual');
		return { ok: true };
	},
	ship: async (event) => {
		await requireAdminPermission(event, 'orders:ship');
		const fd = await event.request.formData();
		const carrier = String(fd.get('carrier'));
		const tracking = String(fd.get('tracking'));
		const mode = String(fd.get('shipMode') ?? 'all');
		const orderId = Number(event.params.id);
		if (mode === 'partial') {
			const lines: { orderLineId: number; qty: number }[] = [];
			for (const [key, value] of fd.entries()) {
				if (!key.startsWith('ship_qty_')) continue;
				const orderLineId = Number(key.slice('ship_qty_'.length));
				const qty = Number(value);
				if (orderLineId > 0 && qty > 0) lines.push({ orderLineId, qty });
			}
			await createPartialShipment(orderId, { lines, carrier, trackingNumber: tracking }, event.locals.user!.id);
		} else {
			await setShipment(orderId, carrier, tracking, event.locals.user!.id);
		}
		return { shipped: true };
	},
	processing: async (event) => {
		await requireAdminPermission(event, 'orders:transition');
		try {
			await transitionOrder(Number(event.params.id), 'processing', event.locals.user!.id);
		} catch (e) {
			return fail(400, { message: e instanceof Error ? e.message : 'Failed' });
		}
		return { ok: true };
	},
	cancel: async (event) => {
		await requireAdminPermission(event, 'orders:cancel');
		try {
			await transitionOrder(Number(event.params.id), 'cancelled', event.locals.user!.id);
		} catch (e) {
			return fail(400, { message: e instanceof Error ? e.message : 'Cancel failed' });
		}
		return { cancelled: true };
	}
};