/**
 * Storefront UX backlog slugs (manifest UXS + UXS-home).
 * Acceptance: data-uxs-check="mobile-layout" … data-uxs-check="offline-hint"
 * data-uxs-check="hero-hierarchy" … data-uxs-check="flash-urgency"
 */
export const UXS_ROUTE_CHECKS = [
	'mobile-layout',
	'empty-state',
	'loading-skeleton',
	'error-recovery',
	'focus-order',
	'breadcrumb',
	'cta-hierarchy',
	'image-fallback',
	'currency-display',
	'trust-signals',
	'sticky-cart',
	'reduce-cls',
	'form-labels',
	'inline-validation',
	'offline-hint'
] as const;

export type UxsRouteCheck = (typeof UXS_ROUTE_CHECKS)[number];

export const UXS_HOME_ONLY_CHECKS = [
	'hero-hierarchy',
	'lineage-discovery',
	'trust-above-fold',
	'syndicated-reviews',
	'flash-urgency'
] as const;

export type UxsHomeOnlyCheck = (typeof UXS_HOME_ONLY_CHECKS)[number];