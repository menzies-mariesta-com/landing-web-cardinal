import { db } from '#lib/server/db/index.ts';
import * as s from '#lib/server/db/schema';
import { and, asc, desc, eq } from 'drizzle-orm';
import {
	canTransitionApplication,
	parsePartnershipApplicationStatus,
	type PartnershipApplicationStatus
} from '#lib/domain/marketplace.ts';
import { createOrganizationForOwner } from '#lib/server/organization/index.ts';
import {
	partnershipApprovalUrls,
	sendPartnershipApprovedEmail
} from '#lib/server/email/partnership-approval-mail.ts';
import { ensurePartnershipSubscriptionOnApproval } from '#lib/server/partnership/subscription.ts';

export async function listActivePartnershipPlans() {
	return db
		.select()
		.from(s.partnershipPlan)
		.where(eq(s.partnershipPlan.isActive, true))
		.orderBy(asc(s.partnershipPlan.sortOrder));
}

export async function listPartnershipPageBlocks() {
	return db
		.select()
		.from(s.partnershipPageBlock)
		.where(eq(s.partnershipPageBlock.isActive, true))
		.orderBy(asc(s.partnershipPageBlock.sortOrder));
}

export async function getOrCreateDraftApplication(userId: string) {
	const [existing] = await db
		.select()
		.from(s.partnershipApplication)
		.where(
			and(
				eq(s.partnershipApplication.userId, userId),
				eq(s.partnershipApplication.status, 'draft')
			)
		)
		.limit(1);
	if (existing) return existing;
	const [created] = await db
		.insert(s.partnershipApplication)
		.values({ userId, status: 'draft' })
		.returning();
	return created;
}

export async function getLatestApplicationForUser(userId: string) {
	const [row] = await db
		.select()
		.from(s.partnershipApplication)
		.where(eq(s.partnershipApplication.userId, userId))
		.orderBy(desc(s.partnershipApplication.updatedAt))
		.limit(1);
	return row ?? null;
}

export async function updateDraftApplication(
	applicationId: number,
	userId: string,
	patch: {
		planId?: number | null;
		businessName?: string;
		contactPhone?: string;
		intendedCategories?: string;
		payoutNotes?: string;
		applicantNotes?: string;
	}
) {
	const [app] = await db
		.select()
		.from(s.partnershipApplication)
		.where(eq(s.partnershipApplication.id, applicationId))
		.limit(1);
	if (!app || app.userId !== userId || app.status !== 'draft') {
		throw new Error('Application not editable');
	}
	const [updated] = await db
		.update(s.partnershipApplication)
		.set({ ...patch, updatedAt: new Date() })
		.where(eq(s.partnershipApplication.id, applicationId))
		.returning();
	return updated;
}

export async function submitApplication(applicationId: number, userId: string) {
	const [app] = await db
		.select()
		.from(s.partnershipApplication)
		.where(eq(s.partnershipApplication.id, applicationId))
		.limit(1);
	if (!app || app.userId !== userId) throw new Error('Application not found');
	const status = parsePartnershipApplicationStatus(app.status);
	if (!canTransitionApplication(status, 'submitted')) throw new Error('Cannot submit this application');
	if (!app.businessName?.trim()) throw new Error('Business name is required');
	if (!app.planId) throw new Error('Select a seller plan before submitting');
	const [updated] = await db
		.update(s.partnershipApplication)
		.set({
			status: 'in_review',
			submittedAt: new Date(),
			updatedAt: new Date()
		})
		.where(eq(s.partnershipApplication.id, applicationId))
		.returning();
	return updated;
}

export async function listApplicationsForAdmin(status?: PartnershipApplicationStatus) {
	const q = db.select().from(s.partnershipApplication).orderBy(desc(s.partnershipApplication.updatedAt));
	if (status) {
		return db
			.select()
			.from(s.partnershipApplication)
			.where(eq(s.partnershipApplication.status, status))
			.orderBy(desc(s.partnershipApplication.updatedAt))
			.limit(200);
	}
	return q.limit(200);
}

export async function reviewApplication(input: {
	applicationId: number;
	reviewerUserId: string;
	approve: boolean;
	reviewNotes?: string;
}) {
	const [app] = await db
		.select()
		.from(s.partnershipApplication)
		.where(eq(s.partnershipApplication.id, input.applicationId))
		.limit(1);
	if (!app) throw new Error('Application not found');
	const status = parsePartnershipApplicationStatus(app.status);
	const next: PartnershipApplicationStatus = input.approve ? 'approved' : 'rejected';
	if (!canTransitionApplication(status === 'submitted' ? 'in_review' : status, next)) {
		if (status !== 'in_review' && status !== 'submitted') throw new Error('Application not reviewable');
	}
	let organizationId = app.organizationId;
	if (input.approve) {
		if (!app.planId) throw new Error('Application must include a seller plan before approval');
		if (!organizationId) {
			const org = await createOrganizationForOwner({
				userId: app.userId,
				displayName: app.businessName?.trim() || 'New shop',
				status: 'pending_setup'
			});
			organizationId = org.id;
		}
	}
	await db
		.update(s.partnershipApplication)
		.set({
			status: next,
			reviewerUserId: input.reviewerUserId,
			reviewNotes: input.reviewNotes ?? null,
			organizationId,
			reviewedAt: new Date(),
			updatedAt: new Date()
		})
		.where(eq(s.partnershipApplication.id, input.applicationId));

	if (input.approve && organizationId) {
		await ensurePartnershipSubscriptionOnApproval({
			organizationId,
			planId: app.planId
		});
	}

	if (input.approve) {
		const [applicant] = await db
			.select({ email: s.user.email })
			.from(s.user)
			.where(eq(s.user.id, app.userId))
			.limit(1);
		if (applicant?.email) {
			const urls = partnershipApprovalUrls();
			try {
				await sendPartnershipApprovedEmail({
					email: applicant.email,
					businessName: app.businessName?.trim() || 'Your shop',
					...urls
				});
			} catch (e) {
				// eslint-disable-next-line no-console -- approval must not roll back if email provider is down
				console.error('Partnership approval email failed:', e);
			}
		}
	}

	return organizationId;
}