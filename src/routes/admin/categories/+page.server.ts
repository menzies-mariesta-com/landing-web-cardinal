import type { Actions, PageServerLoad } from './$types';
import { listCategories } from '#lib/server/catalog/index.ts';
import { setCategoryImageKey, setCategorySizeGuide, upsertCategory } from '#lib/server/admin/catalog-mutations.ts';
import { requireAdminPermission } from '#lib/server/admin/guards.ts';

export const load: PageServerLoad = async (event) => {
	await requireAdminPermission(event, 'categories:view');
	return { categories: await listCategories(false) };
};

export const actions: Actions = {
	save: async (event) => {
		await requireAdminPermission(event, 'categories:save');
		const fd = await event.request.formData();
		await upsertCategory({
			slug: String(fd.get('slug')),
			name: String(fd.get('name')),
			description: String(fd.get('description') ?? ''),
			sizeGuide: String(fd.get('sizeGuide') ?? '') || undefined,
			parentId: fd.get('parentId') ? Number(fd.get('parentId')) : undefined
		});
		return { saved: true };
	},
	saveSizeGuide: async (event) => {
		await requireAdminPermission(event, 'categories:save');
		const fd = await event.request.formData();
		await setCategorySizeGuide(Number(fd.get('categoryId')), String(fd.get('sizeGuide') ?? ''));
		return { saved: true };
	},
	setImage: async (event) => {
		await requireAdminPermission(event, 'categories:save');
		const fd = await event.request.formData();
		await setCategoryImageKey(Number(fd.get('categoryId')), String(fd.get('storageKey')));
		return { imageSet: true };
	}
};