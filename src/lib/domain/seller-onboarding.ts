/** Seller onboarding view model (pure). */

import { sellerHealthScore, type SellerActionMetric, type SellerHealthTone } from './seller-dashboard.ts';

export type SellerOnboardingProfile = {
	displayName: string;
	slug: string;
	description: string;
	updatedAtIso?: string;
};

export type SellerOnboardingInput = {
	profile: SellerOnboardingProfile;
	payouts: { ledgerReachable: boolean };
	permissions: { canExport: boolean };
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

export function buildSellerOnboardingMetrics(input: SellerOnboardingInput): SellerActionMetric[] {
	const { profile, permissions, payouts } = input;
	const metrics: SellerActionMetric[] = [];
	const nameOk = profile.displayName.trim().length >= 2;
	const slugOk = profile.slug.trim().length >= 2;
	const aboutOk = profile.description.trim().length >= 10;

	if (!nameOk) {
		metrics.push(metric('name', 'Shop name', 0, '#field-displayName', 'urgent', 'Buyers see this on your storefront'));
	}
	if (!slugOk) {
		metrics.push(metric('slug', 'URL slug', 0, '#field-slug', 'attention', 'Short, memorable path'));
	}
	if (!aboutOk) {
		metrics.push(
			metric('about', 'About blurb', profile.description.trim().length, '#field-description', 'attention', 'At least a sentence')
		);
	}

	const ready = nameOk && slugOk;
	metrics.push(
		metric(
			'ready',
			'Launch checklist',
			ready ? 1 : 0,
			'#onboarding-submit',
			ready ? 'good' : 'attention',
			ready ? 'Open seller dashboard when ready' : 'Finish required fields'
		)
	);

	if (!payouts.ledgerReachable) {
		metrics.push(
			metric('ledger', 'Payout preview', 0, '/seller/payouts', 'attention', 'Ledger offline — setup still saves')
		);
	}

	if (permissions.canExport && ready) {
		metrics.push(metric('export', 'Profile export', 1, '#export-profile', 'good', 'CSV for your records'));
	}

	return metrics;
}

export { sellerHealthScore };

export function sellerOnboardingEmptyState(profile: SellerOnboardingProfile): {
	title: string;
	body: string;
	ctaHref: string;
	ctaLabel: string;
} | null {
	if (profile.displayName.trim() || profile.slug.trim() || profile.description.trim()) return null;
	return {
		title: 'Welcome, seller',
		body: 'Start with your shop name. We will generate a URL slug you can edit before launch.',
		ctaHref: '#field-displayName',
		ctaLabel: 'Enter shop name'
	};
}