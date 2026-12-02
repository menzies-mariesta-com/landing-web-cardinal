const PRIVATE_PREFIXES = ['/cart', '/checkout', '/account', '/admin', '/login', '/api'];

/** Cache-Control for HTML document responses on storefront marketing routes. */
export function storefrontHtmlCacheControl(pathname: string): string | null {
	if (PRIVATE_PREFIXES.some((p) => pathname === p || pathname.startsWith(`${p}/`))) {
		return 'private, no-store';
	}
	if (pathname.startsWith('/demo')) return 'private, no-store';
	return 'public, max-age=60, stale-while-revalidate=300';
}