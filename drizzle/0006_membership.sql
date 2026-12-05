CREATE TYPE "public"."membership_interval" AS ENUM('month', 'year');
CREATE TYPE "public"."membership_status" AS ENUM('trialing', 'active', 'past_due', 'canceled', 'expired');
CREATE TYPE "public"."membership_provider" AS ENUM('stripe', 'manual');

CREATE TABLE IF NOT EXISTS "membership_plan" (
	"id" serial PRIMARY KEY NOT NULL,
	"slug" text NOT NULL,
	"name" text NOT NULL,
	"tagline" text,
	"benefits" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"percent_off_bps" integer DEFAULT 500 NOT NULL,
	"free_shipping" boolean DEFAULT false NOT NULL,
	"max_discount_cents" integer,
	"sort_order" integer DEFAULT 0 NOT NULL,
	"highlight" boolean DEFAULT false NOT NULL,
	"is_active" boolean DEFAULT true NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);
CREATE UNIQUE INDEX IF NOT EXISTS "membership_plan_slug_idx" ON "membership_plan" ("slug");

INSERT INTO "membership_plan" ("slug", "name", "tagline", "benefits", "percent_off_bps", "free_shipping", "sort_order", "highlight")
SELECT 'plus', 'Cardinal Plus', 'Member pricing on every order', '["5% off eligible catalog items","Member savings at checkout","Cancel anytime"]'::jsonb, 500, false, 0, true
WHERE NOT EXISTS (SELECT 1 FROM "membership_plan" WHERE "slug" = 'plus');

CREATE TABLE IF NOT EXISTS "membership_plan_price" (
	"id" serial PRIMARY KEY NOT NULL,
	"plan_id" integer NOT NULL REFERENCES "membership_plan"("id") ON DELETE cascade,
	"interval" "membership_interval" NOT NULL,
	"amount_cents" integer NOT NULL,
	"currency" text DEFAULT 'USD' NOT NULL,
	"stripe_price_id" text,
	"is_active" boolean DEFAULT true NOT NULL
);
CREATE UNIQUE INDEX IF NOT EXISTS "membership_plan_price_uq" ON "membership_plan_price" ("plan_id", "interval");

INSERT INTO "membership_plan_price" ("plan_id", "interval", "amount_cents", "currency")
SELECT p.id, 'month', 499, 'USD' FROM "membership_plan" p WHERE p.slug = 'plus'
AND NOT EXISTS (SELECT 1 FROM "membership_plan_price" mp WHERE mp.plan_id = p.id AND mp.interval = 'month');

INSERT INTO "membership_plan_price" ("plan_id", "interval", "amount_cents", "currency")
SELECT p.id, 'year', 4990, 'USD' FROM "membership_plan" p WHERE p.slug = 'plus'
AND NOT EXISTS (SELECT 1 FROM "membership_plan_price" mp WHERE mp.plan_id = p.id AND mp.interval = 'year');

CREATE TABLE IF NOT EXISTS "membership_subscription" (
	"id" serial PRIMARY KEY NOT NULL,
	"user_id" text NOT NULL REFERENCES "user"("id") ON DELETE cascade,
	"plan_id" integer NOT NULL REFERENCES "membership_plan"("id") ON DELETE restrict,
	"price_id" integer NOT NULL REFERENCES "membership_plan_price"("id") ON DELETE restrict,
	"status" "membership_status" DEFAULT 'active' NOT NULL,
	"provider" "membership_provider" DEFAULT 'manual' NOT NULL,
	"current_period_start" timestamp NOT NULL,
	"current_period_end" timestamp NOT NULL,
	"cancel_at_period_end" boolean DEFAULT false NOT NULL,
	"stripe_customer_id" text,
	"stripe_subscription_id" text,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
CREATE INDEX IF NOT EXISTS "membership_subscription_user_idx" ON "membership_subscription" ("user_id");
CREATE UNIQUE INDEX IF NOT EXISTS "membership_subscription_stripe_sub_idx" ON "membership_subscription" ("stripe_subscription_id");

CREATE TABLE IF NOT EXISTS "membership_event" (
	"id" serial PRIMARY KEY NOT NULL,
	"external_event_id" text NOT NULL,
	"kind" text NOT NULL,
	"payload" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"subscription_id" integer REFERENCES "membership_subscription"("id") ON DELETE set null,
	"created_at" timestamp DEFAULT now() NOT NULL
);
CREATE UNIQUE INDEX IF NOT EXISTS "membership_event_external_idx" ON "membership_event" ("external_event_id");