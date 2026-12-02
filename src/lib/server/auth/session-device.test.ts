import { describe, expect, it } from 'vitest';
import { parseUserAgentLabel } from './session-device.ts';

describe('parseUserAgentLabel', () => {
	it('detects iPhone', () => {
		expect(parseUserAgentLabel('Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X)')).toBe('iPhone');
	});
});