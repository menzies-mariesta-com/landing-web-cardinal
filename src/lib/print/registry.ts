/** Printable document kinds and printer profiles (CSS @page targets). */

import type { AdminPermission } from '#lib/domain/admin-permissions.ts';

export type PrintProfileId = 'a4' | 'thermal-80' | 'label-4x6' | 'label-2x1';

export type PrintDocumentId =
	| 'order-receipt'
	| 'invoice'
	| 'packing-slip'
	| 'pick-list'
	| 'shipping-label'
	| 'sku-label';

export type PrintAudience = 'admin' | 'customer';

export interface PrintProfile {
	id: PrintProfileId;
	label: string;
	hint: string;
	/** @page size declaration */
	pageSize: string;
	pageMargin: string;
	bodyClass: string;
}

export interface PrintDocumentDef {
	id: PrintDocumentId;
	title: string;
	description: string;
	defaultProfile: PrintProfileId;
	allowedProfiles: PrintProfileId[];
	audience: PrintAudience | 'both';
	/** Order-scoped docs need an order id; sku-label does not */
	scope: 'order' | 'catalog';
	/** Server + team matrix permission for this admin print action */
	adminPermission: AdminPermission;
}

export const PRINT_PROFILES: Record<PrintProfileId, PrintProfile> = {
	a4: {
		id: 'a4',
		label: 'A4 / Letter',
		hint: 'Office laser or inkjet',
		pageSize: 'A4',
		pageMargin: '12mm',
		bodyClass: 'print-a4'
	},
	'thermal-80': {
		id: 'thermal-80',
		label: '80 mm thermal',
		hint: 'Receipt printers (Epson, Star, Bixolon)',
		pageSize: '80mm auto',
		pageMargin: '2mm',
		bodyClass: 'print-thermal-80'
	},
	'label-4x6': {
		id: 'label-4x6',
		label: '4 × 6 in label',
		hint: 'Shipping / warehouse (Zebra, DYMO 4×6)',
		pageSize: '4in 6in',
		pageMargin: '0.15in',
		bodyClass: 'print-label-4x6'
	},
	'label-2x1': {
		id: 'label-2x1',
		label: '2 × 1 in label',
		hint: 'Shelf / SKU barcodes (Zebra, Brother)',
		pageSize: '2in 1in',
		pageMargin: '0.08in',
		bodyClass: 'print-label-2x1'
	}
};

export const PRINT_DOCUMENTS: Record<PrintDocumentId, PrintDocumentDef> = {
	'order-receipt': {
		id: 'order-receipt',
		title: 'Order receipt',
		description: 'Customer proof of purchase with line items and totals.',
		defaultProfile: 'a4',
		allowedProfiles: ['a4', 'thermal-80'],
		audience: 'both',
		scope: 'order',
		adminPermission: 'orders:print_receipt'
	},
	invoice: {
		id: 'invoice',
		title: 'Invoice',
		description: 'Formal invoice copy for accounting and COD confirmation.',
		defaultProfile: 'a4',
		allowedProfiles: ['a4', 'thermal-80'],
		audience: 'both',
		scope: 'order',
		adminPermission: 'orders:print_invoice'
	},
	'packing-slip': {
		id: 'packing-slip',
		title: 'Packing slip',
		description: 'Ship-with-box checklist; prices hidden.',
		defaultProfile: 'a4',
		allowedProfiles: ['a4', 'thermal-80'],
		audience: 'admin',
		scope: 'order',
		adminPermission: 'orders:print_fulfillment'
	},
	'pick-list': {
		id: 'pick-list',
		title: 'Pick list',
		description: 'Warehouse pick sheet sorted by SKU.',
		defaultProfile: 'a4',
		allowedProfiles: ['a4'],
		audience: 'admin',
		scope: 'order',
		adminPermission: 'orders:print_fulfillment'
	},
	'shipping-label': {
		id: 'shipping-label',
		title: 'Shipping label',
		description: 'Destination address block sized for 4×6 label stock.',
		defaultProfile: 'label-4x6',
		allowedProfiles: ['label-4x6', 'a4'],
		audience: 'admin',
		scope: 'order',
		adminPermission: 'orders:print_fulfillment'
	},
	'sku-label': {
		id: 'sku-label',
		title: 'SKU labels',
		description: 'Barcode labels for variants (shelf or receiving).',
		defaultProfile: 'label-2x1',
		allowedProfiles: ['label-2x1', 'label-4x6', 'a4'],
		audience: 'admin',
		scope: 'catalog',
		adminPermission: 'products:print_labels'
	}
};

export const ORDER_PRINT_PERMISSIONS = [
	'orders:print_receipt',
	'orders:print_invoice',
	'orders:print_fulfillment'
] as const satisfies readonly AdminPermission[];

const ORDER_DOC_IDS = Object.values(PRINT_DOCUMENTS).filter((d) => d.scope === 'order');

export function orderPrintDocuments(
	audience: PrintAudience,
	allowed?: readonly AdminPermission[]
): PrintDocumentDef[] {
	const allowedSet = allowed ? new Set(allowed) : null;
	return ORDER_DOC_IDS.filter((d) => d.audience === audience || d.audience === 'both').filter((d) => {
		if (!allowedSet) return true;
		return allowedSet.has(d.adminPermission);
	});
}

export function parsePrintDocumentId(raw: string): PrintDocumentId | null {
	if (raw in PRINT_DOCUMENTS) return raw as PrintDocumentId;
	return null;
}

export function resolvePrintProfile(
	doc: PrintDocumentDef,
	queryProfile: string | null
): PrintProfileId {
	if (queryProfile && doc.allowedProfiles.includes(queryProfile as PrintProfileId)) {
		return queryProfile as PrintProfileId;
	}
	return doc.defaultProfile;
}