import { z } from 'zod';

export type ProductHighlight = string;
export type ProductSpecRow = { label: string; value: string };
export type ProductSpecSection = { title: string; rows: ProductSpecRow[] };

export type ProductRatingHistogram = Record<1 | 2 | 3 | 4 | 5, number>;

const specRowSchema = z.object({
	label: z.string().trim().min(1).max(200),
	value: z.string().trim().min(1).max(500)
});

const specSectionSchema = z.object({
	title: z.string().trim().min(1).max(120),
	rows: z.array(specRowSchema).max(40)
});

export const productHighlightsSchema = z.array(z.string().trim().min(1).max(500)).max(20);

export const productSpecSectionsSchema = z.array(specSectionSchema).max(12);

export const productPdpContentSchema = z.object({
	highlights: productHighlightsSchema.default([]),
	specSections: productSpecSectionsSchema.default([]),
	boxContents: z.string().trim().max(2000).nullable().optional()
});

export type ProductPdpContent = z.infer<typeof productPdpContentSchema>;

export function emptyRatingHistogram(): ProductRatingHistogram {
	return { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
}

/** Parse newline-separated bullets from admin textarea. */
export function highlightsFromText(raw: string): ProductHighlight[] {
	const lines = raw
		.split('\n')
		.map((l) => l.trim())
		.filter(Boolean);
	return productHighlightsSchema.parse(lines);
}

export function highlightsToText(highlights: ProductHighlight[]): string {
	return highlights.join('\n');
}

export function coerceProductHighlights(value: unknown): ProductHighlight[] {
	const parsed = productHighlightsSchema.safeParse(value);
	return parsed.success ? parsed.data : [];
}

export function coerceProductSpecSections(value: unknown): ProductSpecSection[] {
	const parsed = productSpecSectionsSchema.safeParse(value);
	return parsed.success ? parsed.data : [];
}

export function searchDocumentFromPdp(parts: {
	title: string;
	description: string | null;
	sku: string;
	highlights: ProductHighlight[];
}): string {
	const highlightText = parts.highlights.join(' ');
	return `${parts.title} ${parts.description ?? ''} ${highlightText} ${parts.sku}`.trim();
}