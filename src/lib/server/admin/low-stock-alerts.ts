import { db } from '#lib/server/db/index.ts';
import * as s from '#lib/server/db/schema';
import {
	SETTING_LOW_STOCK_ALERT_EMAIL,
	SETTING_LOW_STOCK_ALERTS_ENABLED,
	isSettingEnabled
} from '#lib/domain/settings-keys.ts';
import { getStoreSettings } from '#lib/server/settings/index.ts';
import { sendTransactionalEmail } from '#lib/server/email/send.ts';
import { eq, sql } from 'drizzle-orm';

export type LowStockRow = {
	sku: string;
	productTitle: string;
	stockQty: number;
	reservedQty: number;
	threshold: number;
};

export async function listLowStockVariants(): Promise<LowStockRow[]> {
	const rows = await db
		.select({
			sku: s.productVariant.sku,
			productTitle: s.product.title,
			stockQty: s.productVariant.stockQty,
			reservedQty: s.productVariant.reservedQty,
			threshold: s.productVariant.lowStockThreshold
		})
		.from(s.productVariant)
		.innerJoin(s.product, eq(s.product.id, s.productVariant.productId))
		.where(sql`${s.productVariant.stockQty} - ${s.productVariant.reservedQty} <= ${s.productVariant.lowStockThreshold}`);
	return rows;
}

export async function sendLowStockAlertEmailIfEnabled(): Promise<{ sent: boolean; count: number; reason?: string }> {
	const settings = await getStoreSettings();
	if (!isSettingEnabled(settings[SETTING_LOW_STOCK_ALERTS_ENABLED])) {
		return { sent: false, count: 0, reason: 'alerts_disabled' };
	}
	const to = settings[SETTING_LOW_STOCK_ALERT_EMAIL]?.trim();
	if (!to) return { sent: false, count: 0, reason: 'no_recipient' };

	const rows = await listLowStockVariants();
	if (rows.length === 0) return { sent: false, count: 0, reason: 'no_low_stock' };

	const storeName = settings.store_name?.trim() || 'Cardinal';
	const lines = rows.map(
		(r) =>
			`- ${r.sku} (${r.productTitle}): available ${r.stockQty - r.reservedQty}, threshold ${r.threshold}`
	);
	const text = `${storeName} low-stock report\n\n${lines.join('\n')}\n\n${rows.length} variant(s) at or below threshold.`;

	await sendTransactionalEmail({
		to,
		subject: `${storeName}: ${rows.length} low-stock variant(s)`,
		text
	});
	return { sent: true, count: rows.length };
}