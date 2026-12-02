/** Canonical analytics event names (storefront). */

import { BUSINESS_JOURNEY_SLUGS, type BusinessJourneySlug } from '#lib/domain/business-journeys.ts';

const JOURNEY_FUNNEL_EVENTS = BUSINESS_JOURNEY_SLUGS.map((slug) => `journey_${slug}` as const);

export const ANALYTICS_EVENTS = [
	'page_view',
	'hero_impression',
	'home_section_impression',
	'home_section_cta_click',
	'product_view',
	'add_to_cart',
	'checkout_start',
	'order_placed',
	'search_query',
	...JOURNEY_FUNNEL_EVENTS
] as const;

export type AnalyticsEventName = (typeof ANALYTICS_EVENTS)[number];

export type AnalyticsPayload = Record<string, string | number | boolean | null | undefined>;

export function isAnalyticsEventName(name: string): name is AnalyticsEventName {
	return (ANALYTICS_EVENTS as readonly string[]).includes(name);
}