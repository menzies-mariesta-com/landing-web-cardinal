/**
 * Phase 7 — Stripe adapter seam (not active while COD/manual is default).
 * Implement confirmPayment via payment_intent + webhook; call orders.confirmPayment on success.
 */
import type { PaymentStatus } from '#lib/domain/enums.ts';
import { createStripeGateway, stripeGatewayAvailable } from './stripe-gateway.ts';

export type PaymentProvider = 'manual' | 'stripe';

export interface PaymentGateway {
	provider: PaymentProvider;
	createCheckoutSession(orderId: number, amountCents: number): Promise<{ url?: string; externalId?: string }>;
	confirmExternalPayment(externalId: string): Promise<PaymentStatus>;
}

export const manualGateway: PaymentGateway = {
	provider: 'manual',
	async createCheckoutSession() {
		return {};
	},
	async confirmExternalPayment() {
		return 'paid_manual';
	}
};

export function resolvePaymentGateway(provider: PaymentProvider = 'manual'): PaymentGateway {
	if (provider === 'stripe' && stripeGatewayAvailable()) return createStripeGateway();
	return manualGateway;
}