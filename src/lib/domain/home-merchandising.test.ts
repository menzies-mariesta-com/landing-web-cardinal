import { describe, expect, it } from 'vitest';
import { DEFAULT_HOME_MERCH, parseHomeMerchJson } from './home-merchandising.ts';

describe('parseHomeMerchJson', () => {
	it('returns defaults for empty input', () => {
		expect(parseHomeMerchJson('')).toEqual(DEFAULT_HOME_MERCH);
	});

	it('merges section toggles and hero copy', () => {
		const cfg = parseHomeMerchJson(
			JSON.stringify({
				abHeroEnabled: false,
				forcedHeroVariant: 'b',
				heroCopy: { a: { title: 'Custom A' } },
				sections: { 'flash-sales': { enabled: false, title: 'Deals' } }
			})
		);
		expect(cfg.abHeroEnabled).toBe(false);
		expect(cfg.forcedHeroVariant).toBe('b');
		expect(cfg.heroCopy.a?.title).toBe('Custom A');
		expect(cfg.sections['flash-sales'].enabled).toBe(false);
		expect(cfg.sections['flash-sales'].title).toBe('Deals');
	});

	it('falls back on invalid JSON', () => {
		expect(parseHomeMerchJson('{ bad')).toEqual(DEFAULT_HOME_MERCH);
	});
});