import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { searchAutocomplete } from '#lib/server/catalog/index.ts';
import {
	assertRouteSecurityPrelude,
	safeApiFailure,
	withApiSecurityHeaders
} from '#lib/server/http/route-security-boundary.ts';

export const GET: RequestHandler = async (event) => {
	try {
		assertRouteSecurityPrelude(event, 'api.search.autocomplete');
		const q = (event.url.searchParams.get('q') ?? '').slice(0, 120);
		return withApiSecurityHeaders(json(await searchAutocomplete(q)), 'api.search.autocomplete');
	} catch (e) {
		safeApiFailure('api.search.autocomplete', e);
	}
};