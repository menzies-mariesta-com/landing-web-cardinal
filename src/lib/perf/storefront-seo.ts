export type StorefrontSeo = {
	title: string;
	description: string;
	/** Canonical pathname (no origin). */
	path?: string;
	/** Absolute URL or site-relative image for Open Graph. */
	ogImage?: string;
	/** When false, omit from sitemap-oriented crawlers (checkout flows). */
	indexable?: boolean;
};

const DEFAULT_OG_IMAGE = '/cardinal-logo.jpeg';

export function absoluteOgImage(origin: string, image: string | undefined): string {
	const src = image?.trim() || DEFAULT_OG_IMAGE;
	if (src.startsWith('http://') || src.startsWith('https://')) return src;
	return `${origin.replace(/\/$/, '')}${src.startsWith('/') ? src : `/${src}`}`;
}

export function storefrontCanonicalUrl(origin: string, path: string): string {
	const base = origin.replace(/\/$/, '');
	const p = path.startsWith('/') ? path : `/${path}`;
	return `${base}${p}`;
}

export type JsonLd = Record<string, unknown>;

export function organizationJsonLd(origin: string): JsonLd {
	return {
		'@context': 'https://schema.org',
		'@type': 'Organization',
		name: 'Cardinal',
		url: origin,
		logo: absoluteOgImage(origin, DEFAULT_OG_IMAGE)
	};
}

export function webPageJsonLd(origin: string, title: string, path: string): JsonLd {
	return {
		'@context': 'https://schema.org',
		'@type': 'WebPage',
		name: title,
		url: storefrontCanonicalUrl(origin, path)
	};
}

export function itemListJsonLd(
	origin: string,
	items: { name: string; url: string }[]
): JsonLd | null {
	if (!items.length) return null;
	return {
		'@context': 'https://schema.org',
		'@type': 'ItemList',
		itemListElement: items.map((item, i) => ({
			'@type': 'ListItem',
			position: i + 1,
			name: item.name,
			url: item.url.startsWith('http') ? item.url : storefrontCanonicalUrl(origin, item.url)
		}))
	};
}