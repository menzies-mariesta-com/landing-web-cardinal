/** Public storefront routes that must wire Paraglide route copy modules. */
export const STOREFRONT_I18N_ROUTE_PATHS = [
	'/',
	'/search',
	'/cart',
	'/checkout',
	'/checkout/success',
	'/p/[slug]',
	'/c/[...slug]',
	'/about',
	'/contact',
	'/returns'
] as const;

export type StorefrontI18nRoutePath = (typeof STOREFRONT_I18N_ROUTE_PATHS)[number];