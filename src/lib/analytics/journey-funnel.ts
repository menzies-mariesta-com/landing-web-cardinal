import type { BusinessJourneySlug } from '#lib/domain/business-journeys.ts';
import { BUSINESS_JOURNEYS } from '#lib/domain/business-journeys.ts';
import { trackStorefrontEvent } from '#lib/analytics/storefront.ts';
import type { CookieConsentChoice } from '#lib/domain/shop-cookies.ts';

export function journeyFunnelEventName(slug: BusinessJourneySlug): string {
	return BUSINESS_JOURNEYS[slug].funnelEvent;
}

export function trackJourneyFunnel(
	consent: CookieConsentChoice | undefined,
	slug: BusinessJourneySlug,
	payload: Record<string, string | number | boolean | null | undefined> = {}
): void {
	trackStorefrontEvent(consent, journeyFunnelEventName(slug), { journey: slug, ...payload });
}