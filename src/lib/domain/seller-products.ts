/** Seller products list view model (pure). */

import { sellerHealthScore, type SellerActionMetric, type SellerHealthTone } from './seller-dashboard.ts';

export type SellerProductRow = {
	id: number;
	title: string;
	slug: string;
	status: string;
	priceCurrency: string;
	updatedAtIso: string;
};

export type SellerProductsStats = {
	total: number;
	draft: number;
	active: number;
	archived: number;
	lowStock: number;
};

export type SellerProductsInput = {
	stats: SellerProductsStats;
	payouts: { ledgerReachable: boolean; pendingCents: number };
	permissions: { canExport: boolean; canAdjust: boolean; canViewPayouts: boolean };
};

function metric(
	id: string,
	label: string,
	value: number,
	href: string,
	tone: SellerHealthTone,
	hint: string
): SellerActionMetric {
	return { id, label, value, href, tone, hint };
}

export function buildSellerProductMetrics(input: SellerProductsInput): SellerActionMetric[] {
	const { stats, permissions, payouts } = input;
	const metrics: SellerActionMetric[] = [];

	if (stats.lowStock > 0) {
		metrics.push(
			metric('stock', 'Low stock SKUs', stats.lowStock, '#catalog-stock', 'urgent', 'Restock before overselling')
		);
	}

	if (stats.draft > 0) {
		metrics.push(
			metric('drafts', 'Draft listings', stats.draft, '#catalog-drafts', 'attention', 'Submit or finish details')
		);
	}

	if (stats.archived > 0) {
		metrics.push(
			metric('archived', 'Archived', stats.archived, '#catalog-archived', 'good', 'Hidden from buyers')
		);
	}

	if (permissions.canViewPayouts && payouts.pendingCents > 0 && stats.active > 0) {
		metrics.push(
			metric(
				'payouts',
				'Pending payout (¢)',
				payouts.pendingCents,
				'/seller/payouts',
				'good',
				'From active catalog sales'
			)
		);
	}

	metrics.push(
		metric(
			'active',
			'Live listings',
			stats.active,
			'#catalog-active',
			stats.active === 0 && stats.total === 0 ? 'attention' : 'good',
			stats.active === 0 ? 'Publish your first SKU' : 'Visible on storefront'
		)
	);

	return metrics;
}

export { sellerHealthScore };

export function sellerProductsEmptyState(stats: SellerProductsStats): {
	title: string;
	body: string;
	ctaHref: string;
	ctaLabel: string;
} | null {
	if (stats.total > 0) return null;
	return {
		title: 'Your catalog is empty',
		body: 'Create one product to start moderation. Drafts stay private until Cardinal approves.',
		ctaHref: '#new-product',
		ctaLabel: 'Create your first product'
	};
}

export function parseProductAutosaveConflict(
	clientUpdatedAtIso: string | null | undefined,
	serverUpdatedAt: Date
): boolean {
	if (!clientUpdatedAtIso) return false;
	const clientMs = Date.parse(clientUpdatedAtIso);
	if (Number.isNaN(clientMs)) return false;
	return serverUpdatedAt.getTime() > clientMs;
}