/** Storefront i18n checklist slugs from scripts/checklists/manifest.json (I18). */
export const I18N_CHECKS = [
	'paraglide',
	'my-locale',
	'rtl-ready',
	'number-format',
	'hreflang'
] as const;

export type I18nCheck = (typeof I18N_CHECKS)[number];