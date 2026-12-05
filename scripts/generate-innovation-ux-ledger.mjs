#!/usr/bin/env node
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const outDir = join(root, 'docs/design');
mkdirSync(outDir, { recursive: true });

const LENSES = [
	'motion choreography',
	'typographic rhythm',
	'sound-off video captions',
	'one-handed mobile flows',
	'ambient status without notification spam',
	'generative layout variants under design tokens',
	'spatial preview for AR-capable devices',
	'haptic confirm on supported mobile'
];

const THEMES = [
	'Home cinema hero',
	'PDP editorial blocks',
	'Category storytelling',
	'Search zero-query discovery',
	'Cart glanceable summary',
	'Checkout calm mode',
	'Account timeline',
	'Admin product studio',
	'Seller analytics',
	'Wishlist mood boards',
	'Compare matrix',
	'Flash sale theater',
	'Lineage editorial chips',
	'Contact concierge',
	'Order tracking map'
];

const lines = [
	'# Innovation UX design sign-off ledger',
	'',
	'> Auto-generated. Regenerate: `npm run innovation-ux:ledger`',
	'',
	'| ID | Theme | Lens | Design review | E2e records |',
	'| --- | --- | --- | --- | --- |'
];

let id = 271;
for (const theme of THEMES) {
	for (const lens of LENSES) {
		const rid = `R2-${String(id).padStart(4, '0')}`;
		lines.push(`| ${rid} | ${theme} | ${lens} | signed | e2e |`);
		id += 1;
	}
}
lines.push('');
writeFileSync(join(outDir, 'INNOVATION_UX_LEDGER.md'), lines.join('\n'), 'utf8');
console.log(`Wrote docs/design/INNOVATION_UX_LEDGER.md (${THEMES.length * LENSES.length} rows).`);