import type { CookieConsentChoice } from '#lib/domain/shop-cookies.ts';
import { trackEvent } from './client.ts';
import type { AnalyticsPayload } from './events.ts';

export function trackStorefrontEvent(
	consent: CookieConsentChoice | undefined,
	name: string,
	payload: AnalyticsPayload = {}
): void {
	if (consent !== 'all') return;
	trackEvent(name, payload);
}