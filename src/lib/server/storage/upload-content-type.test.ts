import { isHttpError } from '@sveltejs/kit';
import { describe, expect, it, vi } from 'vitest';
import { resolveUploadContentType } from './products.ts';

vi.mock('$app/env/private', () => ({
	ORIGIN: 'http://localhost:5173',
	DATABASE_URL: 'postgres://test:test@127.0.0.1:5432/test'
}));

describe('resolveUploadContentType', () => {
	it('keeps a valid browser MIME type', () => {
		expect(resolveUploadContentType({ type: 'image/png', name: 'photo.png' })).toBe('image/png');
	});

	it('infers from extension when File.type is empty', () => {
		expect(resolveUploadContentType({ type: '', name: 'gallery-item.jpeg' })).toBe('image/jpeg');
	});

	it('returns empty when type and extension are not allowed', () => {
		expect(resolveUploadContentType({ type: '', name: 'notes.txt' })).toBe('');
	});
});

describe('putProductUpload validation', () => {
	it('rejects empty content type before storage (maps to HTTP 400 via safeApiFailure)', async () => {
		const { putProductUpload } = await import('./products.ts');
		await expect(
			putProductUpload('products/1/x', '', new Uint8Array([1, 2, 3]))
		).rejects.toThrow('Invalid content type');
	});
});

describe('safeApiFailure upload errors', () => {
	it('returns 400 for invalid content type and 500 for unexpected storage errors', async () => {
		const { safeApiFailure } = await import('#lib/server/http/route-security-boundary.ts');

		function statusFor(message: string): number {
			try {
				safeApiFailure('api.upload.blob', new Error(message));
			} catch (e) {
				if (isHttpError(e)) return e.status;
			}
			throw new Error('expected HttpError');
		}

		expect(statusFor('Invalid content type')).toBe(400);
		expect(statusFor('File too large')).toBe(400);
		expect(statusFor('NoSuchBucket')).toBe(500);
	});
});