import { error, json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { previewCheckoutTotals } from '#lib/server/checkout/index.ts';
import { shopDisplayCurrencyFromCookies } from '#lib/server/shop/display-currency.ts';
import { parseCheckoutPaymentUi, toPaymentMethod } from '#lib/domain/checkout-payment.ts';
import {
	assertRouteSecurityPrelude,
	readValidatedJson,
	safeApiFailure,
	withApiSecurityHeaders
} from '#lib/server/http/route-security-boundary.ts';

export const POST: RequestHandler = async (event) => {
	try {
		assertRouteSecurityPrelude(event, 'api.checkout.preview');
		if (!event.locals.cartId) throw error(400, 'No cart');
		const body = await readValidatedJson(event, 'api.checkout.preview');
		const paymentUi = parseCheckoutPaymentUi(String(body.payment ?? 'cod'));
		const paymentMethod = paymentUi ? toPaymentMethod(paymentUi) : 'cod';
		const preview = await previewCheckoutTotals({
			cartId: event.locals.cartId,
			shippingMethodId: body.shippingMethodId,
			couponCode: body.coupon?.trim() || undefined,
			userId: event.locals.user?.id,
			country: body.country ?? 'MM',
			state: body.state,
			paymentMethod,
			settlementCurrency: shopDisplayCurrencyFromCookies(event.cookies)
		});
		return withApiSecurityHeaders(json(preview), 'api.checkout.preview');
	} catch (e) {
		safeApiFailure('api.checkout.preview', e);
	}
};