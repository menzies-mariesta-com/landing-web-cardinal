import { error } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';
import { getOrganizationBySlug } from '#lib/server/organization/index.ts';
import { listProducts } from '#lib/server/catalog/index.ts';
import { productCardPayload } from '#lib/catalog-helpers.ts';
import { buildStorefrontTrustSnapshot } from '#lib/domain/marketplace-storefront-trust.ts';
import { db } from '#lib/server/db/index.ts';
import * as s from '#lib/server/db/schema';
import { and, eq } from 'drizzle-orm';

export const load: PageServerLoad = async ({ params }) => {
	const organization = await getOrganizationBySlug(params.slug);
	if (!organization) throw error(404, 'Shop not found');
	if (organization.status !== 'active') throw error(404, 'Shop not found');
	const result = await listProducts({ organizationSlug: params.slug, pageSize: 48 });
	const [approved] = await db
		.select({ id: s.partnershipApplication.id })
		.from(s.partnershipApplication)
		.where(
			and(
				eq(s.partnershipApplication.organizationId, organization.id),
				eq(s.partnershipApplication.status, 'approved')
			)
		)
		.limit(1);
	const trust = buildStorefrontTrustSnapshot({
		organization,
		partnershipApproved: Boolean(approved)
	});
	return {
		organization,
		trust,
		cards: result.products.map((p) => productCardPayload(p, result.variants, result.images))
	};
};