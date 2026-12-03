import { fail } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import { db } from '#lib/server/db/index.ts';
import * as s from '#lib/server/db/schema';
import { desc, eq } from 'drizzle-orm';
import {
	addProductGalleryItem,
	addProductGalleryItems,
	adjustInventory,
	createProduct,
	removeProductGalleryItem,
	setProductProfileOrCover
} from '#lib/server/admin/catalog-mutations.ts';
import { recordAdminAudit } from '#lib/server/admin/audit.ts';
import { issueProductPreviewToken } from '#lib/server/admin/preview-tokens.ts';
import { sendLowStockAlertEmailIfEnabled } from '#lib/server/admin/low-stock-alerts.ts';
import { ORIGIN } from '$app/env/private';
import { listCategories } from '#lib/server/catalog/index.ts';
import type { LineageTag } from '#lib/domain/enums.ts';
import { requireAdminPermission } from '#lib/server/admin/guards.ts';
import { parseAdminPriceToCatalogMinor } from '#lib/currency/money.ts';
import { getCatalogBaseCurrency } from '#lib/server/currency/catalog-base.ts';

export const load: PageServerLoad = async (event) => {
	await requireAdminPermission(event, 'products:view');
	const products = await db.select().from(s.product).orderBy(desc(s.product.createdAt)).limit(100);
	const variants = await db.select().from(s.productVariant);
	const gallery = await db.select().from(s.productImage).orderBy(s.productImage.sortOrder);
	const categories = await listCategories(false);
	const catalogBaseCurrency = await getCatalogBaseCurrency();
	return {
		products,
		variants,
		gallery,
		catalogBaseCurrency,
		categories: categories.map((c) => ({ id: c.id, name: c.name, slug: c.slug, parentId: c.parentId }))
	};
};

export const actions: Actions = {
	create: async (event) => {
		await requireAdminPermission(event, 'products:create');
		const fd = await event.request.formData();
		let created: Awaited<ReturnType<typeof createProduct>>;
		try {
			const categoryId = Number(fd.get('categoryId'));
			created = await createProduct({
				slug: String(fd.get('slug')),
				title: String(fd.get('title')),
				description: String(fd.get('description') ?? ''),
				lineageTag: String(fd.get('lineage')) as LineageTag,
				sku: String(fd.get('sku')),
				priceCents: parseAdminPriceToCatalogMinor(
					String(fd.get('price') ?? ''),
					await getCatalogBaseCurrency()
				),
				stockQty: Number(fd.get('stock') ?? 0),
				categoryIds: categoryId ? [categoryId] : undefined
			});
			await recordAdminAudit({
				actorUserId: event.locals.user!.id,
				action: 'create',
				resource: 'product',
				resourceId: created.id,
				detail: { slug: created.slug }
			});
		} catch (e) {
			return fail(400, { message: e instanceof Error ? e.message : 'Failed' });
		}
		return { created: true, productId: created.id };
	},
	adjustStock: async (event) => {
		await requireAdminPermission(event, 'products:adjust_stock');
		const fd = await event.request.formData();
		const variantId = Number(fd.get('variantId'));
		const delta = Number(fd.get('delta'));
		try {
			await adjustInventory(variantId, delta, event.locals.user!.id, 'manual_adjust');
			await recordAdminAudit({
				actorUserId: event.locals.user!.id,
				action: 'adjust_stock',
				resource: 'product_variant',
				resourceId: variantId,
				detail: { delta }
			});
			void sendLowStockAlertEmailIfEnabled();
		} catch (e) {
			return fail(400, { message: e instanceof Error ? e.message : 'Failed' });
		}
		return { adjusted: true };
	},
	setProfile: async (event) => {
		await requireAdminPermission(event, 'products:create');
		const fd = await event.request.formData();
		const productId = Number(fd.get('productId'));
		const key = String(fd.get('storageKey'));
		const patch = await setProductProfileOrCover(productId, 'profile', key);
		return { mediaUpdated: true, ...patch };
	},
	setCover: async (event) => {
		await requireAdminPermission(event, 'products:create');
		const fd = await event.request.formData();
		const productId = Number(fd.get('productId'));
		const key = String(fd.get('storageKey'));
		const patch = await setProductProfileOrCover(productId, 'cover', key);
		return { mediaUpdated: true, ...patch };
	},
	addGallery: async (event) => {
		await requireAdminPermission(event, 'products:create');
		const fd = await event.request.formData();
		const item = await addProductGalleryItem({
			productId: Number(fd.get('productId')),
			storageKey: String(fd.get('storageKey')),
			contentType: String(fd.get('contentType')),
			alt: String(fd.get('alt') ?? '')
		});
		return { mediaUpdated: true, item };
	},
	removeGallery: async (event) => {
		await requireAdminPermission(event, 'products:create');
		const fd = await event.request.formData();
		const result = await removeProductGalleryItem(Number(fd.get('imageId')));
		return { mediaUpdated: true, ...result };
	},
	addGalleryBulk: async (event) => {
		await requireAdminPermission(event, 'products:create');
		const fd = await event.request.formData();
		const productId = Number(fd.get('productId'));
		const keys = fd.getAll('storageKey').map(String);
		const types = fd.getAll('contentType').map(String);
		const items = keys.map((storageKey, i) => ({
			storageKey,
			contentType: types[i] ?? 'image/jpeg'
		}));
		const inserted = await addProductGalleryItems(productId, items);
		await recordAdminAudit({
			actorUserId: event.locals.user!.id,
			action: 'bulk_upload',
			resource: 'product',
			resourceId: productId,
			detail: { count: items.length }
		});
		return { mediaUpdated: true, bulkCount: items.length, items: inserted };
	},
	createPreviewLink: async (event) => {
		await requireAdminPermission(event, 'products:view');
		const productId = Number((await event.request.formData()).get('productId'));
		const [product] = await db.select().from(s.product).where(eq(s.product.id, productId));
		if (!product) return fail(404, { message: 'Product not found' });
		const { token, expiresAt } = await issueProductPreviewToken(productId, event.locals.user!.id);
		const previewUrl = `${ORIGIN}/p/${product.slug}?preview=${encodeURIComponent(token)}`;
		await recordAdminAudit({
			actorUserId: event.locals.user!.id,
			action: 'preview_link',
			resource: 'product',
			resourceId: productId
		});
		return { previewUrl, previewExpiresAt: expiresAt.toISOString() };
	}
};