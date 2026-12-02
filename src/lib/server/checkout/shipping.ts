import { quoteShippingCents } from '#lib/domain/shipping-quote.ts';
import { db } from '#lib/server/db/index.ts';
import * as s from '#lib/server/db/schema';
import { eq } from 'drizzle-orm';

type LineForShipping = {
	variant: { weightGrams: number };
	line: { qty: number };
};

export async function listShippingMethods() {
	return db
		.select()
		.from(s.shippingMethod)
		.where(eq(s.shippingMethod.isActive, 1))
		.orderBy(s.shippingMethod.sortOrder);
}

export async function quoteShipping(
	methodId: number,
	subtotalCents: number,
	lines: LineForShipping[]
): Promise<number> {
	const [method] = await db
		.select()
		.from(s.shippingMethod)
		.where(eq(s.shippingMethod.id, methodId));
	if (!method) return 0;

	const grams = lines.reduce((sum, l) => sum + l.variant.weightGrams * l.line.qty, 0);
	return quoteShippingCents(method.rules, subtotalCents, grams);
}
