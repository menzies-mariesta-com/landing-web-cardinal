/** Buyer-facing marketplace trust markers (Roadmap 2 /s/[slug] decathlon). */

export const MARKETPLACE_TRUST_CHECK_SLUGS = [
	'verification-badge',
	'fulfillment-sla',
	'split-cart-clarity',
	'dispute-timeline',
	'fee-breakdown',
	'seller-pause',
	'take-rate-history',
	'review-syndication-rules'
] as const;

export type MarketplaceTrustCheckSlug = (typeof MARKETPLACE_TRUST_CHECK_SLUGS)[number];

/** Default ship window shown before purchase (hours). */
export const SELLER_FULFILLMENT_SLA_HOURS = 72;

export type SellerVerificationProvenance = {
	organizationId: number;
	slug: string;
	verifiedAt: string;
	status: 'active' | 'suspended' | 'pending_setup';
	partnershipApproved: boolean;
	commissionBps: number;
};

export type StorefrontTrustSnapshot = {
	provenance: SellerVerificationProvenance;
	slaHours: number;
	ordersPaused: boolean;
	takeRateBps: number;
	takeRateHistory: { effectiveFrom: string; bps: number }[];
	reviewSyndicationRules: string[];
};

export function buildStorefrontTrustSnapshot(input: {
	organization: {
		id: number;
		slug: string;
		status: 'active' | 'suspended' | 'pending_setup';
		commissionBps: number;
		createdAt: Date;
	};
	partnershipApproved: boolean;
}): StorefrontTrustSnapshot {
	const verifiedAt = input.organization.createdAt.toISOString();
	return {
		provenance: {
			organizationId: input.organization.id,
			slug: input.organization.slug,
			verifiedAt,
			status: input.organization.status,
			partnershipApproved: input.partnershipApproved,
			commissionBps: input.organization.commissionBps
		},
		slaHours: SELLER_FULFILLMENT_SLA_HOURS,
		ordersPaused: input.organization.status === 'suspended',
		takeRateBps: input.organization.commissionBps,
		takeRateHistory: [
			{ effectiveFrom: verifiedAt.slice(0, 10), bps: input.organization.commissionBps }
		],
		reviewSyndicationRules: [
			'Reviews must reference a verified purchase on this shop.',
			'Duplicate reviews across linked accounts are merged and may be removed.',
			'Incentivized reviews are labeled when detected.'
		]
	};
}

export function isSellerVerificationBadgeVisible(
	provenance: SellerVerificationProvenance
): boolean {
	return provenance.status === 'active' && provenance.partnershipApproved;
}