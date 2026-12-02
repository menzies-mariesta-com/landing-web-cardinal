export type NavSkeletonVariant = 'product-grid' | 'split' | 'article' | 'checkout' | 'cart' | 'success';

export function navSkeletonForPath(pathname: string): NavSkeletonVariant | null {
	if (pathname === '/search' || pathname.startsWith('/c/')) return 'product-grid';
	if (pathname.startsWith('/p/')) return 'split';
	if (pathname === '/cart') return 'cart';
	if (pathname === '/checkout') return 'checkout';
	if (pathname === '/checkout/success') return 'success';
	if (pathname === '/about' || pathname === '/contact' || pathname === '/returns') return 'article';
	return null;
}