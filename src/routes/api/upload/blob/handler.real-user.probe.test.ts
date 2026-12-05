import { eq } from 'drizzle-orm';
import { describe, expect, it } from 'vitest';
import { db } from '#lib/server/db/index.ts';
import * as s from '#lib/server/db/schema.ts';
import { POST } from './+server.ts';
import type { RequestEvent } from '@sveltejs/kit';

type BlobRouteEvent = RequestEvent<Record<string, string>, '/api/upload/blob'>;

function minimalEvent(request: Request, user: NonNullable<RequestEvent['locals']['user']>): BlobRouteEvent {
	return {
		request,
		url: new URL(request.url),
		locals: { user, role: user.role },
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

describe.runIf(Boolean(process.env.DATABASE_URL))(
	'POST /api/upload/blob with DB-backed admin user',
	() => {
	it('returns 200 JSON for bootstrap admin when present in DB', async () => {
		const admins = await db.select().from(s.user).where(eq(s.user.role, 'admin')).limit(1);
		const row = admins[0];
		expect(row, 'no admin user row in database').toBeTruthy();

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

		const user = {
			id: row!.id,
			email: row!.email,
			role: 'admin' as const,
			emailVerified: true,
			createdAt: row!.createdAt,
			updatedAt: row!.updatedAt,
			image: row!.image,
			name: row!.name
		};

		const response = await POST(minimalEvent(request, user));
		const text = await response.text();
		expect(response.status, text).toBe(200);
		const body = JSON.parse(text) as { key: string; contentType: string };
		expect(body.contentType).toBe('image/png');
	});
});