import { db } from '#lib/server/db/index.ts';
import * as s from '#lib/server/db/schema';
import { eq, sql } from 'drizzle-orm';
import { paymentStatusForMethod } from '#lib/domain/order-machine.ts';
import type { CheckoutPreview } from '#lib/domain/checkout-preview.ts';
import type { ShopDisplayCurrency } from '#lib/domain/currency.ts';
import { parseProductPriceCurrency } from '#lib/domain/currency.ts';
import { catalogMinorToSettlementMinor } from '#lib/currency/money.ts';
import { cartSubtotalCents, getCartDetails } from '#lib/server/cart/index.ts';
import { incrementCouponUsage } from '#lib/server/checkout/coupon.ts';
import { evaluateCheckoutDiscount } from '#lib/server/checkout/membership-discount.ts';
import { lineSubtotalAfterOrderDiscount } from '#lib/domain/membership.ts';
import { quoteShipping } from '#lib/server/checkout/shipping.ts';
import { getSetting } from '#lib/server/settings/index.ts';
import {
	isSettingEnabled,
	SETTING_COD_FEE_CENTS,
	SETTING_FEATURE_TAX_LINES,
	SETTING_TAX_RULES_JSON
} from '#lib/domain/settings-keys.ts';
import { parseTaxRules, quoteTaxCents, resolveTaxRule } from '#lib/domain/tax.ts';
import {
	assertStoredPaymentMethod,
	type CheckoutPaymentMethod
} from '#lib/domain/checkout-payment.ts';
import { normalizeCheckoutAddress } from '#lib/domain/checkout-address.ts';
import { resolveCheckoutCouponCode } from '#lib/domain/checkout-coupon.ts';
import { codFeeCentsForMethod, composeCheckoutTotalCents } from '#lib/domain/checkout-totals.ts';
import { CHECKOUT_STOCK_RESERVATION_TTL_MS, codRiskScore } from '#lib/domain/marketplace-ops-gen1.ts';
import { DEFAULT_USD_MMK_RATE, parseUsdMmkRate, SETTING_FX_USD_MMK } from '#lib/domain/currency.ts';
import { formatCatalogMinor } from '#lib/currency/money.ts';
import { runOrderStatusSideEffects } from '#lib/server/orders/status-lifecycle.ts';

export type CheckoutInput = {
	cartId: number;
	userId?: string;
	guestEmail: string;
	shippingAddress: s.AddressSnapshot;
	shippingMethodId: number;
	paymentMethod: CheckoutPaymentMethod;
	couponCode?: string;
	giftMessage?: string;
	placementIdempotencyKey?: string;
	allowStripe?: boolean;
	/** Shopper settlement currency for totals and order snapshot. */
	settlementCurrency: ShopDisplayCurrency;
	/** Honors account email prefs cookie at checkout; default send. */
	sendCustomerOrderEmail?: boolean;
};

export type PreviewInput = {
	cartId: number;
	shippingMethodId: number;
	couponCode?: string;
	userId?: string;
	country?: string;
	state?: string;
	paymentMethod?: CheckoutPaymentMethod;
	settlementCurrency: ShopDisplayCurrency;
};

async function configuredCodFeeCents(): Promise<number> {
	const raw = await getSetting(SETTING_COD_FEE_CENTS, '0');
	const n = Number(raw);
	return Number.isFinite(n) && n > 0 ? Math.floor(n) : 0;
}

async function secondaryDisplayLabel(
	settlementMinorTotal: number,
	settlement: ShopDisplayCurrency
): Promise<string | null> {
	const usdToMmk = parseUsdMmkRate(await getSetting(SETTING_FX_USD_MMK, String(DEFAULT_USD_MMK_RATE)));
	const secondary: ShopDisplayCurrency = settlement === 'USD' ? 'MMK' : 'USD';
	return formatCatalogMinor(settlementMinorTotal, settlement, secondary, usdToMmk);
}

export async function previewCheckoutTotals(input: PreviewInput): Promise<CheckoutPreview> {
	const usdToMmk = parseUsdMmkRate(await getSetting(SETTING_FX_USD_MMK, String(DEFAULT_USD_MMK_RATE)));
	const subtotal = await cartSubtotalCents(input.cartId, input.settlementCurrency, usdToMmk);
	const discount = await evaluateCheckoutDiscount(input.userId, input.couponCode, subtotal);
	const lines = await getCartDetails(input.cartId);
	const shippingRaw = await quoteShipping(
		input.shippingMethodId,
		subtotal,
		lines.map((l) => ({ variant: l.variant, line: { qty: l.qty } }))
	);
	const shipping = discount.freeShipping ? 0 : shippingRaw;
	const taxable = Math.max(0, subtotal - discount.discountCents);

	let tax = 0;
	let taxLabel: string | null = null;
	if (isSettingEnabled(await getSetting(SETTING_FEATURE_TAX_LINES, '0'))) {
		const rules = parseTaxRules(await getSetting(SETTING_TAX_RULES_JSON, '[]'));
		const rule = resolveTaxRule(rules, {
			country: input.country ?? 'MM',
			state: input.state
		});
		if (rule) {
			tax = quoteTaxCents(taxable, rule.rateBps);
			taxLabel = rule.label ?? `Tax (${rule.rateBps / 100}%)`;
		}
	}

	const codFee = codFeeCentsForMethod(
		input.paymentMethod ?? 'bank_transfer',
		await configuredCodFeeCents()
	);

	const total = composeCheckoutTotalCents({
		subtotalCents: subtotal,
		discountCents: discount.discountCents,
		shippingCents: shipping,
		taxCents: tax,
		codFeeCents: codFee
	});

	return {
		subtotal,
		discount: discount.discountCents,
		shipping,
		tax,
		taxLabel,
		codFee,
		total,
		couponMessage: discount.couponMessage,
		discountSource: discount.discountSource,
		freeShipping: discount.freeShipping,
		displayTotalLabel: await secondaryDisplayLabel(total, input.settlementCurrency)
	};
}

export async function previewCheckout(
	cartId: number,
	shippingMethodId: number,
	couponCode?: string,
	address?: Pick<s.AddressSnapshot, 'country' | 'state'>,
	paymentMethod?: CheckoutPaymentMethod,
	settlementCurrency: ShopDisplayCurrency = 'MMK',
	userId?: string
) {
	return previewCheckoutTotals({
		cartId,
		shippingMethodId,
		couponCode,
		userId,
		country: address?.country,
		state: address?.state,
		paymentMethod,
		settlementCurrency
	});
}

export async function placeOrder(input: CheckoutInput) {
	const paymentMethod = assertStoredPaymentMethod(input.paymentMethod, {
		allowStripe: input.allowStripe ?? false
	});

	if (input.placementIdempotencyKey?.trim()) {
		const key = input.placementIdempotencyKey.trim();
		const [existing] = await db
			.select()
			.from(s.order)
			.where(eq(s.order.placementIdempotencyKey, key));
		if (existing) return existing;
	}

	const [cartRow] = await db.select().from(s.cart).where(eq(s.cart.id, input.cartId));
	const { code: couponCode, stackingError } = resolveCheckoutCouponCode(
		cartRow?.couponCode,
		input.couponCode
	);
	if (stackingError) throw new Error(stackingError);

	const shippingAddress = normalizeCheckoutAddress(input.shippingAddress);

	let checkoutDiscountSource: 'membership' | 'coupon' | null | undefined;

	const created = await db.transaction(async (tx) => {
		if (input.placementIdempotencyKey?.trim()) {
			const key = input.placementIdempotencyKey.trim();
			const [existing] = await tx
				.select()
				.from(s.order)
				.where(eq(s.order.placementIdempotencyKey, key));
			if (existing) return existing;
		}

		const lines = await tx
			.select({
				line: s.cartLine,
				variant: s.productVariant,
				product: s.product
			})
			.from(s.cartLine)
			.innerJoin(s.productVariant, eq(s.cartLine.variantId, s.productVariant.id))
			.innerJoin(s.product, eq(s.productVariant.productId, s.product.id))
			.where(eq(s.cartLine.cartId, input.cartId));

		if (lines.length === 0) throw new Error('Cart is empty');

		for (const { line, variant } of lines) {
			await tx.execute(sql`select id from product_variant where id = ${variant.id} for update`);
			const [fresh] = await tx
				.select()
				.from(s.productVariant)
				.where(eq(s.productVariant.id, variant.id));
			if (!fresh) throw new Error('Variant missing');
			const available = fresh.stockQty - fresh.reservedQty;
			if (line.qty > available) throw new Error(`Insufficient stock for ${fresh.sku}`);
		}

		const totals = await previewCheckoutTotals({
			cartId: input.cartId,
			shippingMethodId: input.shippingMethodId,
			couponCode,
			userId: input.userId,
			country: shippingAddress.country,
			state: shippingAddress.state,
			paymentMethod,
			settlementCurrency: input.settlementCurrency
		});
		checkoutDiscountSource = totals.discountSource ?? null;

		const orderNumber = `CDL-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
		const giftMessage = input.giftMessage?.trim() || null;

		const usdToMmk = parseUsdMmkRate(await getSetting(SETTING_FX_USD_MMK, String(DEFAULT_USD_MMK_RATE)));
		const sellerSubtotals = new Map<number, number>();

		const [created] = await tx
			.insert(s.order)
			.values({
				orderNumber,
				userId: input.userId,
				guestEmail: input.guestEmail.trim().toLowerCase(),
				status: 'pending_confirmation',
				paymentStatus: paymentStatusForMethod(paymentMethod),
				currency: input.settlementCurrency,
				subtotalCents: totals.subtotal,
				discountCents: totals.discount,
				shippingCents: totals.shipping,
				taxCents: totals.tax,
				codFeeCents: totals.codFee,
				totalCents: totals.total,
				shippingAddress,
				paymentMethod,
				giftMessage,
				placementIdempotencyKey: input.placementIdempotencyKey?.trim() || null
			})
			.returning();

		for (const { line, variant, product } of lines) {
			const [fresh] = await tx
				.select()
				.from(s.productVariant)
				.where(eq(s.productVariant.id, variant.id));
			if (!fresh) throw new Error('Variant missing');

			const unitPriceCents = catalogMinorToSettlementMinor(
				fresh.priceCents,
				parseProductPriceCurrency(product.priceCurrency),
				input.settlementCurrency,
				usdToMmk
			);

			await tx.insert(s.orderLine).values({
				orderId: created.id,
				organizationId: product.organizationId,
				variantId: fresh.id,
				titleSnapshot: product.title,
				skuSnapshot: fresh.sku,
				unitPriceCents,
				qty: line.qty,
				shippedQty: 0
			});

			const lineGross = unitPriceCents * line.qty;
			const lineNet = lineSubtotalAfterOrderDiscount(
				lineGross,
				totals.subtotal,
				totals.discount
			);
			sellerSubtotals.set(
				product.organizationId,
				(sellerSubtotals.get(product.organizationId) ?? 0) + lineNet
			);

			await tx
				.update(s.productVariant)
				.set({ reservedQty: fresh.reservedQty + line.qty })
				.where(eq(s.productVariant.id, fresh.id));

			await tx.insert(s.inventoryLedger).values({
				variantId: fresh.id,
				delta: 0,
				reason: 'reserve',
				refType: 'order',
				refId: String(created.id),
				actorUserId: input.userId
			});
		}

		for (const [organizationId, subtotalCents] of sellerSubtotals) {
			const [org] = await tx
				.select({ commissionBps: s.organization.commissionBps })
				.from(s.organization)
				.where(eq(s.organization.id, organizationId))
				.limit(1);
			const commissionBps = org?.commissionBps ?? 0;
			const commissionCents = Math.round((subtotalCents * commissionBps) / 10000);
			const payoutCents = subtotalCents - commissionCents;
			const [sf] = await tx
				.insert(s.sellerFulfillment)
				.values({
					orderId: created.id,
					organizationId,
					subtotalCents,
					commissionCents,
					payoutCents,
					currency: input.settlementCurrency,
					status: 'placed'
				})
				.returning();
			await tx.insert(s.payoutLedgerEntry).values({
				organizationId,
				sellerFulfillmentId: sf.id,
				amountCents: payoutCents,
				currency: input.settlementCurrency,
				note: `Order ${orderNumber}`
			});
		}

		const codRisk =
			paymentMethod === 'cod'
				? codRiskScore({
						regionCode: shippingAddress.country,
						basketCents: totals.total,
						isGuest: !input.userId
					})
				: null;
		await tx.insert(s.orderEvent).values({
			orderId: created.id,
			type: 'placed',
			actorUserId: input.userId,
			payload: {
				paymentMethod,
				checkoutReservationTtlMs: CHECKOUT_STOCK_RESERVATION_TTL_MS,
				...(codRisk != null ? { codRiskScore: codRisk } : {}),
				...(giftMessage ? { giftMessage } : {})
			}
		});

		await tx.delete(s.cartLine).where(eq(s.cartLine.cartId, input.cartId));
		await tx.delete(s.checkoutAbandonment).where(eq(s.checkoutAbandonment.cartId, input.cartId));

		return created;
	});
	if (couponCode && checkoutDiscountSource === 'coupon') {
		await incrementCouponUsage(couponCode);
	}
	const status = created.status as 'pending_confirmation';
	await runOrderStatusSideEffects(
		{
			orderId: created.id,
			orderNumber: created.orderNumber,
			userId: created.userId,
			guestEmail: created.guestEmail
		},
		status,
		{ sendCustomerOrderEmail: input.sendCustomerOrderEmail !== false }
	);
	return created;
}
