ALTER TABLE "application_scores" ADD COLUMN "criteria_scores" jsonb;--> statement-breakpoint
ALTER TABLE "events" ADD COLUMN "selection_criteria" jsonb;