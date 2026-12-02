import { dev } from '$app/env';

/** Build Content-Security-Policy for HTML responses. */
export function buildContentSecurityPolicy(): string {
	const scriptSrc = dev
		? "script-src 'self' 'unsafe-inline'"
		: "script-src 'self' 'unsafe-inline'";
	const connect = dev ? "connect-src 'self' https: ws: wss:" : "connect-src 'self' https:";
	return [
		"default-src 'self'",
		"base-uri 'self'",
		"frame-ancestors 'none'",
		"object-src 'none'",
		"img-src 'self' data: blob: https:",
		"style-src 'self' 'unsafe-inline'",
		scriptSrc,
		connect,
		"font-src 'self' data:",
		"form-action 'self'",
		...(dev ? [] : ['upgrade-insecure-requests'])
	].join('; ');
}