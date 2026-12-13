import { error } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { getStoredUpload, resolveMediaServeUrl } from '#lib/server/storage/products.ts';
import {
	assertRouteSecurityPrelude,
	safeApiFailure,
	withApiSecurityHeaders
} from '#lib/server/http/route-security-boundary.ts';

const MEDIA_CACHE = 'public, max-age=86400, stale-while-revalidate=604800';

function isMissingObject(e: unknown): boolean {
	return (
		typeof e === 'object' &&
		e !== null &&
		'name' in e &&
		(e.name === 'NoSuchKey' || e.name === 'NotFound')
	);
}

export const GET: RequestHandler = async (event) => {
	try {
		assertRouteSecurityPrelude(event, 'api.media.key');
		const raw = event.params.key ?? '';
		if (!/^[\w./%-]+$/i.test(raw) || raw.includes('..')) {
			return withApiSecurityHeaders(new Response('Invalid key', { status: 400 }), 'api.media.key');
		}
		const key = decodeURIComponent(raw);
		if (key.startsWith('seed/')) {
			return withApiSecurityHeaders(
				new Response(null, {
					status: 302,
					headers: { Location: '/placeholder-product.webp', 'Cache-Control': MEDIA_CACHE }
				}),
				'api.media.key'
			);
		}

		const cdnUrl = resolveMediaServeUrl(key);
		if (cdnUrl) {
			return withApiSecurityHeaders(
				new Response(null, {
					status: 302,
					headers: { Location: cdnUrl, 'Cache-Control': MEDIA_CACHE }
				}),
				'api.media.key'
			);
		}

		const { body, contentType, contentLength } = await getStoredUpload(key);
		const headers = new Headers({ 'Cache-Control': MEDIA_CACHE });
		if (contentType) headers.set('Content-Type', contentType);
		if (contentLength != null) headers.set('Content-Length', String(contentLength));
		return withApiSecurityHeaders(new Response(body, { headers }), 'api.media.key');
	} catch (e) {
		if (isMissingObject(e)) throw error(404, 'Not found');
		safeApiFailure('api.media.key', e);
	}
};