import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { BUSINESS_CAPABILITIES, BUSINESS_CAPABILITY_SLUGS } from './business-capabilities.ts';

const root = join(import.meta.dirname, '../../..');

describe('business capabilities staging evidence', () => {
	for (const slug of BUSINESS_CAPABILITY_SLUGS) {
		const cap = BUSINESS_CAPABILITIES[slug];
		it(`${slug}: evidence files mention ${cap.mustMention}`, () => {
			let hit = false;
			for (const rel of cap.evidenceFiles) {
				const path = join(root, rel);
				expect(existsSync(path)).toBe(true);
				const body = readFileSync(path, 'utf8');
				if (body.includes(cap.mustMention)) hit = true;
			}
			expect(hit).toBe(true);
		});
	}
});