/** Named business capabilities verified in staging (backlog businessCapabilities). */
export const BUSINESS_CAPABILITY_SLUGS = [
	'order_transition_gate',
	'payment_seam_stripe',
	'payment_seam_cod',
	'inventory_ledger',
	'return_refund_policy',
	'review_moderation',
	'coupon_single_use',
	'split_shipment',
	'guest_order_match',
	'tax_region_rules',
	'search_fts_refresh',
	'featured_merch',
	'flash_sale_window',
	'low_stock_alert',
	'audit_immutable'
] as const;

export type BusinessCapabilitySlug = (typeof BUSINESS_CAPABILITY_SLUGS)[number];

export type StagingCapabilityEvidence = {
	slug: BusinessCapabilitySlug;
	/** Repo paths that must exist for staging verification. */
	evidenceFiles: readonly string[];
	/** Substring that must appear in at least one evidence file body. */
	mustMention: string;
};

export const BUSINESS_CAPABILITIES: Record<BusinessCapabilitySlug, StagingCapabilityEvidence> = {
	order_transition_gate: {
		slug: 'order_transition_gate',
		evidenceFiles: ['src/lib/domain/order-machine.ts', 'src/lib/server/orders/index.ts'],
		mustMention: 'canTransitionOrder'
	},
	payment_seam_stripe: {
		slug: 'payment_seam_stripe',
		evidenceFiles: ['src/lib/server/payments/stripe-gateway.ts', 'docs/PAYMENTS-STRIPE-SEAM.md'],
		mustMention: 'webhook'
	},
	payment_seam_cod: {
		slug: 'payment_seam_cod',
		evidenceFiles: ['src/lib/domain/order-machine.ts', 'src/lib/server/checkout/index.ts'],
		mustMention: 'cod'
	},
	inventory_ledger: {
		slug: 'inventory_ledger',
		evidenceFiles: ['src/lib/server/db/schema/commerce.ts', 'src/lib/server/orders/index.ts'],
		mustMention: 'inventoryLedger'
	},
	return_refund_policy: {
		slug: 'return_refund_policy',
		evidenceFiles: ['src/lib/server/returns/approve.ts'],
		mustMention: 'inventoryLedger'
	},
	review_moderation: {
		slug: 'review_moderation',
		evidenceFiles: ['src/lib/server/reviews/index.ts'],
		mustMention: 'approved'
	},
	coupon_single_use: {
		slug: 'coupon_single_use',
		evidenceFiles: ['src/lib/server/checkout/coupon.ts'],
		mustMention: 'usageLimit'
	},
	split_shipment: {
		slug: 'split_shipment',
		evidenceFiles: ['src/lib/server/orders/index.ts'],
		mustMention: 'createPartialShipment'
	},
	guest_order_match: {
		slug: 'guest_order_match',
		evidenceFiles: ['src/lib/server/orders/guest-lookup.ts'],
		mustMention: 'guestEmail'
	},
	tax_region_rules: {
		slug: 'tax_region_rules',
		evidenceFiles: ['src/lib/domain/tax.ts'],
		mustMention: 'resolveTaxRule'
	},
	search_fts_refresh: {
		slug: 'search_fts_refresh',
		evidenceFiles: ['docs/SEARCH-FTS.md', 'scripts/refresh-product-search.ts'],
		mustMention: 'search'
	},
	featured_merch: {
		slug: 'featured_merch',
		evidenceFiles: ['src/lib/server/admin/featured-collections.ts'],
		mustMention: 'featured'
	},
	flash_sale_window: {
		slug: 'flash_sale_window',
		evidenceFiles: ['src/lib/server/shop/flash-sales.ts'],
		mustMention: 'FlashSale'
	},
	low_stock_alert: {
		slug: 'low_stock_alert',
		evidenceFiles: ['src/lib/server/admin/low-stock-alerts.ts', 'src/routes/api/cron/low-stock/+server.ts'],
		mustMention: 'low_stock'
	},
	audit_immutable: {
		slug: 'audit_immutable',
		evidenceFiles: ['src/lib/server/admin/audit.ts', 'src/lib/server/db/schema/staff.ts'],
		mustMention: 'adminAuditLog'
	}
};