/** Route-level acceptance slugs from scripts/checklists/a11y-wcag.json */
export const A11Y_ROUTE_CHECKS = [
	'keyboard-trap',
	'escape-dismiss',
	'roving-tabindex',
	'img-alt',
	'form-describedby',
	'live-toasts',
	'heading-order',
	'link-purpose',
	'contrast-aa',
	'focus-visible',
	'touch-target',
	'table-semantics',
	'sort-announce',
	'pagination-current',
	'modal-focus',
	'menu-button',
	'reduced-motion',
	'color-not-only'
] as const;

export type A11yRouteCheck = (typeof A11Y_ROUTE_CHECKS)[number];

/** Home section acceptance slugs (shared components on /). */
export const A11Y_HOME_SECTION_CHECKS = [
	'section-heading',
	'hero-logo-alt',
	'lineage-names',
	'marquee-pause',
	'flash-grid',
	'review-quote',
	'ab-hero',
	'cta-distinguish',
	'keyboard-hero',
	'landmark-section',
	'star-rating',
	'editorial-video'
] as const;

export type A11yHomeSectionCheck = (typeof A11Y_HOME_SECTION_CHECKS)[number];