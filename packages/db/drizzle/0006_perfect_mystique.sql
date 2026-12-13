ALTER TYPE "public"."application_status" ADD VALUE 'confirmed' BEFORE 'waitlisted';--> statement-breakpoint
ALTER TYPE "public"."application_status" ADD VALUE 'declined' BEFORE 'waitlisted';--> statement-breakpoint
CREATE TABLE "admission_invitations" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"application_id" uuid NOT NULL,
	"token_hash" text NOT NULL,
	"expires_at" timestamp with time zone NOT NULL,
	"used_at" timestamp with time zone,
	"response" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "admission_invitations_application_id_unique" UNIQUE("application_id"),
	CONSTRAINT "admission_invitations_token_hash_unique" UNIQUE("token_hash"),
	CONSTRAINT "invitation_response_chk" CHECK ("admission_invitations"."response" is null or "admission_invitations"."response" in ('confirmed', 'declined'))
);
--> statement-breakpoint
ALTER TABLE "admission_invitations" ADD CONSTRAINT "admission_invitations_application_id_applications_id_fk" FOREIGN KEY ("application_id") REFERENCES "public"."applications"("id") ON DELETE no action ON UPDATE no action;