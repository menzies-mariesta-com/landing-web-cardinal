import { describe, expect, it, vi } from 'vitest';

vi.mock('../storage.ts', () => ({
	UPLOADS_BUCKET: 'uploads',
	createS3Client: () => ({})
}));

describe('resolveMediaServeUrl', () => {
	it('returns public base URL when configured', async () => {
		const prev = process.env.PUBLIC_STORAGE_BASE_URL;
		process.env.PUBLIC_STORAGE_BASE_URL = 'https://cdn.example/';
		vi.resetModules();
		const { resolveMediaServeUrl } = await import('./products.ts');
		expect(resolveMediaServeUrl('products/1/abc.webp')).toBe(
			'https://cdn.example/products/1/abc.webp'
		);
		process.env.PUBLIC_STORAGE_BASE_URL = prev;
	});

	it('returns null when public base is unset (proxy via /api/media)', async () => {
		const prev = process.env.PUBLIC_STORAGE_BASE_URL;
		delete process.env.PUBLIC_STORAGE_BASE_URL;
		vi.resetModules();
		const { resolveMediaServeUrl } = await import('./products.ts');
		expect(resolveMediaServeUrl('products/1/abc.webp')).toBeNull();
		process.env.PUBLIC_STORAGE_BASE_URL = prev;
	});
});