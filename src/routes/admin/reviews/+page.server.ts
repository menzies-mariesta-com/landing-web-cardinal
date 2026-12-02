import type { Actions, PageServerLoad } from './$types';
import { listPendingReviews, moderateReview, setReviewAdminReply } from '#lib/server/reviews/index.ts';
import { db } from '#lib/server/db/index.ts';
import * as s from '#lib/server/db/schema';
import { and, desc, eq, inArray, isNull, sql } from 'drizzle-orm';
import { requireAdminPermission } from '#lib/server/admin/guards.ts';

export const load: PageServerLoad = async (event) => {
	await requireAdminPermission(event, 'reviews:view');
	const reviews = await listPendingReviews();

	const productIds = [...new Set(reviews.map((r) => r.productId))];
	const products =
		productIds.length > 0
			? await db
					.select({ id: s.product.id, title: s.product.title, slug: s.product.slug })
					.from(s.product)
					.where(inArray(s.product.id, productIds))
			: [];
	const productById = new Map(products.map((p) => [p.id, p]));

	const reportRows =
		reviews.length > 0
			? await db
					.select({
						reviewId: s.reviewReport.reviewId,
						count: sql<number>`count(*)::int`
					})
					.from(s.reviewReport)
					.where(
						inArray(
							s.reviewReport.reviewId,
							reviews.map((r) => r.id)
						)
					)
					.groupBy(s.reviewReport.reviewId)
			: [];
	const reportsByReview = new Map(reportRows.map((r) => [r.reviewId, r.count]));

	const replyCandidates = await db
		.select()
		.from(s.review)
		.where(and(eq(s.review.status, 'approved'), isNull(s.review.adminReplyBody)))
		.orderBy(desc(s.review.createdAt))
		.limit(25);

	const replyProductIds = [...new Set(replyCandidates.map((r) => r.productId))];
	const replyProducts =
		replyProductIds.length > 0
			? await db
					.select({ id: s.product.id, title: s.product.title, slug: s.product.slug })
					.from(s.product)
					.where(inArray(s.product.id, replyProductIds))
			: [];
	const replyProductById = new Map(replyProducts.map((p) => [p.id, p]));

	return {
		reviews: reviews.map((r) => ({
			...r,
			product: productById.get(r.productId) ?? null,
			reportCount: reportsByReview.get(r.id) ?? 0
		})),
		replyCandidates: replyCandidates.map((r) => ({
			...r,
			product: replyProductById.get(r.productId) ?? null
		}))
	};
};

export const actions: Actions = {
	approve: async (event) => {
		await requireAdminPermission(event, 'reviews:approve');
		const id = Number((await event.request.formData()).get('id'));
		await moderateReview(id, 'approved');
		return { ok: true };
	},
	reject: async (event) => {
		await requireAdminPermission(event, 'reviews:reject');
		const id = Number((await event.request.formData()).get('id'));
		await moderateReview(id, 'rejected');
		return { ok: true };
	},
	reply: async (event) => {
		await requireAdminPermission(event, 'reviews:reply');
		const fd = await event.request.formData();
		const id = Number(fd.get('id'));
		const body = String(fd.get('body') ?? '');
		await setReviewAdminReply(id, event.locals.user!.id, body);
		return { replied: true };
	}
};