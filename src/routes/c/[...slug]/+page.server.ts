import { error } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';
import { getCategoryBySlug, listCategories, listProducts } from '#lib/server/catalog/index.ts';
import { productCardPayload } from '#lib/catalog-helpers.ts';
import { categoryLeafSlug } from '#lib/testing/storefront-load-logic.ts';

export const load: PageServerLoad = async ({ params, url }) => {
	const slugParam = params.slug ?? '';
	const leafSlug = categoryLeafSlug(slugParam);
	const category = await getCategoryBySlug(leafSlug);
	if (!category) throw error(404, 'Category not found');

	const page = Number(url.searchParams.get('page') ?? '1');
	const allCategories = await listCategories();
	const childLines = allCategories
		.filter((c) => c.parentId === category.id)
		.map((c) => ({ slug: c.slug, name: c.name, path: c.path }));
	const result = await listProducts({
		categorySlug: category.slug,
		categoryIncludeDescendants: true,
		page
	});

	return {
		category,
		childLines,
		cards: result.products.map((p) => productCardPayload(p, result.variants, result.images)),
		total: result.total
	};
};