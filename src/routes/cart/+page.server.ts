import { fail } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import {
	getCartDetails,
	removeCartLine,
	setCartQty,
	cartSubtotalCents,
	cartLineDisplayTotalCents
} from '#lib/server/cart/index.ts';
import { previewCheckout } from '#lib/server/checkout/index.ts';
import { listShippingMethods } from '#lib/server/checkout/shipping.ts';
import { db } from '#lib/server/db/index.ts';
import * as s from '#lib/server/db/schema';
import { inArray } from 'drizzle-orm';
import { groupCartLinesByOrganization } from '#lib/domain/cart-groups.ts';

export const load: PageServerLoad = async ({ parent, locals }) => {
	const { cartId, displayCurrency, usdToMmk } = await parent();
	const rawLines = await getCartDetails(cartId);
	const lines = rawLines.map((line) => ({
		...line,
		lineTotalCents: cartLineDisplayTotalCents(line, displayCurrency, usdToMmk),
		priceCurrency: line.product.priceCurrency
	}));
	const subtotal = await cartSubtotalCents(cartId, displayCurrency, usdToMmk);
	const methods = await listShippingMethods();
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
				subtotal,
				discount: 0,
				shipping: 0,
				tax: 0,
				taxLabel: null,
				codFee: 0,
				total: subtotal,
				couponMessage: null,
				discountSource: null,
				freeShipping: false
			};
	const orgIds = [...new Set(lines.map((l) => l.product.organizationId))];
	const orgRows =
		orgIds.length > 0
			? await db
					.select({
						id: s.organization.id,
						slug: s.organization.slug,
						displayName: s.organization.displayName
					})
					.from(s.organization)
					.where(inArray(s.organization.id, orgIds))
			: [];
	const orgNames = new Map(orgRows.map((o) => [o.id, { slug: o.slug, displayName: o.displayName }]));
	const sellerGroups = groupCartLinesByOrganization(lines, orgNames);
	return { lines, sellerGroups, subtotal, methods, preview, displayCurrency, usdToMmk };
};

export const actions: Actions = {
	update: async (event) => {
		const cartId = event.locals.cartId!;
		const form = await event.request.formData();
		const lineId = Number(form.get('lineId'));
		const qty = Number(form.get('qty'));
		try {
			await setCartQty(cartId, lineId, qty);
		} catch (e) {
			return fail(400, { message: e instanceof Error ? e.message : 'Update failed' });
		}
		return { updated: true };
	},
	remove: async (event) => {
		const cartId = event.locals.cartId!;
		const lineId = Number((await event.request.formData()).get('lineId'));
		try {
			await removeCartLine(cartId, lineId);
		} catch (e) {
			return fail(400, { message: e instanceof Error ? e.message : 'Remove failed' });
		}
		return { removed: true };
	}
};