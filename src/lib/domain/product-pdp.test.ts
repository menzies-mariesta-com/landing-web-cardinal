import { describe, expect, it } from 'vitest';
import {
	coerceProductHighlights,
	coerceProductSpecSections,
	highlightsFromText,
	productSpecSectionsSchema,
	searchDocumentFromPdp
} from './product-pdp.ts';

describe('product-pdp', () => {
	it('parses highlights from textarea lines', () => {
		expect(highlightsFromText('One\n\nTwo\n  ')).toEqual(['One', 'Two']);
	});

	it('coerces invalid highlights to empty', () => {
		expect(coerceProductHighlights(['ok', 'valid line'])).toEqual(['ok', 'valid line']);
		expect(coerceProductHighlights(null)).toEqual([]);
		expect(coerceProductHighlights([''])).toEqual([]);
	});

	it('coerces spec sections', () => {
		const sections = [{ title: 'Features', rows: [{ label: 'Weight', value: '1 kg' }] }];
		expect(coerceProductSpecSections(sections)).toEqual(sections);
		expect(productSpecSectionsSchema.safeParse([{ title: '', rows: [] }]).success).toBe(false);
	});

	it('builds search document with highlights', () => {
		const doc = searchDocumentFromPdp({
			title: 'Toy',
			description: 'Fun',
			sku: 'SKU-1',
			highlights: ['Active play']
		});
		expect(doc).toContain('Active play');
		expect(doc).toContain('SKU-1');
	});
});