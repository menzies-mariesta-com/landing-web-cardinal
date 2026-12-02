import { error, redirect } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { getOrderForUser, getOrderDetail } from '#lib/server/orders/index.ts';
import { addToCart } from '#lib/server/cart/index.ts';

export const POST: RequestHandler = async ({ params, locals }) => {
	if (!locals.user) throw error(401);
	const orderId = Number(params.id);
	if (!(await getOrderForUser(orderId, locals.user.id))) throw error(404);
	const detail = await getOrderDetail(orderId);
	if (!detail) throw error(404);
	const cartId = locals.cartId!;
	for (const line of detail.lines) {
		await addToCart(cartId, line.variantId, line.qty);
	}
	throw redirect(303, '/cart');
};