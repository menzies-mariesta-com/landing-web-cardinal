export type PresignScope = 'product' | 'category';

/** Upload through same-origin API; avoids browser CORS to Neon Object Storage. */
export async function uploadViaPresign(
	file: File,
	opts: { scope: PresignScope; productId?: number; categoryId?: number }
) {
	const body = new FormData();
	body.set('file', file);
	body.set('scope', opts.scope);
	if (opts.productId != null) body.set('productId', String(opts.productId));
	if (opts.categoryId != null) body.set('categoryId', String(opts.categoryId));

	const res = await fetch('/api/upload/blob', {
		method: 'POST',
		credentials: 'same-origin',
		body
	});
	if (!res.ok) {
		const text = await res.text();
		throw new Error(text || 'Could not upload');
	}
	const { key, contentType } = (await res.json()) as { key: string; contentType: string };
	return { key, contentType: contentType || file.type };
}