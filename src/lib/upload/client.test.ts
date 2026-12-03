import { afterEach, describe, expect, it, vi } from 'vitest';
import { uploadViaPresign } from './client.ts';

describe('uploadViaPresign', () => {
	afterEach(() => {
		vi.unstubAllGlobals();
	});

	it('posts the file to the same-origin blob API, not Neon presigned PUT', async () => {
		const fetchMock = vi.fn().mockResolvedValue(
			new Response(JSON.stringify({ key: 'products/1/x', contentType: 'image/png' }), {
				status: 200,
				headers: { 'Content-Type': 'application/json' }
			})
		);
		vi.stubGlobal('fetch', fetchMock);

		const file = new File([new Uint8Array([1, 2, 3])], 'x.png', { type: 'image/png' });
		const result = await uploadViaPresign(file, { scope: 'product', productId: 1 });

		expect(result).toEqual({ key: 'products/1/x', contentType: 'image/png' });
		expect(fetchMock).toHaveBeenCalledTimes(1);
		const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
		expect(url).toBe('/api/upload/blob');
		expect(init.method).toBe('POST');
		expect(init.credentials).toBe('same-origin');
		expect(init.body).toBeInstanceOf(FormData);
		expect(String(init.body)).not.toContain('neon.tech');
	});
});