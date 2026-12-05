/** Per-route seller / sell surfaces — shared UX decathlon view models. */

import {
	sellerHealthScore,
	type SellerActionMetric,
	type SellerHealthTone
} from './seller-dashboard.ts';

export { sellerHealthScore };

function m(
	id: string,
	label: string,
	value: number,
	href: string,
	tone: SellerHealthTone,
	hint: string
): SellerActionMetric {
	return { id, label, value, href, tone, hint };
}

export type SellerOrdersUxStats = { total: number; open: number; processing: number; shipped: number };

export function buildSellerOrdersMetrics(stats: SellerOrdersUxStats): SellerActionMetric[] {
	const metrics: SellerActionMetric[] = [];
	if (stats.open > 0) {
		metrics.push(m('open', 'Awaiting fulfillment', stats.open, '#orders-open', 'urgent', 'Ship or update'));
	}
	if (stats.processing > 0) {
		metrics.push(m('processing', 'In progress', stats.processing, '#orders-processing', 'attention', 'Finish packing'));
	}
	if (stats.shipped > 0) {
		metrics.push(m('shipped', 'Shipped', stats.shipped, '#orders-shipped', 'good', 'Tracking active'));
	}
	metrics.push(
		m(
			'total',
			'All orders',
			stats.total,
			'#orders-table',
			stats.total === 0 ? 'attention' : 'good',
			stats.total === 0 ? 'Waiting for first sale' : 'Seller fulfillments'
		)
	);
	return metrics;
}

export function sellerOrdersEmptyState(stats: SellerOrdersUxStats) {
	if (stats.total > 0) return null;
	return {
		title: 'No orders yet',
		body: 'When buyers checkout with your items, fulfillments appear here.',
		ctaHref: '/seller/products',
		ctaLabel: 'Review catalog'
	};
}

export type SellerOrderDetailUxStats = { remainingLines: number; shippedLines: number };

export function buildSellerOrderDetailMetrics(stats: SellerOrderDetailUxStats): SellerActionMetric[] {
	const metrics: SellerActionMetric[] = [];
	if (stats.remainingLines > 0) {
		metrics.push(
			m('ship', 'Lines to ship', stats.remainingLines, '#ship-form', 'urgent', 'Enter carrier + tracking')
		);
	}
	metrics.push(
		m(
			'done',
			'Lines shipped',
			stats.shippedLines,
			'#ship-form',
			stats.shippedLines === 0 && stats.remainingLines > 0 ? 'attention' : 'good',
			stats.remainingLines > 0 ? 'Partial shipment ok' : 'Fully shipped'
		)
	);
	return metrics;
}

export function sellerOrderDetailEmptyState(lines: number) {
	if (lines > 0) return null;
	return {
		title: 'No line items',
		body: 'This fulfillment has no shippable lines. Contact support if that looks wrong.',
		ctaHref: '/seller/orders',
		ctaLabel: 'Back to orders'
	};
}

export type SellerPayoutsUxStats = { entryCount: number; pendingCents: number };

export function buildSellerPayoutsMetrics(
	stats: SellerPayoutsUxStats,
	ledgerReachable: boolean
): SellerActionMetric[] {
	const metrics: SellerActionMetric[] = [];
	if (!ledgerReachable) {
		metrics.push(m('ledger', 'Ledger status', 0, '#payout-ledger', 'attention', 'Retry later'));
	} else if (stats.pendingCents !== 0) {
		metrics.push(
			m('balance', 'Net ledger (¢)', stats.pendingCents, '#payout-ledger', stats.pendingCents < 0 ? 'attention' : 'good', 'Manual settlement')
		);
	}
	metrics.push(
		m(
			'entries',
			'Ledger rows',
			stats.entryCount,
			'#payout-ledger',
			stats.entryCount === 0 ? 'attention' : 'good',
			stats.entryCount === 0 ? 'Sales will post here' : 'Newest first'
		)
	);
	return metrics;
}

export function sellerPayoutsEmptyState(stats: SellerPayoutsUxStats) {
	if (stats.entryCount > 0) return null;
	return {
		title: 'No payout entries',
		body: 'Completed orders create ledger rows after checkout settles.',
		ctaHref: '/seller/orders',
		ctaLabel: 'Check orders'
	};
}

export type SellerDisputesUxStats = { open: number; replied: number; total: number };

export function buildSellerDisputesMetrics(stats: SellerDisputesUxStats): SellerActionMetric[] {
	const metrics: SellerActionMetric[] = [];
	if (stats.open > 0) {
		metrics.push(m('open', 'Need reply', stats.open, '#disputes-open', 'urgent', 'Respond with evidence'));
	}
	if (stats.replied > 0) {
		metrics.push(m('replied', 'Awaiting buyer', stats.replied, '#disputes-list', 'attention', 'Staff may step in'));
	}
	metrics.push(
		m(
			'total',
			'All disputes',
			stats.total,
			'#disputes-list',
			stats.total === 0 ? 'good' : 'attention',
			stats.total === 0 ? 'Clear record' : 'Keep responses timely'
		)
	);
	return metrics;
}

export function sellerDisputesEmptyState(stats: SellerDisputesUxStats) {
	if (stats.total > 0) return null;
	return {
		title: 'No disputes',
		body: 'Buyer issues will show here with order context and reply forms.',
		ctaHref: '/seller/orders',
		ctaLabel: 'View orders'
	};
}

export type SellerTeamUxStats = { members: number; invites: number };

export function buildSellerTeamMetrics(stats: SellerTeamUxStats): SellerActionMetric[] {
	const metrics: SellerActionMetric[] = [];
	if (stats.invites > 0) {
		metrics.push(m('invites', 'Pending invites', stats.invites, '#team-invites', 'attention', 'Resend if needed'));
	}
	metrics.push(
		m(
			'members',
			'Active members',
			stats.members,
			'#team-members',
			stats.members <= 1 ? 'attention' : 'good',
			stats.members <= 1 ? 'Invite staff to share workload' : 'Roles control access'
		)
	);
	return metrics;
}

export function sellerTeamEmptyState(stats: SellerTeamUxStats) {
	if (stats.members > 1 || stats.invites > 0) return null;
	return {
		title: 'Solo shop',
		body: 'Invite a colleague to help fulfill orders and manage catalog.',
		ctaHref: '#team-invite',
		ctaLabel: 'Send first invite'
	};
}

export type SellerSettingsUxStats = { apiKeys: number; profileFilled: boolean };

export function buildSellerSettingsMetrics(stats: SellerSettingsUxStats): SellerActionMetric[] {
	const metrics: SellerActionMetric[] = [];
	if (!stats.profileFilled) {
		metrics.push(m('profile', 'Profile gaps', 1, '#settings-profile', 'attention', 'Add about + returns'));
	}
	if (stats.apiKeys === 0) {
		metrics.push(m('keys', 'API keys', 0, '#settings-keys', 'attention', 'Create for integrations'));
	} else {
		metrics.push(m('keys', 'API keys', stats.apiKeys, '#settings-keys', 'good', 'Rotate regularly'));
	}
	return metrics;
}

export function sellerSettingsEmptyState(stats: SellerSettingsUxStats) {
	if (stats.profileFilled && stats.apiKeys > 0) return null;
	return {
		title: 'Finish shop profile',
		body: 'Complete display info and returns before scaling volume.',
		ctaHref: '#settings-profile',
		ctaLabel: 'Edit profile'
	};
}

export type SellPlansUxStats = { planCount: number };

export function buildSellPlansMetrics(stats: SellPlansUxStats): SellerActionMetric[] {
	return [
		m(
			'plans',
			'Plans live',
			stats.planCount,
			'#sell-plans',
			stats.planCount === 0 ? 'urgent' : 'good',
			stats.planCount === 0 ? 'Add plans in admin' : 'Pick one to apply'
		),
		m('apply', 'Ready to apply', 1, '/account/partnership', 'good', 'One approved shop per account')
	];
}

export function sellPlansEmptyState(stats: SellPlansUxStats) {
	if (stats.planCount > 0) return null;
	return {
		title: 'Plans coming soon',
		body: 'Partnership tiers will appear here when published.',
		ctaHref: '/contact',
		ctaLabel: 'Contact sales'
	};
}

export type PartnershipUxStats = {
	status: string;
	fieldsFilled: number;
	fieldsTotal: number;
};

export function buildPartnershipMetrics(stats: PartnershipUxStats): SellerActionMetric[] {
	const metrics: SellerActionMetric[] = [];
	if (stats.status === 'draft') {
		metrics.push(
			m('draft', 'Draft fields', stats.fieldsFilled, '#partnership-form', 'attention', 'Save then submit')
		);
	}
	if (stats.status === 'submitted' || stats.status === 'in_review') {
		metrics.push(m('review', 'In review', 1, '#partnership-status', 'good', 'Watch your email'));
	}
	if (stats.status === 'approved') {
		metrics.push(m('approved', 'Approved', 1, '#partnership-cta', 'good', 'Create your shop'));
	}
	metrics.push(
		m(
			'progress',
			'Form progress',
			stats.fieldsFilled,
			'#partnership-form',
			stats.fieldsFilled < stats.fieldsTotal ? 'attention' : 'good',
			`${stats.fieldsFilled}/${stats.fieldsTotal} sections`
		)
	);
	return metrics;
}

export function partnershipEmptyState(stats: PartnershipUxStats) {
	if (stats.fieldsFilled > 0 || stats.status !== 'draft') return null;
	return {
		title: 'Start your application',
		body: 'Choose a plan and tell us about your business. You can save a draft anytime.',
		ctaHref: '#partnership-form',
		ctaLabel: 'Begin application'
	};
}

export function parseStaleUpdatedAt(clientIso: string | null | undefined, server: Date): boolean {
	if (!clientIso) return false;
	const ms = Date.parse(clientIso);
	if (Number.isNaN(ms)) return false;
	return server.getTime() > ms;
}