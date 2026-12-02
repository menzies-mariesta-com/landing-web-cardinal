import * as m from '#lib/paraglide/messages.js';
import type { HeroVariant, HeroVariantCopy } from '#lib/domain/hero-ab.ts';

export function heroMessageCopy(variant: HeroVariant): HeroVariantCopy {
	if (variant === 'b') {
		return {
			kicker: m.hero_b_kicker(),
			title: m.hero_b_title(),
			body: m.hero_b_body(),
			primaryCtaSlug: 'fashion'
		};
	}
	return {
		kicker: m.hero_a_kicker(),
		title: m.hero_a_title(),
		body: m.hero_a_body(),
		primaryCtaSlug: 'tech'
	};
}