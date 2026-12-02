import type { PageServerLoad } from './$types';
import { db } from '#lib/server/db/index.ts';
import * as s from '#lib/server/db/schema';
import { eq } from 'drizzle-orm';
import { getSetting } from '#lib/server/settings/index.ts';
import { SETTING_BANK_TRANSFER_INSTRUCTIONS } from '#lib/domain/settings-keys.ts';

export const load: PageServerLoad = async ({ url }) => {
	const orderNumber = url.searchParams.get('order');
	const bankInstructions = await getSetting(
		SETTING_BANK_TRANSFER_INSTRUCTIONS,
		'Transfer the order total to our KBZ bank account and include your order number as the reference.'
	);

	if (!orderNumber) {
		return { order: null, bankInstructions, showBankInstructions: false };
	}

	const [order] = await db.select().from(s.order).where(eq(s.order.orderNumber, orderNumber));
	const showBankInstructions =
		url.searchParams.get('payment') === 'bank' || order?.paymentMethod === 'bank_transfer';

	return {
		order: order
			? {
					orderNumber: order.orderNumber,
					paymentMethod: order.paymentMethod,
					totalCents: order.totalCents
				}
			: null,
		bankInstructions,
		showBankInstructions
	};
};
