import { db } from '#lib/server/db/index.ts';
import * as s from '#lib/server/db/schema';
import { asc, eq } from 'drizzle-orm';
import { parseDashboardPermissions } from '#lib/domain/seller-plan.ts';

export async function listAllPartnershipPlansForAdmin() {
	return db.select().from(s.partnershipPlan).orderBy(asc(s.partnershipPlan.sortOrder));
}

export type SavePartnershipPlanInput = {
	id?: number;
	slug: string;
	name: string;
	tagline?: string | null;
	monthlyFeeCents: number;
	commissionBps: number;
	features: string[];
	dashboardPermissions: string[];
	sortOrder?: number;
	isActive?: boolean;
};

export async function savePartnershipPlan(input: SavePartnershipPlanInput) {
	const dashboardPermissions = parseDashboardPermissions(input.dashboardPermissions);
	const payload = {
		slug: input.slug.trim(),
		name: input.name.trim(),
		tagline: input.tagline?.trim() || null,
		monthlyFeeCents: Math.max(0, Math.floor(input.monthlyFeeCents)),
		commissionBps: Math.max(0, Math.floor(input.commissionBps)),
		features: input.features,
		dashboardPermissions,
		sortOrder: input.sortOrder ?? 0,
		isActive: input.isActive ?? true
	};

	if (input.id) {
		const [updated] = await db
			.update(s.partnershipPlan)
			.set(payload)
			.where(eq(s.partnershipPlan.id, input.id))
			.returning();
		return updated;
	}

	const [created] = await db.insert(s.partnershipPlan).values(payload).returning();
	return created;
}