import { index, integer, jsonb, pgTable, serial, text, timestamp, uniqueIndex } from 'drizzle-orm/pg-core';
import type { InferInsertModel } from 'drizzle-orm';
import { user } from '../auth.schema.ts';

export const staffGroup = pgTable(
	'staff_group',
	{
		id: serial('id').primaryKey(),
		slug: text('slug').notNull().unique(),
		name: text('name').notNull(),
		description: text('description'),
		isSystem: integer('is_system').default(0).notNull(),
		createdAt: timestamp('created_at').defaultNow().notNull()
	},
	(t) => [index('staff_group_slug_idx').on(t.slug)]
);

export const staffGroupPermission = pgTable(
	'staff_group_permission',
	{
		id: serial('id').primaryKey(),
		groupId: integer('group_id')
			.notNull()
			.references(() => staffGroup.id, { onDelete: 'cascade' }),
		permission: text('permission').notNull()
	},
	(t) => [uniqueIndex('staff_group_permission_uq').on(t.groupId, t.permission)]
);

export const staffGroupMember = pgTable(
	'staff_group_member',
	{
		id: serial('id').primaryKey(),
		groupId: integer('group_id')
			.notNull()
			.references(() => staffGroup.id, { onDelete: 'cascade' }),
		userId: text('user_id')
			.notNull()
			.references(() => user.id, { onDelete: 'cascade' }),
		assignedAt: timestamp('assigned_at').defaultNow().notNull()
	},
	(t) => [uniqueIndex('staff_group_member_uq').on(t.groupId, t.userId), index('staff_group_member_user_idx').on(t.userId)]
);

export const teamInvite = pgTable(
	'team_invite',
	{
		id: serial('id').primaryKey(),
		email: text('email').notNull(),
		tokenHash: text('token_hash').notNull().unique(),
		invitedByUserId: text('invited_by_user_id')
			.notNull()
			.references(() => user.id, { onDelete: 'cascade' }),
		groupIds: jsonb('group_ids').$type<number[]>().notNull(),
		message: text('message'),
		expiresAt: timestamp('expires_at').notNull(),
		acceptedAt: timestamp('accepted_at'),
		revokedAt: timestamp('revoked_at'),
		acceptedByUserId: text('accepted_by_user_id').references(() => user.id, { onDelete: 'set null' }),
		createdAt: timestamp('created_at').defaultNow().notNull()
	},
	(t) => [
		index('team_invite_email_idx').on(t.email),
		index('team_invite_expires_idx').on(t.expiresAt)
	]
);

export const adminAuditLog = pgTable(
	'admin_audit_log',
	{
		id: serial('id').primaryKey(),
		actorUserId: text('actor_user_id').references(() => user.id, { onDelete: 'set null' }),
		action: text('action').notNull(),
		resource: text('resource').notNull(),
		resourceId: text('resource_id'),
		detail: jsonb('detail').$type<Record<string, unknown>>(),
		createdAt: timestamp('created_at').defaultNow().notNull()
	},
	(t) => [index('admin_audit_created_idx').on(t.createdAt), index('admin_audit_resource_idx').on(t.resource)]
);

export type AdminAuditInsert = InferInsertModel<typeof adminAuditLog>;

export const importApiKey = pgTable(
	'import_api_key',
	{
		id: serial('id').primaryKey(),
		name: text('name').notNull(),
		keyPrefix: text('key_prefix').notNull(),
		keyHash: text('key_hash').notNull().unique(),
		createdByUserId: text('created_by_user_id').references(() => user.id, { onDelete: 'set null' }),
		createdAt: timestamp('created_at').defaultNow().notNull(),
		lastUsedAt: timestamp('last_used_at'),
		revokedAt: timestamp('revoked_at')
	},
	(t) => [index('import_api_key_prefix_idx').on(t.keyPrefix)]
);