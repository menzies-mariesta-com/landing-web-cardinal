/** Global WCAG surfaces from scripts/checklists/a11y-wcag.json */
export const A11Y_GLOBAL_SURFACES = [
	'skip-link',
	'page-title',
	'html-lang',
	'landmark-header',
	'landmark-main',
	'landmark-nav',
	'landmark-footer',
	'focus-not-obscured',
	'focus-appearance',
	'target-size-24px',
	'reduced-motion',
	'forced-colors',
	'text-spacing',
	'reflow-320px',
	'bypass-blocks',
	'consistent-help',
	'error-identification',
	'error-suggestions',
	'status-aria-live',
	'session-timeout-warning',
	'auth-cognitive',
	'label-in-name',
	'headings-hierarchy'
] as const;

export type A11yGlobalSurface = (typeof A11Y_GLOBAL_SURFACES)[number];