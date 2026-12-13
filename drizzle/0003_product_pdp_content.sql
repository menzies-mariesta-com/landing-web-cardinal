ALTER TABLE "product" ADD COLUMN IF NOT EXISTS "highlights" jsonb DEFAULT '[]'::jsonb NOT NULL;
ALTER TABLE "product" ADD COLUMN IF NOT EXISTS "spec_sections" jsonb DEFAULT '[]'::jsonb NOT NULL;
ALTER TABLE "product" ADD COLUMN IF NOT EXISTS "box_contents" text;