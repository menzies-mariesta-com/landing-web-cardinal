import { error } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';
import { db } from '#lib/server/db/index.ts';
import * as s from '#lib/server/db/schema';
import { inArray } from 'drizzle-orm';
import { getCatalogBaseCurrency } from '#lib/server/currency/catalog-base.ts';
import { PRINT_DOCUMENTS, resolvePrintProfile } from '#lib/print/registry.ts';
import { getStoreSettings } from '#lib/server/settings/index.ts';
import { requireAdminPermission } from '#lib/server/admin/guards.ts';

export const load: PageServerLoad = async (event) => {
	await requireAdminPermission(event, 'products:print_labels');
	const raw = event.url.searchParams.get('variants') ?? '';
	const qtyDefault = Math.min(99, Math.max(1, Number(event.url.searchParams.get('qty') ?? 1)));
	const ids = raw
		.split(',')
		.map((x) => Number(x.trim()))
		.filter((n) => Number.isFinite(n) && n > 0);
	if (ids.length === 0) throw error(400, 'Add ?variants=1,2,3 to the URL (from Products admin).');

	const variants = await db.select().from(s.productVariant).where(inArray(s.productVariant.id, ids));
	if (variants.length === 0) throw error(404, 'No matching variants');

	const productIds = [...new Set(variants.map((v) => v.productId))];
	const products = await db.select().from(s.product).where(inArray(s.product.id, productIds));
	const titleByProduct = Object.fromEntries(products.map((p) => [p.id, p.title]));

	const settings = await getStoreSettings();
	const doc = PRINT_DOCUMENTS['sku-label'];
	const profileId = resolvePrintProfile(doc, event.url.searchParams.get('profile'));

	const currency = await getCatalogBaseCurrency();

	return {
		doc,
		profileId,
		storeName: settings.store_name ?? 'Cardinal',
		currency,
		rows: variants.map((v) => ({
			sku: v.sku,
			title: titleByProduct[v.productId] ?? v.sku,
			priceCents: v.priceCents,
			qty: qtyDefault
		}))
	};
};