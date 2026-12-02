/** Build a carrier tracking URL when the pattern is known; otherwise null. */

const CARRIER_PATTERNS: { match: RegExp; url: (tracking: string) => string }[] = [
	{
		match: /^(ups|united parcel)/i,
		url: (t) => `https://www.ups.com/track?tracknum=${encodeURIComponent(t)}`
	},
	{
		match: /^(fedex|federal express)/i,
		url: (t) => `https://www.fedex.com/fedextrack/?trknbr=${encodeURIComponent(t)}`
	},
	{
		match: /^(usps|united states postal)/i,
		url: (t) => `https://tools.usps.com/go/TrackConfirmAction?tLabels=${encodeURIComponent(t)}`
	},
	{
		match: /^(dhl)/i,
		url: (t) => `https://www.dhl.com/global-en/home/tracking.html?tracking-id=${encodeURIComponent(t)}`
	},
	{
		match: /^(myanmar post|mm post)/i,
		url: (t) => `https://www.17track.net/en#nums=${encodeURIComponent(t)}`
	}
];

export function trackingUrlForCarrier(carrier: string | null | undefined, trackingNumber: string): string | null {
	const t = trackingNumber.trim();
	if (!t) return null;
	const c = (carrier ?? '').trim();
	for (const { match, url } of CARRIER_PATTERNS) {
		if (match.test(c)) return url(t);
	}
	// Generic multi-carrier lookup when carrier is unknown or custom.
	return `https://www.17track.net/en#nums=${encodeURIComponent(t)}`;
}