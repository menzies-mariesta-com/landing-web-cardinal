import { describe, expect, it } from 'vitest';
import { trackingUrlForCarrier } from './carrier-tracking.ts';

describe('trackingUrlForCarrier', () => {
	it('builds UPS URL', () => {
		expect(trackingUrlForCarrier('UPS', '1Z999')).toContain('ups.com');
		expect(trackingUrlForCarrier('UPS', '1Z999')).toContain('1Z999');
	});

	it('falls back to 17track when carrier unknown', () => {
		const url = trackingUrlForCarrier('Local courier', 'ABC123');
		expect(url).toContain('17track.net');
		expect(url).toContain('ABC123');
	});

	it('returns null for empty tracking', () => {
		expect(trackingUrlForCarrier('UPS', '   ')).toBeNull();
	});
});