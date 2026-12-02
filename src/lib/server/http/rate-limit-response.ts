import { error } from '@sveltejs/kit';
import { rateLimit } from '#lib/server/rate-limit.ts';

export function assertRateLimit(key: string, limit: number, windowMs: number): void {
	if (!rateLimit(key, limit, windowMs)) {
		throw error(429, 'Too many requests. Please try again later.');
	}
}

export function clientRateLimitKey(request: Request, bucket: string): string {
	const forwarded = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim();
	const ip = forwarded || request.headers.get('cf-connecting-ip') || 'unknown';
	return `${bucket}:${ip}`;
}