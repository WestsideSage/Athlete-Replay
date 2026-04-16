CREATE TABLE "athlete_intake_drafts" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"email" text,
	"current_step" integer DEFAULT 1 NOT NULL,
	"payload" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "programs" ALTER COLUMN "transfer_openness" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "programs" ALTER COLUMN "academic_profile" SET DEFAULT '{"majorsOffered":[]}'::jsonb;