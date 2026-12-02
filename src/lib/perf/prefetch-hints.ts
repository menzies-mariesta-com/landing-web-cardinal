/** Likely next navigation targets per storefront route (PRF prefetch). */
export function likelyPrefetchHrefs(pathname: string): string[] {
	if (pathname === '/') return ['/search', '/cart'];
	if (pathname === '/search') return ['/cart'];
	if (pathname.startsWith('/p/')) return ['/cart', '/checkout'];
	if (pathname.startsWith('/c/')) return ['/search', '/cart'];
	if (pathname === '/cart') return ['/checkout'];
	if (pathname === '/checkout') return ['/checkout/success'];
	if (pathname === '/about' || pathname === '/contact' || pathname === '/returns') {
		return ['/search', '/contact'];
	}
	return ['/search'];
}