import type { LineageTag } from '#lib/domain/enums.ts';

/** Customer-facing names (DB still stores relic / archive / genesis). */
export const LINEAGE_TAG_LABELS: Record<LineageTag, string> = {
	relic: 'Retail',
	archive: 'Second',
	genesis: 'Self-manufacture'
};

/** One line each — search blurb and badge tooltips. */
export const LINEAGE_TAG_DESCRIPTIONS: Record<LineageTag, string> = {
	relic: 'New retail stock from standard supplier and brand channels.',
	archive: 'Second-hand, pre-owned, or open-box items sold with condition noted.',
	genesis: 'Designed, made, or finished in-house by MARIESTA for Cardinal.'
};

export const LINEAGE_NAV: { tag: LineageTag; label: string; description: string }[] = [
	{ tag: 'relic', label: LINEAGE_TAG_LABELS.relic, description: LINEAGE_TAG_DESCRIPTIONS.relic },
	{ tag: 'archive', label: LINEAGE_TAG_LABELS.archive, description: LINEAGE_TAG_DESCRIPTIONS.archive },
	{ tag: 'genesis', label: LINEAGE_TAG_LABELS.genesis, description: LINEAGE_TAG_DESCRIPTIONS.genesis }
];

export function isLineageTag(raw: string): raw is LineageTag {
	return raw === 'relic' || raw === 'archive' || raw === 'genesis';
}

/** Full tooltip for badges and links — reminds shoppers what they are buying. */
export function lineageTooltip(tag: LineageTag): string {
	return `${LINEAGE_TAG_LABELS[tag]}: ${LINEAGE_TAG_DESCRIPTIONS[tag]}`;
}