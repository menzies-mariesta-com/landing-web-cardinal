import { building, dev } from '$app/env';
import { error, redirect } from '@sveltejs/kit';
import { auth } from '#lib/server/auth.ts';
import { resolveUserRole } from '#lib/server/auth/user-role.ts';
import { roleFromUser } from '#lib/server/guards.ts';
import { svelteKitHandler } from 'better-auth/svelte-kit';
import { type Handle, sequence } from '@sveltejs/kit/hooks';
import { getTextDirection } from '#lib/paraglide/runtime.js';
import { paraglideMiddleware } from '#lib/paraglide/server.js';
import { GUEST_CART_COOKIE } from '#lib/server/cart/constants.ts';
import { getOrCreateCart } from '#lib/server/cart/index.ts';
import { applySecurityHeaders } from '#lib/server/http/security-headers.ts';
import { storefrontHtmlCacheControl } from '#lib/perf/storefront-cache-policy.ts';

const handleParaglide: Handle = ({ event, resolve }) =>
	paraglideMiddleware(event.request, ({ request, locale }) => {
		return resolve(
			{ ...event, request },
			{
				transformPageChunk: ({ html }) =>
					html
						.replace('%paraglide.lang%', locale)
						.replace('%paraglide.dir%', getTextDirection(locale))
						.replace('<html ', '<html data-i18n-feature="rtl-ready" ')
			}
		);
	});

const handleBetterAuth: Handle = async ({ event, resolve }) => {
	if (!dev && !building && event.url.pathname.startsWith('/demo')) {
		throw error(404, 'Not found');
	}
	if (event.url.pathname === '/account/partnership') {
		throw redirect(302, '/pricing#seller');
	}

	const session = await auth.api.getSession({ headers: event.request.headers });

	if (session) {
		event.locals.session = session.session;
		const role = await resolveUserRole({
			id: session.user.id,
			email: session.user.email
		});
		event.locals.user = {
			...session.user,
			role
		};
	}

	event.locals.role = roleFromUser(event.locals.user);
	event.locals.guestCartToken = event.cookies.get(GUEST_CART_COOKIE) ?? undefined;
	const cart = await getOrCreateCart(event.locals.user?.id, event.locals.guestCartToken);
	event.locals.cartId = cart.id;

	const response = await svelteKitHandler({ event, resolve, auth, building });
	let out = applySecurityHeaders(response);
	if (event.request.method === 'GET') {
		const cc = storefrontHtmlCacheControl(event.url.pathname);
		const contentType = out.headers.get('content-type') ?? '';
		if (cc && contentType.includes('text/html')) {
			const headers = new Headers(out.headers);
			headers.set('Cache-Control', cc);
			out = new Response(out.body, {
				status: out.status,
				statusText: out.statusText,
				headers
			});
		}
	}
	return out;
};

export const handle: Handle = sequence(handleParaglide, handleBetterAuth);