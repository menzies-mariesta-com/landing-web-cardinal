import { describe, expect, it, vi } from 'vitest';

vi.mock('../storage.ts', () => ({
	UPLOADS_BUCKET: 'uploads',
	createS3Client: () => ({})
}));

vi.mock('@aws-sdk/s3-request-presigner', () => ({
	getSignedUrl: vi.fn(async () => 'https://storage.example/presigned-get')
}));

describe('resolveMediaServeUrl', () => {
	it('returns public base URL when configured', async () => {
		const prev = process.env.PUBLIC_STORAGE_BASE_URL;
		process.env.PUBLIC_STORAGE_BASE_URL = 'https://cdn.example/';
		const { resolveMediaServeUrl } = await import('./products.ts');
		await expect(resolveMediaServeUrl('products/1/abc.webp')).resolves.toBe(
			'https://cdn.example/products/1/abc.webp'
		);
		process.env.PUBLIC_STORAGE_BASE_URL = prev;
	});

	it('presigns GET when public base is unset', async () => {
		const prev = process.env.PUBLIC_STORAGE_BASE_URL;
		delete process.env.PUBLIC_STORAGE_BASE_URL;
		vi.resetModules();
		const { resolveMediaServeUrl } = await import('./products.ts');
		const url = await resolveMediaServeUrl('products/1/abc.webp');
		expect(url).toMatch(/^https:\/\//);
		expect(url).not.toContain('/api/media/');
		process.env.PUBLIC_STORAGE_BASE_URL = prev;
	});
});