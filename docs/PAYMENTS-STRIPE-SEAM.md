# Stripe payment seam

Card checkout uses `createStripeGateway()` in `src/lib/server/payments/stripe-gateway.ts`.

Paid sessions are confirmed when Stripe calls `POST /api/stripe/webhook`. The handler verifies `STRIPE_WEBHOOK_SECRET`, then `handleStripeCheckoutCompleted` records the webhook actor `stripe-webhook`.
