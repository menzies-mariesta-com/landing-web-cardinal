import type { BusinessJourneySlug } from '#lib/domain/business-journeys.ts';

export const CHK_JOURNEY_CHECKS = [
	'stock-hold',
	'coupon-edge',
	'shipping-quote',
	'address-mm',
	'guest-email',
	'bank-instructions',
	'cod-fee',
	'order-summary',
	'abandoned-cart',
	'multi-currency',
	'tax-line',
	'psp-integration'
] as const;

export type ChkJourneyCheck = (typeof CHK_JOURNEY_CHECKS)[number];

/** Checkout pillar checks backed by code paths (regional items honest na until flag on). */
export const CHK_JOURNEY_IMPLEMENTED: Record<BusinessJourneySlug, ChkJourneyCheck[]> = {
	guest_browse_to_checkout: [
		'stock-hold',
		'coupon-edge',
		'shipping-quote',
		'address-mm',
		'guest-email',
		'bank-instructions',
		'cod-fee',
		'order-summary'
	],
	registered_checkout: [
		'stock-hold',
		'coupon-edge',
		'shipping-quote',
		'address-mm',
		'bank-instructions',
		'cod-fee',
		'order-summary'
	],
	admin_confirm_payment: ['bank-instructions', 'cod-fee'],
	admin_fulfill_ship: ['stock-hold', 'shipping-quote'],
	customer_return_request: ['guest-email'],
	admin_return_approve: ['stock-hold'],
	review_submit_moderate: ['guest-email'],
	csv_product_import: ['stock-hold'],
	team_invite_onboard: ['guest-email'],
	wishlist_to_cart: ['stock-hold', 'coupon-edge', 'order-summary'],
	guest_track_order: ['guest-email'],
	compare_to_checkout: ['stock-hold', 'order-summary', 'coupon-edge'],
	notification_read: ['guest-email'],
	wishlist_share: ['guest-email'],
	promo_expiry: ['coupon-edge'],
	split_shipment_partial: ['stock-hold', 'shipping-quote']
};