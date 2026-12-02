import { describe, expect, it } from 'vitest';
import { buildCategoryTree, categoryHref } from './category-tree.ts';

describe('buildCategoryTree', () => {
	it('nests children under roots', () => {
		const tree = buildCategoryTree([
			{ id: 1, parentId: null, slug: 'tech', name: 'Tech', path: 'tech' },
			{ id: 2, parentId: 1, slug: 'phones', name: 'Phones', path: 'tech/phones' }
		]);
		expect(tree).toHaveLength(1);
		expect(tree[0].children[0].slug).toBe('phones');
		expect(categoryHref(tree[0].children[0])).toBe('/c/tech/phones');
	});
});