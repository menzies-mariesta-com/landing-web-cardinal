CREATE TYPE "public"."organization_status" AS ENUM('pending_setup', 'active', 'suspended');
CREATE TYPE "public"."organization_member_role" AS ENUM('owner', 'staff');
CREATE TYPE "public"."partnership_application_status" AS ENUM('draft', 'submitted', 'in_review', 'approved', 'rejected');
CREATE TYPE "public"."partnership_page_block_kind" AS ENUM('hero', 'features', 'faq', 'cta', 'comparison', 'richtext');
CREATE TYPE "public"."seller_fulfillment_status" AS ENUM('placed', 'processing', 'shipped', 'delivered', 'cancelled');
CREATE TYPE "public"."dispute_status" AS ENUM('open', 'seller_replied', 'resolved', 'closed');

CREATE TABLE IF NOT EXISTS "organization" (
	"id" serial PRIMARY KEY NOT NULL,
	"slug" text NOT NULL,
	"display_name" text NOT NULL,
	"description" text,
	"logo_key" text,
	"status" "organization_status" DEFAULT 'pending_setup' NOT NULL,
	"is_platform" boolean DEFAULT false NOT NULL,
	"avg_rating" real DEFAULT 0 NOT NULL,
	"review_count" integer DEFAULT 0 NOT NULL,
	"commission_bps" integer DEFAULT 0 NOT NULL,
	"return_policy" text,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
CREATE UNIQUE INDEX IF NOT EXISTS "organization_slug_idx" ON "organization" ("slug");
CREATE INDEX IF NOT EXISTS "organization_status_idx" ON "organization" ("status");
CREATE INDEX IF NOT EXISTS "organization_platform_idx" ON "organization" ("is_platform");

INSERT INTO "organization" ("slug", "display_name", "status", "is_platform", "description")
SELECT 'cardinal', 'Cardinal', 'active', true, 'Official Cardinal storefront'
WHERE NOT EXISTS (SELECT 1 FROM "organization" WHERE "slug" = 'cardinal');

CREATE TABLE IF NOT EXISTS "organization_member" (
	"id" serial PRIMARY KEY NOT NULL,
	"organization_id" integer NOT NULL REFERENCES "organization"("id") ON DELETE cascade,
	"user_id" text NOT NULL REFERENCES "user"("id") ON DELETE cascade,
	"role" "organization_member_role" NOT NULL,
	"permissions" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);
CREATE UNIQUE INDEX IF NOT EXISTS "organization_member_uq" ON "organization_member" ("organization_id", "user_id");
CREATE INDEX IF NOT EXISTS "organization_member_user_idx" ON "organization_member" ("user_id");
CREATE UNIQUE INDEX IF NOT EXISTS "organization_member_one_owner_per_user" ON "organization_member" ("user_id") WHERE "role" = 'owner';

CREATE TABLE IF NOT EXISTS "partnership_plan" (
	"id" serial PRIMARY KEY NOT NULL,
	"slug" text NOT NULL,
	"name" text NOT NULL,
	"tagline" text,
	"monthly_fee_cents" integer DEFAULT 0 NOT NULL,
	"commission_bps" integer DEFAULT 800 NOT NULL,
	"features" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"sort_order" integer DEFAULT 0 NOT NULL,
	"is_active" boolean DEFAULT true NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);
CREATE UNIQUE INDEX IF NOT EXISTS "partnership_plan_slug_idx" ON "partnership_plan" ("slug");

INSERT INTO "partnership_plan" ("slug", "name", "tagline", "monthly_fee_cents", "commission_bps", "features", "sort_order")
SELECT 'starter', 'Starter', 'List up to 50 SKUs', 0, 1000, '["50 products","Standard support","Cardinal checkout"]'::jsonb, 0
WHERE NOT EXISTS (SELECT 1 FROM "partnership_plan" WHERE "slug" = 'starter');
INSERT INTO "partnership_plan" ("slug", "name", "tagline", "monthly_fee_cents", "commission_bps", "features", "sort_order")
SELECT 'growth', 'Growth', 'Scale your catalog', 2900, 800, '["Unlimited products","Priority review","Seller analytics"]'::jsonb, 1
WHERE NOT EXISTS (SELECT 1 FROM "partnership_plan" WHERE "slug" = 'growth');

CREATE TABLE IF NOT EXISTS "partnership_page_block" (
	"id" serial PRIMARY KEY NOT NULL,
	"kind" "partnership_page_block_kind" NOT NULL,
	"title" text,
	"body" text,
	"payload" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"sort_order" integer DEFAULT 0 NOT NULL,
	"is_active" boolean DEFAULT true NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
CREATE INDEX IF NOT EXISTS "partnership_page_block_sort_idx" ON "partnership_page_block" ("sort_order");

INSERT INTO "partnership_page_block" ("kind", "title", "body", "sort_order")
SELECT 'hero', 'Sell on Cardinal', 'Reach Myanmar shoppers with USD and MMK pricing, Cardinal checkout, and seller tools built for growing brands.', 0
WHERE NOT EXISTS (SELECT 1 FROM "partnership_page_block" WHERE "kind" = 'hero');

CREATE TABLE IF NOT EXISTS "partnership_application" (
	"id" serial PRIMARY KEY NOT NULL,
	"user_id" text NOT NULL REFERENCES "user"("id") ON DELETE cascade,
	"plan_id" integer REFERENCES "partnership_plan"("id") ON DELETE set null,
	"status" "partnership_application_status" DEFAULT 'draft' NOT NULL,
	"business_name" text,
	"contact_phone" text,
	"intended_categories" text,
	"payout_notes" text,
	"applicant_notes" text,
	"reviewer_user_id" text REFERENCES "user"("id") ON DELETE set null,
	"review_notes" text,
	"organization_id" integer REFERENCES "organization"("id") ON DELETE set null,
	"submitted_at" timestamp,
	"reviewed_at" timestamp,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
CREATE INDEX IF NOT EXISTS "partnership_application_user_idx" ON "partnership_application" ("user_id");
CREATE INDEX IF NOT EXISTS "partnership_application_status_idx" ON "partnership_application" ("status");

CREATE TABLE IF NOT EXISTS "organization_invite" (
	"id" serial PRIMARY KEY NOT NULL,
	"organization_id" integer NOT NULL REFERENCES "organization"("id") ON DELETE cascade,
	"email" text NOT NULL,
	"token" text NOT NULL,
	"permissions" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"invited_by_user_id" text NOT NULL REFERENCES "user"("id") ON DELETE cascade,
	"expires_at" timestamp NOT NULL,
	"accepted_at" timestamp,
	"created_at" timestamp DEFAULT now() NOT NULL
);
CREATE UNIQUE INDEX IF NOT EXISTS "organization_invite_token_idx" ON "organization_invite" ("token");
CREATE INDEX IF NOT EXISTS "organization_invite_email_idx" ON "organization_invite" ("email");

ALTER TABLE "product" ADD COLUMN IF NOT EXISTS "organization_id" integer;
UPDATE "product" SET "organization_id" = (SELECT "id" FROM "organization" WHERE "slug" = 'cardinal' LIMIT 1)
WHERE "organization_id" IS NULL;
ALTER TABLE "product" ALTER COLUMN "organization_id" SET NOT NULL;
ALTER TABLE "product" ADD CONSTRAINT "product_organization_id_organization_id_fk" FOREIGN KEY ("organization_id") REFERENCES "organization"("id") ON DELETE restrict ON UPDATE no action;
CREATE INDEX IF NOT EXISTS "product_organization_idx" ON "product" ("organization_id");

ALTER TABLE "order_line" ADD COLUMN IF NOT EXISTS "organization_id" integer;
UPDATE "order_line" ol SET "organization_id" = p."organization_id"
FROM "product_variant" pv
INNER JOIN "product" p ON p."id" = pv."product_id"
WHERE ol."variant_id" = pv."id" AND ol."organization_id" IS NULL;
UPDATE "order_line" SET "organization_id" = (SELECT "id" FROM "organization" WHERE "slug" = 'cardinal' LIMIT 1)
WHERE "organization_id" IS NULL;
ALTER TABLE "order_line" ALTER COLUMN "organization_id" SET NOT NULL;
ALTER TABLE "order_line" ADD CONSTRAINT "order_line_organization_id_organization_id_fk" FOREIGN KEY ("organization_id") REFERENCES "organization"("id") ON DELETE restrict ON UPDATE no action;

CREATE TABLE IF NOT EXISTS "seller_fulfillment" (
	"id" serial PRIMARY KEY NOT NULL,
	"order_id" integer NOT NULL REFERENCES "order"("id") ON DELETE cascade,
	"organization_id" integer NOT NULL REFERENCES "organization"("id") ON DELETE restrict,
	"status" "seller_fulfillment_status" DEFAULT 'placed' NOT NULL,
	"subtotal_cents" integer NOT NULL,
	"shipping_cents" integer DEFAULT 0 NOT NULL,
	"commission_cents" integer DEFAULT 0 NOT NULL,
	"payout_cents" integer DEFAULT 0 NOT NULL,
	"currency" text DEFAULT 'MMK' NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);
CREATE INDEX IF NOT EXISTS "seller_fulfillment_order_idx" ON "seller_fulfillment" ("order_id");
CREATE INDEX IF NOT EXISTS "seller_fulfillment_org_idx" ON "seller_fulfillment" ("organization_id");

CREATE TABLE IF NOT EXISTS "payout_ledger_entry" (
	"id" serial PRIMARY KEY NOT NULL,
	"organization_id" integer NOT NULL REFERENCES "organization"("id") ON DELETE cascade,
	"seller_fulfillment_id" integer REFERENCES "seller_fulfillment"("id") ON DELETE set null,
	"amount_cents" integer NOT NULL,
	"currency" text DEFAULT 'MMK' NOT NULL,
	"note" text,
	"created_at" timestamp DEFAULT now() NOT NULL
);
CREATE INDEX IF NOT EXISTS "payout_ledger_org_idx" ON "payout_ledger_entry" ("organization_id");

CREATE TABLE IF NOT EXISTS "organization_dispute" (
	"id" serial PRIMARY KEY NOT NULL,
	"order_id" integer NOT NULL REFERENCES "order"("id") ON DELETE cascade,
	"order_line_id" integer REFERENCES "order_line"("id") ON DELETE set null,
	"organization_id" integer NOT NULL REFERENCES "organization"("id") ON DELETE cascade,
	"opened_by_user_id" text NOT NULL REFERENCES "user"("id") ON DELETE cascade,
	"status" "dispute_status" DEFAULT 'open' NOT NULL,
	"subject" text NOT NULL,
	"body" text NOT NULL,
	"seller_reply" text,
	"resolved_at" timestamp,
	"created_at" timestamp DEFAULT now() NOT NULL
);
CREATE INDEX IF NOT EXISTS "organization_dispute_order_idx" ON "organization_dispute" ("order_id");
CREATE INDEX IF NOT EXISTS "organization_dispute_org_idx" ON "organization_dispute" ("organization_id");