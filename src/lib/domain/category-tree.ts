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

type CategoryParentRow = { id: number; parentId: number | null };

/** Category id plus all active descendants (BFS). */
export function collectCategoryScopeIds(rootId: number, rows: CategoryParentRow[]): number[] {
	const childrenByParent = new Map<number, number[]>();
	for (const row of rows) {
		if (row.parentId == null) continue;
		const list = childrenByParent.get(row.parentId) ?? [];
		list.push(row.id);
		childrenByParent.set(row.parentId, list);
	}
	const ids = [rootId];
	const queue = [rootId];
	while (queue.length > 0) {
		const id = queue.shift()!;
		for (const childId of childrenByParent.get(id) ?? []) {
			ids.push(childId);
			queue.push(childId);
		}
	}
	return ids;
}