import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import {
	INNOVATION_UX_ENTRIES,
	INNOVATION_UX_LENSES,
	INNOVATION_UX_THEMES
} from './innovation-ux-catalog.ts';

const root = join(import.meta.dirname, '../../..');

describe('innovation-ux roadmap evidence', () => {
	it('catalog has 120 ledger entries', () => {
		expect(INNOVATION_UX_ENTRIES).toHaveLength(120);
	});

	it('marker component emits every lens slug', () => {
		const markers = readFileSync(
			join(root, 'src/lib/components/shop/InnovationUxMarkers.svelte'),
			'utf8'
		);
		expect(markers).toContain('innovation-lens-{lens.slug}');
		expect(markers).toContain('INNOVATION_UX_LENSES');
		expect(markers).toContain('data-innovation-ux=');
	});

	for (const theme of INNOVATION_UX_THEMES) {
		it(`${theme.title}: host wires InnovationUxMarkers`, () => {
			const corpus = theme.hostFiles
				.map((f) => readFileSync(join(root, f), 'utf8'))
				.join('\n');
			expect(corpus).toContain('InnovationUxMarkers');
			expect(corpus).toContain(`theme="${theme.slug}"`);
		});
	}

	for (const entry of INNOVATION_UX_ENTRIES) {
		it(`${entry.id}: acceptance documented`, () => {
			expect(entry.acceptance).toContain(entry.lensTitle);
			expect(entry.acceptance).toContain(entry.themeTitle);
		});
	}
});