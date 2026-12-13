import type { HeroVariant, HeroVariantCopy } from './hero-ab.ts';

/** Storefront home section IDs (roadmap HOME-* sections). */
export const HOME_SECTION_IDS = [
	'hero',
	'ab-hero',
	'flash-sales',
	'customer-voices',
	'featured',
	'syndicated-reviews',
	'category-marquee',
	'lineage-tags',
	'editorial-video'
] as const;

export type HomeSectionId = (typeof HOME_SECTION_IDS)[number];

export type HomeSectionMerch = {
	enabled: boolean;
	title?: string;
	emptyMessage?: string;
};

export type HomeMerchConfig = {
	sections: Record<HomeSectionId, HomeSectionMerch>;
	/** When false, always use variant `a` and skip random assignment. */
	abHeroEnabled: boolean;
	/** Admin override; skips cookie assignment when set. */
	forcedHeroVariant: HeroVariant | null;
	heroCopy: Partial<Record<HeroVariant, Partial<HeroVariantCopy>>>;
	/** Optional admin note when editorial video section is disabled. */
	editorialVideoNote: string | null;
};

const DEFAULT_SECTION = (title?: string, emptyMessage?: string): HomeSectionMerch => ({
	enabled: true,
	...(title ? { title } : {}),
	...(emptyMessage ? { emptyMessage } : {})
});

export const DEFAULT_HOME_MERCH: HomeMerchConfig = {
	sections: {
		hero: DEFAULT_SECTION(),
		'ab-hero': DEFAULT_SECTION(),
		'flash-sales': DEFAULT_SECTION('Flash sales', 'No active flash sales — browse featured picks or shop by category.'),
		'customer-voices': DEFAULT_SECTION(
			'What customers are saying',
			'Reviews will appear here when shoppers share feedback on products.'
		),
		featured: DEFAULT_SECTION(),
		'syndicated-reviews': DEFAULT_SECTION(
			'Syndicated reviews',
			'Product reviews from verified orders will show here soon.'
		),
		'category-marquee': DEFAULT_SECTION('Categories', 'Categories are being curated. Try search or a collection below.'),
		'lineage-tags': DEFAULT_SECTION('Lineage tags'),
		'editorial-video': DEFAULT_SECTION()
	},
	abHeroEnabled: true,
	forcedHeroVariant: null,
	heroCopy: {},
	editorialVideoNote: null
};

function isRecord(v: unknown): v is Record<string, unknown> {
	return typeof v === 'object' && v !== null && !Array.isArray(v);
}

function parseSectionMerch(raw: unknown, fallback: HomeSectionMerch): HomeSectionMerch {
	if (!isRecord(raw)) return fallback;
	return {
		enabled: typeof raw.enabled === 'boolean' ? raw.enabled : fallback.enabled,
		title: typeof raw.title === 'string' && raw.title.trim() ? raw.title.trim() : fallback.title,
		emptyMessage:
			typeof raw.emptyMessage === 'string' && raw.emptyMessage.trim()
				? raw.emptyMessage.trim()
				: fallback.emptyMessage
	};
}

export function parseHomeMerchJson(raw: string | undefined | null): HomeMerchConfig {
	const base = structuredClone(DEFAULT_HOME_MERCH);
	if (!raw?.trim()) return base;
	try {
		const parsed = JSON.parse(raw) as unknown;
		if (!isRecord(parsed)) return base;

		if (typeof parsed.abHeroEnabled === 'boolean') base.abHeroEnabled = parsed.abHeroEnabled;
		if (parsed.forcedHeroVariant === 'a' || parsed.forcedHeroVariant === 'b') {
			base.forcedHeroVariant = parsed.forcedHeroVariant;
		}
		if (typeof parsed.editorialVideoNote === 'string') {
			base.editorialVideoNote = parsed.editorialVideoNote.trim() || null;
		}

		if (isRecord(parsed.heroCopy)) {
			for (const variant of ['a', 'b'] as const) {
				const row = parsed.heroCopy[variant];
				if (isRecord(row)) {
					const patch: Partial<HeroVariantCopy> = {};
					if (typeof row.kicker === 'string') patch.kicker = row.kicker;
					if (typeof row.title === 'string') patch.title = row.title;
					if (typeof row.body === 'string') patch.body = row.body;
					if (typeof row.primaryCtaSlug === 'string') patch.primaryCtaSlug = row.primaryCtaSlug;
					base.heroCopy[variant] = { ...base.heroCopy[variant], ...patch };
				}
			}
		}

		if (isRecord(parsed.sections)) {
			for (const id of HOME_SECTION_IDS) {
				base.sections[id] = parseSectionMerch(parsed.sections[id], base.sections[id]);
			}
		}
		return base;
	} catch {
		return base;
	}
}

export function mergeHeroCopy(
	variant: HeroVariant,
	defaults: HeroVariantCopy,
	merch: HomeMerchConfig
): HeroVariantCopy {
	const patch = merch.heroCopy[variant];
	if (!patch) return defaults;
	return { ...defaults, ...patch };
}

export function sectionTitle(merch: HomeMerchConfig, id: HomeSectionId, fallback: string): string {
	return merch.sections[id].title?.trim() || fallback;
}

export function sectionEmptyMessage(merch: HomeMerchConfig, id: HomeSectionId): string {
	return (
		merch.sections[id].emptyMessage?.trim() ||
		DEFAULT_HOME_MERCH.sections[id].emptyMessage ||
		'Nothing to show right now.'
	);
}

export function isSectionEnabled(merch: HomeMerchConfig, id: HomeSectionId): boolean {
	return merch.sections[id].enabled;
}