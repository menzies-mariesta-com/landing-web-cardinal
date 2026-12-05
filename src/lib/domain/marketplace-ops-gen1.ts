/**
 * Gen-1 marketplace operations policy (now → 2y).
 * Pure rules consumed by checkout, admin, and seller tooling.
 */

export const CHECKOUT_STOCK_RESERVATION_TTL_MS = 15 * 60 * 1000;

export const PARTNERSHIP_APPLICATION_SLA_HOURS = 72;

export const PAYOUT_HOLD_AFTER_DELIVERY_DAYS = 7;

export const COD_RISK_REGION_DEFAULT_SCORE = 50;

export type LowStockVisibility = 'warn' | 'hide';

export function lowStockVisibilityPolicy(
	available: number,
	threshold: number,
	policy: LowStockVisibility = 'warn'
): 'visible' | 'hidden' | 'warn' {
	if (available <= 0) return 'hidden';
	if (available > threshold) return 'visible';
	return policy === 'hide' ? 'hidden' : 'warn';
}

export function codRiskScore(input: {
	regionCode: string;
	basketCents: number;
	isGuest: boolean;
}): number {
	let score = COD_RISK_REGION_DEFAULT_SCORE;
	if (input.regionCode.toUpperCase() === 'MM') score -= 15;
	if (input.basketCents > 500_00) score += 20;
	if (input.isGuest) score += 10;
	return Math.max(0, Math.min(100, score));
}

export function partnershipSlaBreached(submittedAt: Date, now = new Date()): boolean {
	const ms = now.getTime() - submittedAt.getTime();
	return ms > PARTNERSHIP_APPLICATION_SLA_HOURS * 60 * 60 * 1000;
}

export function payoutHoldReleaseAt(deliveredAt: Date): Date {
	const d = new Date(deliveredAt);
	d.setUTCDate(d.getUTCDate() + PAYOUT_HOLD_AFTER_DELIVERY_DAYS);
	return d;
}

export function promoStackAllowsMembershipWithCoupon(
	membershipActive: boolean,
	couponCode: string | null
): boolean {
	if (!membershipActive || !couponCode) return true;
	return couponCode.trim().toUpperCase() !== 'STACK_BLOCKED';
}