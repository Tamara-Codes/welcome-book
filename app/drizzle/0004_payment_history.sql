ALTER TABLE "property" ADD COLUMN "payment_ids" text[] DEFAULT '{}'::text[] NOT NULL;--> statement-breakpoint
UPDATE "property" SET "payment_ids" = array["last_payment_id"] WHERE "last_payment_id" IS NOT NULL;
