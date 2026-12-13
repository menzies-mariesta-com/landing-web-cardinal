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
				id: '00000000-0000-0000-0000-000000000099',
				email: 'no-such-user@cardinal.local',
				role: 'admin',
				emailVerified: true,
				createdAt: new Date(),
				updatedAt: new Date(),
				image: null,
				name: 'Missing'
			};
			event.locals.role = 'admin';
			return event.locals.user;
		}
	};
});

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

describe('POST /api/upload/blob stale session', () => {
	it('requireAdminPermission returns 401 when session user is absent from Postgres', async () => {
		const { requireAdminPermission } = await import('#lib/server/admin/guards.ts');
		const request = new Request('http://localhost:5173/api/upload/blob', { method: 'POST' });
		const event = minimalEvent(request);
		event.locals.user = {
			id: '00000000-0000-0000-0000-000000000099',
			email: 'no-such-user@cardinal.local',
			role: 'admin',
			emailVerified: true,
			createdAt: new Date(),
			updatedAt: new Date(),
			image: null,
			name: 'Missing'
		};
		event.locals.role = 'admin';

		try {
			await requireAdminPermission(event, 'products:create');
			expect.fail('expected HttpError');
		} catch (e) {
			expect(isHttpError(e) && e.status).toBe(401);
		}
	});

	it('POST returns 401 not opaque 500 when session user is absent from Postgres', async () => {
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

		try {
			await POST(minimalEvent(request));
			expect.fail('expected HttpError');
		} catch (e) {
			expect(isHttpError(e) && e.status).toBe(401);
		}
	});
});