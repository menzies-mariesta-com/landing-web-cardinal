# Journey: customer return request

## Support triage

1. Confirm the customer route matches `customer_return_request` (see route hints in `src/lib/domain/business-journeys.ts`).
2. Check admin audit log for staff actions in the last 24h.
3. Reproduce in staging with seeded catalog (`pnpm run db:seed`).

## Escalation

- Payment or inventory mismatch → engineering on-call.
- Email not received → verify `TRANSACTIONAL_EMAIL_API_KEY` in staging.

## Funnel metric

- Event name: `journey_customer_return_request` (ingested via /api/events when cookie consent allows).
