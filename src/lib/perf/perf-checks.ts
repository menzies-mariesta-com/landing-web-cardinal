/** Storefront perf checklist slugs from scripts/checklists/manifest.json (PRF). */
export const PERF_CHECKS = [
	'lcp',
	'img-enhanced',
	'lazy-below',
	'prefetch',
	'a11y-axe',
	'seo-meta',
	'og-tags',
	'structured-data',
	'reduce-js',
	'cache-headers'
] as const;

export type PerfCheck = (typeof PERF_CHECKS)[number];

/** LCP budget reference for 3G-class connections (ms); verified in e2e via hero markers. */
export const STOREFRONT_LCP_BUDGET_MS = 4_000;