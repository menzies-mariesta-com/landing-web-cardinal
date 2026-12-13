import { fail } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import { db } from '#lib/server/db/index.ts';
import * as s from '#lib/server/db/schema';
import { and, desc, eq, inArray } from 'drizzle-orm';
import { createProduct } from '#lib/server/admin/catalog-mutations.ts';
import { listCategories } from '#lib/server/catalog/index.ts';
import { parseAdminPriceToCatalogMinor } from '#lib/currency/money.ts';
import { parseProductPriceCurrency } from '#lib/domain/currency.ts';
import type { LineageTag } from '#lib/domain/enums.ts';
import { parseProductAutosaveConflict } from '#lib/domain/seller-products.ts';
import { loadSellerPanelContext, requireSellerPermission } from '#lib/server/seller/guards.ts';
import { loadSellerProductsStats } from '#lib/server/seller/products-stats-load.ts';

function csvEscape(v: string) {
	if (/[",\n]/.test(v)) return `"${v.replace(/"/g, '""')}"`;
	return v;
}

export const load: PageServerLoad = async ({ parent, ...event }) => {
	await requireSellerPermission(event, 'products:view');
	const { organization, sellerPermissions } = await parent();
	const [{ stats, payouts }, products, variants, categories] = await Promise.all([
		loadSellerProductsStats(organization.id),
		db
			.select()
			.from(s.product)
			.where(eq(s.product.organizationId, organization.id))
			.orderBy(desc(s.product.createdAt))
			.limit(100),
		db.select().from(s.productVariant),
		listCategories(false)
	]);
	const shopQ = organization.slug ? `?shop=${encodeURIComponent(organization.slug)}` : '';
	return {
		stats,
		payouts,
		permissions: {
			canExport: sellerPermissions.includes('products:view'),
			canAdjust: sellerPermissions.includes('products:adjust_stock'),
			canViewPayouts: sellerPermissions.includes('payouts:view')
		},
		shopQuery: shopQ,
		products: products.map((p) => ({
			id: p.id,
			title: p.title,
			slug: p.slug,
			status: p.status,
			priceCurrency: p.priceCurrency,
			updatedAtIso: p.updatedAt.toISOString()
		})),
		variants: variants.filter((v) => products.some((p) => p.id === v.productId)),
		categories
	};
};

export const actions: Actions = {
	create: async (event) => {
		await requireSellerPermission(event, 'products:create');
		const { ctx } = await loadSellerPanelContext(event);
		const organization = ctx.organization;
		const fd = await event.request.formData();
		const priceCurrency = parseProductPriceCurrency(String(fd.get('priceCurrency') ?? 'USD'));
		try {
			const categoryId = Number(fd.get('categoryId'));
			await createProduct({
				organizationId: organization.id,
				slug: String(fd.get('slug')),
				title: String(fd.get('title')),
				description: String(fd.get('description') ?? ''),
				lineageTag: String(fd.get('lineage')) as LineageTag,
				sku: String(fd.get('sku')),
				priceCurrency,
				priceCents: parseAdminPriceToCatalogMinor(String(fd.get('price') ?? ''), priceCurrency),
				stockQty: Number(fd.get('stock') ?? 0),
				status: organization.isPlatform ? 'active' : 'draft',
				categoryIds: categoryId ? [categoryId] : undefined
			});
		} catch (e) {
			return fail(400, { message: e instanceof Error ? e.message : 'Create failed' });
		}
		return { created: true };
	},

	exportCsv: async (event) => {
		await requireSellerPermission(event, 'products:view');
		const { ctx } = await loadSellerPanelContext(event);
		const organization = ctx.organization;
		const rows = await db
			.select({
				id: s.product.id,
				title: s.product.title,
				slug: s.product.slug,
				status: s.product.status
			})
			.from(s.product)
			.where(eq(s.product.organizationId, organization.id))
			.limit(500);
		const lines = [
			'product_id,title,slug,status',
			...rows.map((r) => [r.id, csvEscape(r.title), csvEscape(r.slug), r.status].join(','))
		];
		return {
			exportCsv: lines.join('\n'),
			filename: `cardinal-seller-products-${organization.slug}.csv`
		};
	},

	batchArchive: async (event) => {
		await requireSellerPermission(event, 'products:adjust_stock');
		const { ctx } = await loadSellerPanelContext(event);
		const organization = ctx.organization;
		const fd = await event.request.formData();
		const ids = fd
			.getAll('productId')
			.map((v) => Number(v))
			.filter((n) => Number.isFinite(n) && n > 0);
		if (!ids.length) return fail(400, { message: 'No products selected' });
		await db
			.update(s.product)
			.set({ status: 'archived', updatedAt: new Date() })
			.where(and(eq(s.product.organizationId, organization.id), inArray(s.product.id, ids)));
		return { undoArchive: true, archivedIds: ids };
	},

	undoArchive: async (event) => {
		await requireSellerPermission(event, 'products:adjust_stock');
		const { ctx } = await loadSellerPanelContext(event);
		const organization = ctx.organization;
		const fd = await event.request.formData();
		const ids = fd
			.getAll('productId')
			.map((v) => Number(v))
			.filter((n) => Number.isFinite(n) && n > 0);
		await db
			.update(s.product)
			.set({ status: 'draft', updatedAt: new Date() })
			.where(and(eq(s.product.organizationId, organization.id), inArray(s.product.id, ids)));
		return { restored: true };
	},

	autosaveTitle: async (event) => {
		await requireSellerPermission(event, 'products:adjust_stock');
		const { ctx } = await loadSellerPanelContext(event);
		const organization = ctx.organization;
		const fd = await event.request.formData();
		const productId = Number(fd.get('productId'));
		const title = String(fd.get('title') ?? '').trim();
		const clientUpdatedAt = String(fd.get('updatedAt') ?? '');
		if (!title) return fail(400, { message: 'Title required' });
		const [row] = await db
			.select()
			.from(s.product)
			.where(and(eq(s.product.id, productId), eq(s.product.organizationId, organization.id)))
			.limit(1);
		if (!row) return fail(404, { message: 'Product not found' });
		if (parseProductAutosaveConflict(clientUpdatedAt, row.updatedAt)) {
			return fail(409, { conflict: true, message: 'This product was updated elsewhere.' });
		}
		await db
			.update(s.product)
			.set({ title, updatedAt: new Date() })
			.where(eq(s.product.id, productId));
		return { saved: true };
	}
};