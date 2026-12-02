import { getOrderDetail } from '#lib/server/orders/index.ts';
import { getStoreSettings } from '#lib/server/settings/index.ts';
import type { AddressSnapshot } from '#lib/server/db/schema/commerce.ts';

export type OrderPrintLine = {
	id: number;
	titleSnapshot: string;
	skuSnapshot: string;
	unitPriceCents: number;
	qty: number;
};

export type OrderPrintPayload = {
	storeName: string;
	order: {
		id: number;
		orderNumber: string;
		status: string;
		paymentStatus: string;
		paymentMethod: string;
		currency: string;
		subtotalCents: number;
		discountCents: number;
		shippingCents: number;
		taxCents: number;
		totalCents: number;
		placedAt: string;
		guestEmail: string | null;
	};
	lines: OrderPrintLine[];
	shippingAddress: AddressSnapshot;
	shipment: { carrier: string | null; trackingNumber: string | null } | null;
};

export async function buildOrderPrintPayload(orderId: number): Promise<OrderPrintPayload | null> {
	const detail = await getOrderDetail(orderId);
	if (!detail) return null;
	const settings = await getStoreSettings();
	return {
		storeName: settings.store_name ?? 'Cardinal',
		order: {
			id: detail.order.id,
			orderNumber: detail.order.orderNumber,
			status: detail.order.status,
			paymentStatus: detail.order.paymentStatus,
			paymentMethod: detail.order.paymentMethod,
			currency: detail.order.currency,
			subtotalCents: detail.order.subtotalCents,
			discountCents: detail.order.discountCents,
			shippingCents: detail.order.shippingCents,
			taxCents: detail.order.taxCents,
			totalCents: detail.order.totalCents,
			placedAt: detail.order.placedAt.toISOString(),
			guestEmail: detail.order.guestEmail
		},
		lines: detail.lines.map((l) => ({
			id: l.id,
			titleSnapshot: l.titleSnapshot,
			skuSnapshot: l.skuSnapshot,
			unitPriceCents: l.unitPriceCents,
			qty: l.qty
		})),
		shippingAddress: detail.order.shippingAddress,
		shipment: detail.shipment
			? {
					carrier: detail.shipment.carrier,
					trackingNumber: detail.shipment.trackingNumber
				}
			: null
	};
}