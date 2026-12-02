export function publicUrlForKey(key: string): string {
	const base = typeof window !== 'undefined' ? import.meta.env.PUBLIC_STORAGE_BASE_URL : process.env.PUBLIC_STORAGE_BASE_URL;
	if (base) return `${String(base).replace(/\/$/, '')}/${key}`;
	return `/api/media/${encodeURIComponent(key)}`;
}