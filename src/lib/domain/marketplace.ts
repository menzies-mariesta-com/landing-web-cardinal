/** Marketplace / partnership domain types (parse at boundaries). */

export const ORGANIZATION_STATUSES = [
	'pending_setup',
	'active',
	'suspended'
] as const;
export type OrganizationStatus = (typeof ORGANIZATION_STATUSES)[number];

export const ORGANIZATION_MEMBER_ROLES = ['owner', 'staff'] as const;
export type OrganizationMemberRole = (typeof ORGANIZATION_MEMBER_ROLES)[number];

export const PARTNERSHIP_APPLICATION_STATUSES = [
	'draft',
	'submitted',
	'in_review',
	'approved',
	'rejected'
] as const;
export type PartnershipApplicationStatus = (typeof PARTNERSHIP_APPLICATION_STATUSES)[number];

export const PARTNERSHIP_PAGE_BLOCK_KINDS = [
	'hero',
	'features',
	'faq',
	'cta',
	'comparison',
	'richtext'
] as const;
export type PartnershipPageBlockKind = (typeof PARTNERSHIP_PAGE_BLOCK_KINDS)[number];

export const SELLER_FULFILLMENT_STATUSES = [
	'placed',
	'processing',
	'shipped',
	'delivered',
	'cancelled'
] as const;
export type SellerFulfillmentStatus = (typeof SELLER_FULFILLMENT_STATUSES)[number];

export const DISPUTE_STATUSES = ['open', 'seller_replied', 'resolved', 'closed'] as const;
export type DisputeStatus = (typeof DISPUTE_STATUSES)[number];

export const PLATFORM_ORG_SLUG = 'cardinal';

export function parseOrganizationStatus(raw: string | null | undefined): OrganizationStatus {
	if (raw === 'active' || raw === 'suspended' || raw === 'pending_setup') return raw;
	return 'pending_setup';
}

export function parsePartnershipApplicationStatus(
	raw: string | null | undefined
): PartnershipApplicationStatus {
	if (
		raw === 'draft' ||
		raw === 'submitted' ||
		raw === 'in_review' ||
		raw === 'approved' ||
		raw === 'rejected'
	) {
		return raw;
	}
	return 'draft';
}

export function canTransitionApplication(
	from: PartnershipApplicationStatus,
	to: PartnershipApplicationStatus
): boolean {
	if (from === to) return true;
	const edges: Record<PartnershipApplicationStatus, PartnershipApplicationStatus[]> = {
		draft: ['submitted', 'draft'],
		submitted: ['in_review', 'rejected', 'submitted'],
		in_review: ['approved', 'rejected', 'in_review'],
		approved: ['approved'],
		rejected: ['rejected']
	};
	return edges[from].includes(to);
}

export function slugifyOrganizationName(name: string): string {
	return name
		.toLowerCase()
		.trim()
		.replace(/[^a-z0-9]+/g, '-')
		.replace(/^-+|-+$/g, '')
		.slice(0, 48);
}