import { describe, expect, it } from 'vitest';
import { code39Svg } from './code39.ts';

describe('code39Svg', () => {
	it('emits SVG for a typical SKU', () => {
		const svg = code39Svg('SKU-RELIC-1');
		expect(svg).toContain('<svg');
		expect(svg).toContain('<rect');
	});

	it('rejects unsupported characters', () => {
		expect(() => code39Svg('bad@sku')).toThrow();
	});
});