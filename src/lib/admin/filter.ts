export function matchesAdminFilter(haystack: string, needle: string): boolean {
	if (!needle.trim()) return true;
	return haystack.toLowerCase().includes(needle.trim().toLowerCase());
}

export function filterAdminRows<T>(
	rows: readonly T[],
	needle: string,
	pickText: (row: T) => string
): readonly T[] {
	if (!needle.trim()) return rows;
	return rows.filter((row) => matchesAdminFilter(pickText(row), needle));
}