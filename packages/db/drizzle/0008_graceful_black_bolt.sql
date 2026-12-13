CREATE TABLE "payroll_ledger" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"event_id" uuid NOT NULL,
	"user_id" uuid NOT NULL,
	"training_id" uuid,
	"kind" text NOT NULL,
	"role" "event_role",
	"minutes" integer DEFAULT 0 NOT NULL,
	"rate_minor" integer,
	"amount_minor" integer NOT NULL,
	"reason" text,
	"created_by" uuid NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "ledger_kind_chk" CHECK ("payroll_ledger"."kind" in ('accrual', 'correction', 'payment')),
	CONSTRAINT "ledger_shape_chk" CHECK (("payroll_ledger"."kind" = 'payment' and "payroll_ledger"."amount_minor" < 0 and "payroll_ledger"."training_id" is null)
    or ("payroll_ledger"."kind" in ('accrual', 'correction') and "payroll_ledger"."training_id" is not null and "payroll_ledger"."rate_minor" is not null)),
	CONSTRAINT "ledger_correction_reason_chk" CHECK ("payroll_ledger"."kind" <> 'correction' or length("payroll_ledger"."reason") >= 5)
);
--> statement-breakpoint
CREATE TABLE "payroll_tariffs" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"event_id" uuid NOT NULL,
	"role" "event_role" NOT NULL,
	"rate_minor" integer NOT NULL,
	"created_by" uuid,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "tariff_role_chk" CHECK ("payroll_tariffs"."role" in ('trainer', 'assistant_trainer')),
	CONSTRAINT "tariff_rate_chk" CHECK ("payroll_tariffs"."rate_minor" >= 0)
);
--> statement-breakpoint
ALTER TABLE "payroll_ledger" ADD CONSTRAINT "payroll_ledger_event_id_events_id_fk" FOREIGN KEY ("event_id") REFERENCES "public"."events"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "payroll_ledger" ADD CONSTRAINT "payroll_ledger_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "payroll_ledger" ADD CONSTRAINT "payroll_ledger_training_id_trainings_id_fk" FOREIGN KEY ("training_id") REFERENCES "public"."trainings"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "payroll_ledger" ADD CONSTRAINT "payroll_ledger_created_by_users_id_fk" FOREIGN KEY ("created_by") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "payroll_tariffs" ADD CONSTRAINT "payroll_tariffs_event_id_events_id_fk" FOREIGN KEY ("event_id") REFERENCES "public"."events"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "payroll_tariffs" ADD CONSTRAINT "payroll_tariffs_created_by_users_id_fk" FOREIGN KEY ("created_by") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "ledger_one_accrual_uk" ON "payroll_ledger" USING btree ("training_id","user_id") WHERE "payroll_ledger"."kind" = 'accrual';--> statement-breakpoint
CREATE INDEX "ledger_event_user_idx" ON "payroll_ledger" USING btree ("event_id","user_id","created_at");--> statement-breakpoint
CREATE INDEX "tariff_event_role_idx" ON "payroll_tariffs" USING btree ("event_id","role","created_at");