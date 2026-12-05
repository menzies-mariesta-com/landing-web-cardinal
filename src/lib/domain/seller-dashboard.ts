/** Seller dashboard view model (pure). */

export type SellerHealthTone = 'good' | 'attention' | 'urgent';

export type SellerActionMetric = {
	id: string;
	label: string;
	value: number;
	href: string;
	tone: SellerHealthTone;
	hint: string;
};

export type SellerDashboardInput = {
	stats: {
		products: number;
		openOrders: number;
		lowStockSkus: number;
		openDisputes: number;
		pendingModeration: number;
	};
	payouts: {
		ledgerReachable: boolean;
		pendingCents: number;
	};
	permissions: {
		canExport: boolean;
		canViewPayouts: boolean;
	};
};

export function buildSellerActionMetrics(input: SellerDashboardInput): SellerActionMetric[] {
	const metrics: SellerActionMetric[] = [];

	if (input.stats.openOrders > 0) {
		metrics.push({
			id: 'fulfill',
			label: 'Orders to fulfill',
			value: input.stats.openOrders,
			href: '/seller/orders',
			tone: input.stats.openOrders > 5 ? 'urgent' : 'attention',
			hint: 'Ship or update status'
		});
	}

	if (input.stats.openDisputes > 0) {
		metrics.push({
			id: 'disputes',
			label: 'Open disputes',
			value: input.stats.openDisputes,
			href: '/seller/disputes',
			tone: 'urgent',
			hint: 'Respond with evidence'
		});
	}

	if (input.stats.lowStockSkus > 0) {
		metrics.push({
			id: 'stock',
			label: 'Low stock SKUs',
			value: input.stats.lowStockSkus,
			href: '/seller/products',
			tone: 'attention',
			hint: 'Restock or hide listings'
		});
	}

	if (input.stats.pendingModeration > 0) {
		metrics.push({
			id: 'moderation',
			label: 'Awaiting approval',
			value: input.stats.pendingModeration,
			href: '/seller/products',
			tone: 'attention',
			hint: 'Listings pending staff review'
		});
	}

	if (input.permissions.canViewPayouts && input.payouts.pendingCents > 0) {
		metrics.push({
			id: 'payouts',
			label: 'Pending payout (¢)',
			value: input.payouts.pendingCents,
			href: '/seller/payouts',
			tone: 'good',
			hint: 'Settled after delivery window'
		});
	}

	metrics.push({
		id: 'listings',
		label: 'Active listings',
		value: input.stats.products,
		href: '/seller/products',
		tone: input.stats.products === 0 ? 'attention' : 'good',
		hint: input.stats.products === 0 ? 'Add your first product' : 'Manage catalog'
	});

	return metrics;
}

export function sellerHealthScore(metrics: SellerActionMetric[]): {
	score: number;
	summary: string;
} {
	let score = 100;
	for (const m of metrics) {
		if (m.tone === 'urgent') score -= 25;
		else if (m.tone === 'attention') score -= 10;
	}
	score = Math.max(0, Math.min(100, score));
	const urgent = metrics.filter((m) => m.tone === 'urgent').length;
	const summary =
		urgent > 0
			? `${urgent} urgent action${urgent > 1 ? 's' : ''} need you today`
			: score >= 90
				? 'Shop health looks strong'
				: 'A few improvements will sharpen performance';
	return { score, summary };
}

export function sellerEmptyStateNextStep(stats: SellerDashboardInput['stats']): {
	title: string;
	body: string;
	ctaHref: string;
	ctaLabel: string;
} | null {
	if (stats.products > 0) return null;
	if (stats.openOrders > 0) {
		return {
			title: 'No listings yet',
			body: 'You have orders linked to your shop. Add catalog items so buyers can discover more.',
			ctaHref: '/seller/products',
			ctaLabel: 'Create a product'
		};
	}
	return {
		title: 'Start selling',
		body: 'Your dashboard is ready. Add one product to open your storefront.',
		ctaHref: '/seller/products',
		ctaLabel: 'Add your first product'
	};
}