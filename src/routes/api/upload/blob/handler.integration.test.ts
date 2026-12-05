import { isHttpError } from '@sveltejs/kit';
import { describe, expect, it, vi } from 'vitest';
import { POST } from './+server.ts';
import type { RequestEvent } from '@sveltejs/kit';

vi.mock('#lib/server/guards.ts', async (importOriginal) => {
	const actual = await importOriginal<typeof import('#lib/server/guards.ts')>();
	return {
		...actual,
		requireUserApi: (event: RequestEvent) => {
			event.locals.user = {
				id: 'probe-user',
				email: 'probe@test.local',
				role: 'admin',
				emailVerified: true,
				createdAt: new Date(),
				updatedAt: new Date(),
				image: null,
				name: 'Probe'
			};
			return event.locals.user;
		}
	};
});

vi.mock('#lib/server/admin/guards.ts', () => ({
	requireAdminPermission: vi.fn(async () => {})
}));

type BlobRouteEvent = RequestEvent<Record<string, string>, '/api/upload/blob'>;

function minimalEvent(request: Request): BlobRouteEvent {
	return {
		request,
		url: new URL(request.url),
		locals: {},
		cookies: {
			get: () => undefined,
			set: () => {},
			delete: () => {},
			serialize: () => ''
		},
		getClientAddress: () => '127.0.0.1',
		isDataRequest: false,
		isSubRequest: false,
		platform: {},
		route: { id: '/api/upload/blob' },
		params: {},
		depends: () => {},
		parent: async () => ({}),
		fetch: globalThis.fetch,
		setHeaders: () => {},
		isRemoteRequest: false,
		tracing: { enabled: false, root: {}, current: {} }
	} as unknown as BlobRouteEvent;
}

describe('POST /api/upload/blob handler integration', () => {
	it('returns 200 JSON when form file is a File', async () => {
		const png = Buffer.from(
			'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==',
			'base64'
		);
		const form = new FormData();
		form.set('file', new File([png], 'tiny.png', { type: 'image/png' }));
		form.set('scope', 'product');
		form.set('productId', '1');

		const request = new Request('http://localhost:5173/api/upload/blob', {
			method: 'POST',
			headers: { Origin: 'http://localhost:5173' },
			body: form
		});

		const response = await POST(minimalEvent(request));
		const text = await response.text();
		expect(response.status, text).toBe(200);
		const body = JSON.parse(text) as { key: string; contentType: string };
		expect(body.key).toMatch(/^products\/1\//);
		expect(body.contentType).toBe('image/png');
	});

	it('rejects non-file form fields (400)', async () => {
		const form = new FormData();
		form.set('file', 'not-a-file');
		form.set('scope', 'product');

		const request = new Request('http://localhost:5173/api/upload/blob', {
			method: 'POST',
			headers: { Origin: 'http://localhost:5173' },
			body: form
		});

		try {
			await POST(minimalEvent(request));
			expect.fail('expected HttpError');
		} catch (e) {
			expect(isHttpError(e) && e.status).toBe(400);
		}
	});

	it('infers MIME from extension when File.type is empty', async () => {
		const png = Buffer.from(
			'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==',
			'base64'
		);
		const form = new FormData();
		form.set('file', new File([png], 'gallery-item.jpeg', { type: '' }));
		form.set('scope', 'product');
		form.set('productId', '1');

		const request = new Request('http://localhost:5173/api/upload/blob', {
			method: 'POST',
			headers: { Origin: 'http://localhost:5173' },
			body: form
		});

		const response = await POST(minimalEvent(request));
		const text = await response.text();
		expect(response.status, text).toBe(200);
		const body = JSON.parse(text) as { contentType: string };
		expect(body.contentType).toBe('image/jpeg');
	});
});