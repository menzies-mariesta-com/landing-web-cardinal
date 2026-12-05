import { describe, expect, it } from 'vitest';
import { groupCartLinesByOrganization } from './cart-groups.ts';

describe('groupCartLinesByOrganization', () => {
	it('groups lines by organization id', () => {
		const orgNames = new Map([
			[1, { slug: 'a', displayName: 'Shop A' }],
			[2, { slug: 'b', displayName: 'Shop B' }]
		]);
		const groups = groupCartLinesByOrganization(
			[
				{ id: 1, product: { organizationId: 1, title: 'X', slug: 'x' } },
				{ id: 2, product: { organizationId: 2, title: 'Y', slug: 'y' } },
				{ id: 3, product: { organizationId: 1, title: 'Z', slug: 'z' } }
			],
			orgNames
		);
		expect(groups).toHaveLength(2);
		expect(groups.find((g) => g.organizationId === 1)?.lines).toHaveLength(2);
	});
});