/** Serialize admin order export rows to RFC 4180-style CSV. */

export type OrderExportRow = {
	orderNumber: string;
	placedAt: string;
	status: string;
	paymentStatus: string;
	paymentMethod: string;
	customerEmail: string;
	subtotalCents: number;
	discountCents: number;
	shippingCents: number;
	taxCents: number;
	totalCents: number;
	currency: string;
	lineSku: string;
	lineTitle: string;
	lineQty: number;
	lineUnitPriceCents: number;
};

function escapeCell(value: string): string {
	if (/[",\n\r]/.test(value)) return `"${value.replace(/"/g, '""')}"`;
	return value;
}

export function ordersToCsv(rows: OrderExportRow[]): string {
	const header = [
		'order_number',
		'placed_at',
		'status',
		'payment_status',
		'payment_method',
		'customer_email',
		'subtotal_cents',
		'discount_cents',
		'shipping_cents',
		'tax_cents',
		'total_cents',
		'currency',
		'line_sku',
		'line_title',
		'line_qty',
		'line_unit_price_cents'
	];
	const lines = [header.join(',')];
	for (const r of rows) {
		lines.push(
			[
				r.orderNumber,
				r.placedAt,
				r.status,
				r.paymentStatus,
				r.paymentMethod,
				r.customerEmail,
				String(r.subtotalCents),
				String(r.discountCents),
				String(r.shippingCents),
				String(r.taxCents),
				String(r.totalCents),
				r.currency,
				r.lineSku,
				r.lineTitle,
				String(r.lineQty),
				String(r.lineUnitPriceCents)
			]
				.map(escapeCell)
				.join(',')
		);
	}
	return lines.join('\n');
}