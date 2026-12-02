/** Human-readable device label from User-Agent (best effort). */
export function parseUserAgentLabel(userAgent: string | null | undefined): string {
	if (!userAgent) return 'Unknown device';
	const ua = userAgent.toLowerCase();
	if (ua.includes('iphone')) return 'iPhone';
	if (ua.includes('ipad')) return 'iPad';
	if (ua.includes('android')) return 'Android';
	if (ua.includes('mac os')) return 'Mac';
	if (ua.includes('windows')) return 'Windows';
	if (ua.includes('linux')) return 'Linux';
	if (ua.includes('firefox')) return 'Firefox browser';
	if (ua.includes('chrome')) return 'Chrome browser';
	if (ua.includes('safari')) return 'Safari browser';
	return userAgent.slice(0, 48);
}