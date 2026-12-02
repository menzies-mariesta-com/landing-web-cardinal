import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { STOREFRONT_ROUTE_TEST_CONTRACTS } from '#lib/testing/storefront-route-contracts.ts';

const root = join(import.meta.dirname, '../../..');

describe('TST unit-load: route server modules', () => {
	for (const contract of STOREFRONT_ROUTE_TEST_CONTRACTS) {
		it(`${contract.path} documents load entry`, () => {
			if (!contract.serverModule) {
				expect(contract.path).toBe('/returns');
				return;
			}
			const file = join(root, contract.serverModule);
			expect(existsSync(file), `missing ${contract.serverModule}`).toBe(true);
			const src = readFileSync(file, 'utf8');
			expect(src).toContain('export const load');
		});
	}
});