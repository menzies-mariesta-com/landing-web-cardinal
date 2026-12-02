import { fail } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import {
	getCartDetails,
	removeCartLine,
	setCartQty,
	cartSubtotalCents
} from '#lib/server/cart/index.ts';
import { previewCheckout } from '#lib/server/checkout/index.ts';
import { listShippingMethods } from '#lib/server/checkout/shipping.ts';

export const load: PageServerLoad = async ({ parent }) => {
	const { cartId } = await parent();
	const lines = await getCartDetails(cartId);
	const subtotal = await cartSubtotalCents(cartId);
	const methods = await listShippingMethods();
	const preview = methods[0]
		? await previewCheckout(cartId, methods[0].id)
		: { subtotal, discount: 0, shipping: 0, total: subtotal };
	return { lines, subtotal, methods, preview };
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