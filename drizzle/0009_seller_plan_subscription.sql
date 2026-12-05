ALTER TABLE "partnership_plan"
ADD COLUMN IF NOT EXISTS "dashboard_permissions" jsonb DEFAULT '[]'::jsonb NOT NULL;

UPDATE "partnership_plan"
SET "dashboard_permissions" = '["dashboard:view","products:view","products:create","products:adjust_stock","orders:view","orders:ship","settings:view"]'::jsonb
WHERE "slug" = 'starter' AND ("dashboard_permissions" IS NULL OR "dashboard_permissions" = '[]'::jsonb);

UPDATE "partnership_plan"
SET "dashboard_permissions" = '["dashboard:view","products:view","products:create","products:adjust_stock","orders:view","orders:ship","payouts:view","settings:view","settings:save","team:view","team:invite","disputes:view","disputes:reply"]'::jsonb
WHERE "slug" = 'growth' AND ("dashboard_permissions" IS NULL OR "dashboard_permissions" = '[]'::jsonb);

CREATE TABLE IF NOT EXISTS "partnership_subscription" (
	"id" serial PRIMARY KEY NOT NULL,
	"organization_id" integer NOT NULL REFERENCES "organization"("id") ON DELETE CASCADE,
	"plan_id" integer NOT NULL REFERENCES "partnership_plan"("id") ON DELETE RESTRICT,
	"status" membership_status DEFAULT 'active' NOT NULL,
	"provider" membership_provider DEFAULT 'manual' NOT NULL,
	"current_period_start" timestamp NOT NULL,
	"current_period_end" timestamp NOT NULL,
	"stripe_customer_id" text,
	"stripe_subscription_id" text,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);

CREATE UNIQUE INDEX IF NOT EXISTS "partnership_subscription_org_idx" ON "partnership_subscription" ("organization_id");
CREATE UNIQUE INDEX IF NOT EXISTS "partnership_subscription_stripe_sub_idx" ON "partnership_subscription" ("stripe_subscription_id");