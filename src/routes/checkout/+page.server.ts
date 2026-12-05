import { fail, redirect, error } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import { cartLineDisplayTotalCents, getCartDetails } from '#lib/server/cart/index.ts';
import { listShippingMethods } from '#lib/server/checkout/shipping.ts';
import { placeOrder, previewCheckout } from '#lib/server/checkout/index.ts';
import { touchCheckoutAbandonment } from '#lib/server/checkout/abandoned-cart.ts';
import { db } from '#lib/server/db/index.ts';
import * as s from '#lib/server/db/schema';
import { eq } from 'drizzle-orm';
import {
	EMAIL_PREFS_COOKIE,
	orderTransactionalEmailAllowed
} from '#lib/server/account/email-prefs-cookie.ts';
import { getSetting } from '#lib/server/settings/index.ts';
import { assertRateLimit, clientRateLimitKey } from '#lib/server/http/rate-limit-response.ts';
import { requireVerifiedEmail } from '#lib/server/guards.ts';
import { validatePlacementPayment } from '#lib/domain/checkout-payment.ts';
import {
	isSettingEnabled,
	SETTING_BANK_TRANSFER_INSTRUCTIONS,
	SETTING_COD_FEE_CENTS,
	SETTING_FEATURE_CARD_PAYMENTS,
	SETTING_FEATURE_GUEST_EMAIL_VERIFY_OPTIONAL
} from '#lib/domain/settings-keys.ts';
import { resolveCheckoutGuestEmail } from '#lib/domain/checkout-guest-email.ts';
import { validateMmAddress } from '#lib/account/mm-address.ts';
import { resolvePaymentGateway } from '#lib/server/payments/stripe-seam.ts';
import { stripeGatewayAvailable } from '#lib/server/payments/stripe-gateway.ts';
import { shopDisplayCurrencyFromCookies } from '#lib/server/shop/display-currency.ts';

export const load: PageServerLoad = async ({ parent, locals }) => {
	const { cartId, displayCurrency, usdToMmk } = await parent();
	const rawLines = await getCartDetails(cartId);
	const lines = rawLines.map((line) => ({
		...line,
		lineTotalCents: cartLineDisplayTotalCents(line, displayCurrency, usdToMmk)
	}));
	if (lines.length === 0) throw redirect(302, '/cart');

	const methods = await listShippingMethods();
	const addresses = locals.user
		? await db.select().from(s.address).where(eq(s.address.userId, locals.user.id))
		: [];

	const preview = methods[0]
		? await previewCheckout(
				cartId,
				methods[0].id,
				undefined,
				{ country: 'MM' },
				'cod',
				displayCurrency,
				locals.user?.id
			)
		: {
				subtotal: 0,
				discount: 0,
				shipping: 0,
				tax: 0,
				taxLabel: null,
				codFee: 0,
				total: 0,
				couponMessage: null,
				discountSource: null,
				freeShipping: false,
				displayTotalLabel: null
			};

	const codCopy = await getSetting('cod_copy', '');
	const bankInstructions = await getSetting(
		SETTING_BANK_TRANSFER_INSTRUCTIONS,
		'Transfer the order total to our KBZ bank account and include your order number as the reference.'
	);
	const codFeeCents = Number(await getSetting(SETTING_COD_FEE_CENTS, '0')) || 0;
	const cardPaymentsEnabled =
		isSettingEnabled(await getSetting(SETTING_FEATURE_CARD_PAYMENTS, '0')) &&
		stripeGatewayAvailable();
	const guestEmailVerifyOptional = isSettingEnabled(
		await getSetting(SETTING_FEATURE_GUEST_EMAIL_VERIFY_OPTIONAL, '1')
	);

	await touchCheckoutAbandonment(cartId, locals.user?.email);

	return {
		lines,
		displayCurrency,
		usdToMmk,
		methods,
		addresses,
		preview,
		user: locals.user,
		codCopy,
		bankInstructions,
		codFeeCents,
		cardPaymentsEnabled,
		guestEmailVerifyOptional
	};
};

export const actions: Actions = {
	place: async (event) => {
		assertRateLimit(clientRateLimitKey(event.request, 'checkout-place'), 8, 60_000);
		if (event.locals.user) await requireVerifiedEmail(event);
		const cartId = event.locals.cartId!;
		const form = await event.request.formData();

		const cardPaymentsEnabled =
			isSettingEnabled(await getSetting(SETTING_FEATURE_CARD_PAYMENTS, '0')) &&
			stripeGatewayAvailable();

		const paymentRaw = String(form.get('payment') ?? '');
		const paymentResult = validatePlacementPayment(paymentRaw, { cardPaymentsEnabled });
		if (!paymentResult.ok) {
			if (paymentResult.httpStatus === 501) {
				throw error(501, paymentResult.message);
			}
			return fail(400, { message: paymentResult.message });
		}

		const guestEmailVerifyOptional = isSettingEnabled(
			await getSetting(SETTING_FEATURE_GUEST_EMAIL_VERIFY_OPTIONAL, '1')
		);
		const guestEmail = resolveCheckoutGuestEmail({
			userEmail: event.locals.user?.email,
			formEmail: String(form.get('email') ?? ''),
			skipGuestVerification: form.get('skipGuestVerify') === 'on',
			guestVerifyOptionalEnabled: guestEmailVerifyOptional
		});
		if (!guestEmail.ok) return fail(400, { message: guestEmail.message });

		const address = {
			line1: String(form.get('line1')),
			line2: String(form.get('line2') ?? '') || undefined,
			city: String(form.get('city')),
			state: String(form.get('state') ?? '') || undefined,
			postal: String(form.get('postal')),
			country: String(form.get('country') ?? 'MM').toUpperCase(),
			phone: String(form.get('phone') ?? '') || undefined
		};

		const mmCheck = validateMmAddress({
			line1: address.line1,
			city: address.city,
			postal: address.postal,
			country: address.country,
			phone: address.phone
		});
		if (!mmCheck.ok) return fail(400, { message: mmCheck.message });

		try {
			if (event.locals.user && form.get('saveAddress') === 'on') {
				await db.insert(s.address).values({
					userId: event.locals.user.id,
					line1: address.line1,
					line2: address.line2,
					city: address.city,
					state: address.state,
					postal: address.postal,
					country: address.country,
					phone: address.phone
				});
			}

			const idempotencyKey = String(form.get('placementKey') ?? '').trim() || crypto.randomUUID();

			const order = await placeOrder({
				cartId,
				userId: event.locals.user?.id,
				guestEmail: guestEmail.email,
				shippingAddress: address,
				shippingMethodId: Number(form.get('shippingMethodId')),
				paymentMethod: paymentResult.method,
				couponCode: String(form.get('coupon') ?? '') || undefined,
				giftMessage: String(form.get('giftMessage') ?? '') || undefined,
				placementIdempotencyKey: idempotencyKey,
				allowStripe: cardPaymentsEnabled,
				settlementCurrency: shopDisplayCurrencyFromCookies(event.cookies),
				sendCustomerOrderEmail: orderTransactionalEmailAllowed(
					event.cookies.get(EMAIL_PREFS_COOKIE)
				)
			});

			if (paymentResult.ui === 'card') {
				const gateway = resolvePaymentGateway('stripe');
				const session = await gateway.createCheckoutSession(order.id, order.totalCents);
				if (session.url) throw redirect(303, session.url);
				return fail(400, { message: 'Could not start card checkout' });
			}

			const successUrl = new URL('/checkout/success', event.url.origin);
			successUrl.searchParams.set('order', order.orderNumber);
			if (paymentResult.ui === 'bank') {
				successUrl.searchParams.set('payment', 'bank');
			}
			throw redirect(303, successUrl.pathname + successUrl.search);
		} catch (e) {
			if (e && typeof e === 'object' && 'status' in e && (e.status === 303 || e.status === 501))
				throw e;
			return fail(400, { message: e instanceof Error ? e.message : 'Checkout failed' });
		}
	}
};
