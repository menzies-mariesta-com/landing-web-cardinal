import { isAnalyticsEventName, type AnalyticsPayload } from './events.ts';

/** Fire-and-forget analytics (respects consent via server). */
export function trackEvent(name: string, payload: AnalyticsPayload = {}): void {
	if (typeof window === 'undefined' || !isAnalyticsEventName(name)) return;
	void fetch('/api/events', {
		method: 'POST',
		headers: { 'Content-Type': 'application/json' },
		credentials: 'same-origin',
		body: JSON.stringify({ name, payload, path: globalThis.location?.pathname })
	}).catch(() => {});
}