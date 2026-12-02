export type CategoryNavNode = {
	id: number;
	slug: string;
	name: string;
	path: string;
	children: CategoryNavNode[];
};

type CategoryRow = {
	id: number;
	parentId: number | null;
	slug: string;
	name: string;
	path: string;
};

export function buildCategoryTree(rows: CategoryRow[]): CategoryNavNode[] {
	const byId = new Map<number, CategoryNavNode>();
	for (const row of rows) {
		byId.set(row.id, {
			id: row.id,
			slug: row.slug,
			name: row.name,
			path: row.path,
			children: []
		});
	}
	const roots: CategoryNavNode[] = [];
	for (const row of rows) {
		const node = byId.get(row.id)!;
		if (row.parentId && byId.has(row.parentId)) {
			byId.get(row.parentId)!.children.push(node);
		} else if (!row.parentId) {
			roots.push(node);
		}
	}
	const sortChildren = (nodes: CategoryNavNode[]) => {
		nodes.sort((a, b) => a.name.localeCompare(b.name));
		for (const n of nodes) sortChildren(n.children);
	};
	sortChildren(roots);
	return roots;
}

export function categoryHref(node: CategoryNavNode): string {
	return `/c/${node.path}`;
}