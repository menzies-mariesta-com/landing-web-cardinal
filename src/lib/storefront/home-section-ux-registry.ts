import type { HomeSectionId } from '#lib/domain/home-merchandising.ts';

/**
 * HOME backlog acceptance markers (see HomeSectionBeacon):
 * data-home-ux-check="merch-slot" data-home-ux-check="empty-fallback" data-home-ux-check="analytics"
 * data-home-ux-check="responsive" data-home-ux-check="perf-budget" data-home-ux-check="editorial"
 */
export const HOME_SECTION_UX_CHECKS = [
	'merch-slot',
	'empty-fallback',
	'analytics',
	'responsive',
	'perf-budget',
	'editorial'
] as const;

export type HomeSectionUxCheck = (typeof HOME_SECTION_UX_CHECKS)[number];

/** HOME-* backlog checks implemented per home section. */
export function homeSectionUxImplemented(section: HomeSectionId): HomeSectionUxCheck[] {
	const common: HomeSectionUxCheck[] = [
		'merch-slot',
		'empty-fallback',
		'analytics',
		'responsive',
		'perf-budget'
	];
	if (section === 'hero' || section === 'ab-hero' || section === 'editorial-video') {
		return [...common, 'editorial'];
	}
	return common;
}