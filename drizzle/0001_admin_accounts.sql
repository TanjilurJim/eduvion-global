ALTER TABLE "refresh_tokens" ADD COLUMN "mimic_user_id" uuid;--> statement-breakpoint
ALTER TABLE "refresh_tokens" ADD COLUMN "mimic_token_version" integer;--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "added_by_id" uuid;--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "added_by_name" varchar(160);