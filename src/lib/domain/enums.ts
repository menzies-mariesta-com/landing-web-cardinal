export const LINEAGE_TAGS = ['relic', 'archive', 'genesis'] as const;
export type LineageTag = (typeof LINEAGE_TAGS)[number];

export const PRODUCT_STATUSES = ['draft', 'active', 'archived'] as const;
export type ProductStatus = (typeof PRODUCT_STATUSES)[number];

export const ORDER_STATUSES = [
	'placed',
	'pending_confirmation',
	'confirmed',
	'processing',
	'shipped',
	'delivered',
	'completed',
	'cancelled',
	'returned'
] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

export const PAYMENT_STATUSES = ['unpaid', 'cod', 'paid_manual', 'refunded'] as const;
export type PaymentStatus = (typeof PAYMENT_STATUSES)[number];

export const REVIEW_STATUSES = ['pending', 'approved', 'rejected'] as const;
export type ReviewStatus = (typeof REVIEW_STATUSES)[number];

export const COUPON_TYPES = ['percent', 'fixed', 'free_shipping'] as const;
export type CouponType = (typeof COUPON_TYPES)[number];

export const CARDINAL_ROLES = ['customer', 'staff', 'admin'] as const;
export type CardinalRole = (typeof CARDINAL_ROLES)[number];

export const RETURN_STATUSES = ['requested', 'approved', 'rejected', 'received', 'refunded'] as const;
export type ReturnStatus = (typeof RETURN_STATUSES)[number];