export const DEFAULT_PAGE_SIZE = 10;

export function parsePageParam(raw: string | null | undefined, pageSize = DEFAULT_PAGE_SIZE) {
	const page = Math.max(1, Number.parseInt(raw ?? '1', 10) || 1);
	return { page, pageSize, offset: (page - 1) * pageSize };
}

export function slicePage<T>(items: T[], page: number, pageSize = DEFAULT_PAGE_SIZE) {
	const total = items.length;
	const slice = items.slice((page - 1) * pageSize, page * pageSize);
	return { slice, total, page, pageSize };
}