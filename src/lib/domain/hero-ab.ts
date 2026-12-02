/** Home hero A/B variants (cookie-sticky assignment). */

export const HERO_AB_COOKIE = 'cardinal_hero_ab';

export type HeroVariant = 'a' | 'b';

export const HERO_VARIANTS: HeroVariant[] = ['a', 'b'];

export type HeroVariantCopy = {
	kicker: string;
	title: string;
	body: string;
	primaryCtaSlug: string;
};

export const HERO_COPY: Record<HeroVariant, HeroVariantCopy> = {
	a: {
		kicker: 'MARIESTA presents',
		title: 'Shop Cardinal',
		body: 'Tech, Fashion, Cosmetic, Stationary, and a full catalog of categories. Lineage tags show how each item is sourced.',
		primaryCtaSlug: 'tech'
	},
	b: {
		kicker: 'New season edit',
		title: 'Discover what’s trending',
		body: 'Start with Fashion or Tech, or browse flash sales and featured picks curated by the team.',
		primaryCtaSlug: 'fashion'
	}
};

export function pickHeroVariant(existing: string | undefined): HeroVariant {
	if (existing === 'a' || existing === 'b') return existing;
	return Math.random() < 0.5 ? 'a' : 'b';
}