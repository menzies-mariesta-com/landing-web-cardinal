/** Canonical business journeys (backlog-surfaces journeys). */
export const BUSINESS_JOURNEY_SLUGS = [
	'guest_browse_to_checkout',
	'registered_checkout',
	'admin_confirm_payment',
	'admin_fulfill_ship',
	'customer_return_request',
	'admin_return_approve',
	'review_submit_moderate',
	'csv_product_import',
	'team_invite_onboard',
	'wishlist_to_cart',
	'guest_track_order',
	'compare_to_checkout',
	'notification_read',
	'wishlist_share',
	'promo_expiry',
	'split_shipment_partial'
] as const;

export type BusinessJourneySlug = (typeof BUSINESS_JOURNEY_SLUGS)[number];

export type BusinessJourneyDef = {
	slug: BusinessJourneySlug;
	/** Funnel metric sent to /api/events when consent allows. */
	funnelEvent: `journey_${BusinessJourneySlug}`;
	runbookPath: string;
	integrationSpecId: string;
	routeHints: string[];
};

function journey(slug: BusinessJourneySlug, routeHints: string[]): BusinessJourneyDef {
	return {
		slug,
		funnelEvent: `journey_${slug}`,
		runbookPath: `docs/runbooks/journeys/${slug}.md`,
		integrationSpecId: slug,
		routeHints
	};
}

export const BUSINESS_JOURNEYS: Record<BusinessJourneySlug, BusinessJourneyDef> = {
	guest_browse_to_checkout: journey('guest_browse_to_checkout', ['/', '/p/[slug]', '/cart', '/checkout']),
	registered_checkout: journey('registered_checkout', ['/login', '/cart', '/checkout']),
	admin_confirm_payment: journey('admin_confirm_payment', ['/admin/orders', '/admin/orders/[id]']),
	admin_fulfill_ship: journey('admin_fulfill_ship', ['/admin/orders/[id]']),
	customer_return_request: journey('customer_return_request', ['/account/orders/[id]/return']),
	admin_return_approve: journey('admin_return_approve', ['/admin/returns']),
	review_submit_moderate: journey('review_submit_moderate', ['/p/[slug]', '/admin/reviews']),
	csv_product_import: journey('csv_product_import', ['/admin/import', '/api/import/catalog']),
	team_invite_onboard: journey('team_invite_onboard', ['/admin/team', '/invite/[token]']),
	wishlist_to_cart: journey('wishlist_to_cart', ['/account/wishlist', '/cart']),
	guest_track_order: journey('guest_track_order', ['/orders/track']),
	compare_to_checkout: journey('compare_to_checkout', ['/compare', '/cart', '/checkout']),
	notification_read: journey('notification_read', ['/account/notifications']),
	wishlist_share: journey('wishlist_share', ['/account/wishlist']),
	promo_expiry: journey('promo_expiry', ['/admin/promos', '/checkout']),
	split_shipment_partial: journey('split_shipment_partial', ['/admin/orders/[id]'])
};