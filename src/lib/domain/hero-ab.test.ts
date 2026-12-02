import { describe, expect, it } from 'vitest';
import { pickHeroVariant, HERO_COPY } from './hero-ab.ts';

describe('hero A/B', () => {
	it('reuses sticky assignment', () => {
		expect(pickHeroVariant('b')).toBe('b');
	});

	it('defines copy for both variants', () => {
		expect(HERO_COPY.a.title).toBeTruthy();
		expect(HERO_COPY.b.title).toBeTruthy();
	});
});