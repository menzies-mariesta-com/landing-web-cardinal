import { describe, expect, it } from 'vitest';
import {
	catalogMinorToDisplayMajor,
	displayMajorToCatalogMinor,
	formatCatalogMinor,
	parseAdminPriceToCatalogMinor,
	sumCatalogLinesInSettlementMinor
} from '#lib/currency/money.ts';

const RATE = 2100;

describe('formatCatalogMinor', () => {
	it('USD base + USD display uses stored cents without FX', () => {
		expect(formatCatalogMinor(1000, 'USD', 'USD', RATE)).toMatch(/10/);
	});

	it('USD base + MMK display converts via rate', () => {
		expect(formatCatalogMinor(1000, 'USD', 'MMK', RATE)).toMatch(/21,?000/);
	});

	it('MMK base + MMK display shows exact kyats', () => {
		const label = formatCatalogMinor(21000, 'MMK', 'MMK', RATE);
		expect(label).toMatch(/21,?000/);
		expect(label).not.toMatch(/၂/);
	});

	it('MMK base + MMK display uses Latin digits in my-MM locale', () => {
		const label = formatCatalogMinor(21000, 'MMK', 'MMK', RATE, 'my-MM');
		expect(label).toContain('21,000');
		expect(label).not.toMatch(/၂/);
	});

	it('USD base + USD display groups dollars in en-US', () => {
		const label = formatCatalogMinor(123456, 'USD', 'USD', RATE, 'en-US');
		expect(label).toContain('1,234.56');
	});

	it('MMK base + USD display converts via rate', () => {
		const label = formatCatalogMinor(21000, 'MMK', 'USD', RATE);
		expect(label).toMatch(/10/);
	});
});

describe('displayMajorToCatalogMinor round-trip', () => {
	it('USD base filters', () => {
		const minor = displayMajorToCatalogMinor(10, 'USD', 'USD', RATE);
		expect(minor).toBe(1000);
		expect(catalogMinorToDisplayMajor(minor, 'USD', 'USD', RATE)).toBe(10);
	});

	it('MMK base filters', () => {
		const minor = displayMajorToCatalogMinor(21000, 'MMK', 'MMK', RATE);
		expect(minor).toBe(21000);
		expect(catalogMinorToDisplayMajor(minor, 'MMK', 'MMK', RATE)).toBe(21000);
	});

	it('display MMK on USD base catalog', () => {
		const minor = displayMajorToCatalogMinor(21000, 'MMK', 'USD', RATE);
		expect(minor).toBe(1000);
	});
});

describe('sumCatalogLinesInSettlementMinor', () => {
	it('sums mixed USD and MMK catalog lines in MMK settlement', () => {
		const total = sumCatalogLinesInSettlementMinor(
			[
				{ minor: 1000, qty: 1, lineCatalogBase: 'USD' },
				{ minor: 21000, qty: 1, lineCatalogBase: 'MMK' }
			],
			'MMK',
			RATE
		);
		expect(total).toBe(42000);
	});

	it('sums mixed lines in USD settlement', () => {
		const total = sumCatalogLinesInSettlementMinor(
			[
				{ minor: 1000, qty: 2, lineCatalogBase: 'USD' },
				{ minor: 21000, qty: 1, lineCatalogBase: 'MMK' }
			],
			'USD',
			RATE
		);
		expect(total).toBe(3000);
	});
});

describe('parseAdminPriceToCatalogMinor', () => {
	it('parses USD dollars to cents', () => {
		expect(parseAdminPriceToCatalogMinor('19.99', 'USD')).toBe(1999);
	});

	it('parses MMK whole kyats', () => {
		expect(parseAdminPriceToCatalogMinor('21000', 'MMK')).toBe(21000);
	});

	it('parses grouped MMK kyats', () => {
		expect(parseAdminPriceToCatalogMinor('21,000', 'MMK')).toBe(21000);
	});

	it('parses grouped USD dollars to cents', () => {
		expect(parseAdminPriceToCatalogMinor('1,234.50', 'USD')).toBe(123450);
	});
});