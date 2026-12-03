import type { RequestHandler } from './$types';
import { resolveMediaServeUrl } from '#lib/server/storage/products.ts';
import {
	assertRouteSecurityPrelude,
	safeApiFailure,
	withApiSecurityHeaders
} from '#lib/server/http/route-security-boundary.ts';

const MEDIA_CACHE = 'public, max-age=86400, stale-while-revalidate=604800';

export const GET: RequestHandler = async (event) => {
	try {
		assertRouteSecurityPrelude(event, 'api.media.key');
		const raw = event.params.key ?? '';
		if (!/^[\w./%-]+$/i.test(raw) || raw.includes('..')) {
			return withApiSecurityHeaders(new Response('Invalid key', { status: 400 }), 'api.media.key');
		}
		const key = decodeURIComponent(raw);
		const target = key.startsWith('seed/') ? '/placeholder-product.webp' : await resolveMediaServeUrl(key);
		return withApiSecurityHeaders(
			new Response(null, {
				status: 302,
				headers: {
					Location: target,
					'Cache-Control': MEDIA_CACHE
				}
			}),
			'api.media.key'
		);
	} catch (e) {
		safeApiFailure('api.media.key', e);
	}
};