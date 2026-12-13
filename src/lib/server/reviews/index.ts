import { db } from '#lib/server/db/index.ts';
import * as s from '#lib/server/db/schema';
import { and, desc, eq, inArray, sql } from 'drizzle-orm';
import type { ReviewStatus } from '#lib/domain/enums.ts';
import { emptyRatingHistogram, type ProductRatingHistogram } from '#lib/domain/product-pdp.ts';

const MAX_REVIEW_IMAGES = 5;

export async function productRatingHistogram(
	productId: number,
	status: ReviewStatus = 'approved'
): Promise<ProductRatingHistogram> {
	const rows = await db
		.select({
			rating: s.review.rating,
			count: sql<number>`count(*)::int`
		})
		.from(s.review)
		.where(and(eq(s.review.productId, productId), eq(s.review.status, status)))
		.groupBy(s.review.rating);

	const histogram = emptyRatingHistogram();
	for (const row of rows) {
		const star = row.rating as 1 | 2 | 3 | 4 | 5;
		if (star >= 1 && star <= 5) histogram[star] = row.count;
	}
	return histogram;
}

export async function listProductReviews(productId: number, status: ReviewStatus = 'approved', minRating?: number) {
	const conditions = [eq(s.review.productId, productId), eq(s.review.status, status)];
	if (minRating) conditions.push(sql`${s.review.rating} >= ${minRating}`);

	const reviews = await db
		.select()
		.from(s.review)
		.where(and(...conditions))
		.orderBy(desc(s.review.createdAt));

	const ids = reviews.map((r) => r.id);
	if (ids.length === 0) return [];

	const images = await db.select().from(s.reviewImage).where(inArray(s.reviewImage.reviewId, ids));

	const imageMap = new Map<number, typeof images>();
	for (const img of images) {
		const list = imageMap.get(img.reviewId) ?? [];
		list.push(img);
		imageMap.set(img.reviewId, list);
	}

	return reviews.map((r) => ({ ...r, images: imageMap.get(r.id) ?? [] }));
}

export async function createReview(input: {
	productId: number;
	userId: string;
	rating: number;
	title?: string;
	body: string;
	orderLineId?: number;
	imageKeys?: string[];
}) {
	if (input.imageKeys && input.imageKeys.length > MAX_REVIEW_IMAGES) {
		throw new Error('Too many images');
	}

	const [created] = await db
		.insert(s.review)
		.values({
			productId: input.productId,
			userId: input.userId,
			rating: input.rating,
			title: input.title,
			body: input.body,
			orderLineId: input.orderLineId,
			status: 'pending'
		})
		.returning();

	if (input.imageKeys?.length) {
		await db.insert(s.reviewImage).values(
			input.imageKeys.map((storageKey) => ({
				reviewId: created.id,
				storageKey
			}))
		);
	}
	return created;
}

export async function moderateReview(reviewId: number, status: ReviewStatus) {
	await db.update(s.review).set({ status }).where(eq(s.review.id, reviewId));
	const [review] = await db.select().from(s.review).where(eq(s.review.id, reviewId));
	if (!review) return;
	await refreshProductRating(review.productId);
}

export async function refreshProductRating(productId: number) {
	const [{ avg, count }] = await db
		.select({
			avg: sql<number>`coalesce(avg(rating)::float,0)`,
			count: sql<number>`count(*)::int`
		})
		.from(s.review)
		.where(and(eq(s.review.productId, productId), eq(s.review.status, 'approved')));

	await db
		.update(s.product)
		.set({ avgRating: avg, reviewCount: count })
		.where(eq(s.product.id, productId));

	const [product] = await db
		.select({ organizationId: s.product.organizationId })
		.from(s.product)
		.where(eq(s.product.id, productId))
		.limit(1);
	if (product) {
		const { refreshOrganizationRating } = await import('#lib/server/organization/index.ts');
		await refreshOrganizationRating(product.organizationId);
	}
}

export async function refreshAllProductRatings() {
	const products = await db.select({ id: s.product.id }).from(s.product);
	for (const p of products) {
		await refreshProductRating(p.id);
	}
	return products.length;
}

export async function listSyndicatedReviews(limit = 6) {
	const reviews = await db
		.select()
		.from(s.review)
		.where(and(eq(s.review.status, 'approved'), sql`${s.review.rating} >= 4`))
		.orderBy(desc(s.review.createdAt))
		.limit(limit);
	if (!reviews.length) return [];

	const productIds = [...new Set(reviews.map((r) => r.productId))];
	const products = await db.select().from(s.product).where(inArray(s.product.id, productIds));
	const productMap = new Map(products.map((p) => [p.id, p]));

	return reviews
		.map((r) => {
			const product = productMap.get(r.productId);
			if (!product?.slug) return null;
			return { review: r, product };
		})
		.filter((row): row is { review: (typeof reviews)[0]; product: (typeof products)[0] } => row !== null);
}

export async function listPendingReviews() {
	return db.select().from(s.review).where(eq(s.review.status, 'pending')).orderBy(desc(s.review.createdAt));
}

export async function setReviewAdminReply(reviewId: number, adminUserId: string, body: string) {
	const trimmed = body.trim();
	if (!trimmed) throw new Error('Reply required');
	await db
		.update(s.review)
		.set({
			adminReplyBody: trimmed,
			adminReplyAt: new Date(),
			adminReplyUserId: adminUserId
		})
		.where(eq(s.review.id, reviewId));
}

export async function markReviewHelpful(reviewId: number, userId: string): Promise<{ helpfulCount: number; voted: boolean }> {
	const [existing] = await db
		.select()
		.from(s.reviewHelpfulVote)
		.where(and(eq(s.reviewHelpfulVote.reviewId, reviewId), eq(s.reviewHelpfulVote.userId, userId)));

	if (existing) {
		const [review] = await db.select().from(s.review).where(eq(s.review.id, reviewId));
		return { helpfulCount: review?.helpfulCount ?? 0, voted: true };
	}

	await db.transaction(async (tx) => {
		await tx.insert(s.reviewHelpfulVote).values({ reviewId, userId });
		await tx
			.update(s.review)
			.set({ helpfulCount: sql`${s.review.helpfulCount} + 1` })
			.where(eq(s.review.id, reviewId));
	});

	const [review] = await db.select().from(s.review).where(eq(s.review.id, reviewId));
	return { helpfulCount: review?.helpfulCount ?? 1, voted: true };
}

export async function listHelpfulVotesForUser(userId: string, reviewIds: number[]) {
	if (reviewIds.length === 0) return new Set<number>();
	const rows = await db
		.select({ reviewId: s.reviewHelpfulVote.reviewId })
		.from(s.reviewHelpfulVote)
		.where(and(eq(s.reviewHelpfulVote.userId, userId), inArray(s.reviewHelpfulVote.reviewId, reviewIds)));
	return new Set(rows.map((r) => r.reviewId));
}

export async function reportReview(reviewId: number, userId: string, reason: string) {
	const trimmed = reason.trim();
	if (trimmed.length < 3) throw new Error('Describe the issue');
	await db.insert(s.reviewReport).values({ reviewId, userId, reason: trimmed });
}

export async function addQuestion(productId: number, userId: string, body: string) {
	const [q] = await db.insert(s.productQuestion).values({ productId, userId, body }).returning();
	return q;
}

export async function addAnswer(questionId: number, userId: string, body: string, isOfficial = false) {
	const [a] = await db
		.insert(s.productAnswer)
		.values({ questionId, userId, body, isOfficial: isOfficial ? 1 : 0 })
		.returning();
	return a;
}

export async function listQuestions(productId: number) {
	const questions = await db
		.select()
		.from(s.productQuestion)
		.where(eq(s.productQuestion.productId, productId))
		.orderBy(desc(s.productQuestion.createdAt));
	if (questions.length === 0) return [];
	const qIds = questions.map((q) => q.id);
	const answers = await db.select().from(s.productAnswer).where(inArray(s.productAnswer.questionId, qIds));
	return questions.map((q) => ({
		...q,
		answers: answers.filter((a) => a.questionId === q.id)
	}));
}