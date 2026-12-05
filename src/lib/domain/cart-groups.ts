export type CartLineWithOrg = {
	id: number;
	product: { organizationId: number; title: string; slug: string };
	[key: string]: unknown;
};

export function groupCartLinesByOrganization<T extends CartLineWithOrg>(
	lines: T[],
	orgNames: Map<number, { slug: string; displayName: string }>
): { organizationId: number; displayName: string; slug: string; lines: T[] }[] {
	const map = new Map<number, T[]>();
	for (const line of lines) {
		const id = line.product.organizationId;
		const bucket = map.get(id) ?? [];
		bucket.push(line);
		map.set(id, bucket);
	}
	return [...map.entries()].map(([organizationId, grouped]) => {
		const meta = orgNames.get(organizationId);
		return {
			organizationId,
			displayName: meta?.displayName ?? 'Seller',
			slug: meta?.slug ?? '',
			lines: grouped
		};
	});
}