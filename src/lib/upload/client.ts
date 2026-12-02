export type PresignScope = 'product' | 'category';

export async function uploadViaPresign(file: File, opts: { scope: PresignScope; productId?: number; categoryId?: number }) {
	const presignRes = await fetch('/api/upload/presign', {
		method: 'POST',
		headers: { 'Content-Type': 'application/json' },
		body: JSON.stringify({
			scope: opts.scope,
			productId: opts.productId,
			categoryId: opts.categoryId,
			contentType: file.type,
			contentLength: file.size
		})
	});
	if (!presignRes.ok) {
		const text = await presignRes.text();
		throw new Error(text || 'Could not prepare upload');
	}
	const { url, key } = (await presignRes.json()) as { url: string; key: string };
	const putRes = await fetch(url, {
		method: 'PUT',
		headers: { 'Content-Type': file.type },
		body: file
	});
	if (!putRes.ok) throw new Error('Upload failed');
	return { key, contentType: file.type };
}