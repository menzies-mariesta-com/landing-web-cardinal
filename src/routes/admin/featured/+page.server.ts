import { fail } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import { requireAdminPermission } from '#lib/server/admin/guards.ts';
import {
	HOME_FEATURED_COLLECTION_SLUG,
	ensureFeaturedCollection,
	listCollectionProductIds,
	listFeaturedCollections,
	replaceFeaturedCollectionProducts,
	updateFeaturedCollectionMeta
} from '#lib/server/admin/featured-collections.ts';
import { recordAdminAudit } from '#lib/server/admin/audit.ts';
import { db } from '#lib/server/db/index.ts';
import * as s from '#lib/server/db/schema';
import { asc } from 'drizzle-orm';
import type { LineageTag } from '#lib/domain/enums.ts';

export const load: PageServerLoad = async (event) => {
	await requireAdminPermission(event, 'featured:view');
	await ensureFeaturedCollection({ slug: HOME_FEATURED_COLLECTION_SLUG, title: 'Home featured picks' });
	const collections = await listFeaturedCollections();
	const home = collections.find((c) => c.slug === HOME_FEATURED_COLLECTION_SLUG)!;
	const productLinks = await listCollectionProductIds(home.id);
	const products = await db.select().from(s.product).orderBy(asc(s.product.title));
	const selectedIds = productLinks.map((l) => l.productId);
	return { collections, home, products, selectedIds };
};

export const actions: Actions = {
	saveHomeFeatured: async (event) => {
		await requireAdminPermission(event, 'featured:save');
		const fd = await event.request.formData();
		const title = String(fd.get('title') ?? '').trim();
		const lineage = String(fd.get('lineage') ?? '').trim();
		const ordered = fd
			.getAll('productIds')
			.map((v) => Number(v))
			.filter((id) => Number.isFinite(id) && id > 0);
		const home = await ensureFeaturedCollection({ slug: HOME_FEATURED_COLLECTION_SLUG, title: title || 'Home featured picks' });
		await updateFeaturedCollectionMeta(home.id, {
			title: title || home.title,
			lineageTag: lineage ? (lineage as LineageTag) : null
		});
		await replaceFeaturedCollectionProducts(home.id, ordered);
		await recordAdminAudit({
			actorUserId: event.locals.user?.id,
			action: 'save',
			resource: 'featured_collection',
			resourceId: home.id,
			detail: { slug: HOME_FEATURED_COLLECTION_SLUG, productCount: ordered.length }
		});
		return { saved: true };
	},
	createCollection: async (event) => {
		await requireAdminPermission(event, 'featured:save');
		const fd = await event.request.formData();
		const slug = String(fd.get('slug') ?? '')
			.trim()
			.toLowerCase();
		const title = String(fd.get('title') ?? '').trim();
		if (!slug || !title) return fail(400, { message: 'Slug and title required' });
		await ensureFeaturedCollection({ slug, title });
		await recordAdminAudit({
			actorUserId: event.locals.user?.id,
			action: 'create',
			resource: 'featured_collection',
			resourceId: slug
		});
		return { created: true };
	}
};