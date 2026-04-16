CREATE TYPE "public"."transfer_openness" AS ENUM('yes', 'selective', 'no');--> statement-breakpoint
CREATE TYPE "public"."recruiting_status" AS ENUM('active', 'not_recruiting');--> statement-breakpoint
CREATE TYPE "public"."prospect_card_visibility" AS ENUM('draft', 'active', 'inactive');--> statement-breakpoint
CREATE TYPE "public"."outreach_status" AS ENUM('not_sent', 'drafted', 'sent', 'responded', 'passed');--> statement-breakpoint

ALTER TABLE "programs" RENAME COLUMN "division" TO "level";--> statement-breakpoint
ALTER TABLE "programs" ALTER COLUMN "level" TYPE text USING "level"::text;--> statement-breakpoint
ALTER TABLE "programs" ADD COLUMN "region" text;--> statement-breakpoint
ALTER TABLE "programs" ADD COLUMN "transfer_openness" "transfer_openness" DEFAULT 'selective' NOT NULL;--> statement-breakpoint
ALTER TABLE "programs" ADD COLUMN "recruiting_status" "recruiting_status" DEFAULT 'active' NOT NULL;--> statement-breakpoint
ALTER TABLE "programs" ADD COLUMN "program_identity" varchar(250);--> statement-breakpoint
ALTER TABLE "programs" ADD COLUMN "program_values" varchar(150);--> statement-breakpoint
ALTER TABLE "programs" ADD COLUMN "player_types" varchar(200);--> statement-breakpoint
ALTER TABLE "programs" ADD COLUMN "roles_needed" varchar(200);--> statement-breakpoint
ALTER TABLE "programs" ADD COLUMN "recruit_notes" varchar(250);--> statement-breakpoint
ALTER TABLE "programs" DROP COLUMN "positions_needed";--> statement-breakpoint
ALTER TABLE "programs" DROP COLUMN "play_style";--> statement-breakpoint

CREATE TABLE "prospect_cards" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"athlete_id" uuid NOT NULL,
	"evaluator_id" uuid NOT NULL,
	"primary_role" text NOT NULL,
	"impact_summary" text NOT NULL,
	"film_patterns" text NOT NULL,
	"fit_indicators" text NOT NULL,
	"season_context" text[] DEFAULT '{}' NOT NULL,
	"film_links" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"visibility" "prospect_card_visibility" DEFAULT 'draft' NOT NULL,
	"qa_reviewed_at" timestamp with time zone,
	"published_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "prospect_cards_athlete_id_athletes_id_fk"
		FOREIGN KEY ("athlete_id") REFERENCES "public"."athletes"("id") ON DELETE cascade ON UPDATE no action
);--> statement-breakpoint

CREATE TABLE "outreach_records" (
	"athlete_id" uuid NOT NULL,
	"program_id" uuid NOT NULL,
	"fit_reasons" text[] DEFAULT '{}' NOT NULL,
	"outreach_status" "outreach_status" DEFAULT 'not_sent' NOT NULL,
	"notes" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "outreach_records_athlete_id_program_id_pk" PRIMARY KEY("athlete_id","program_id"),
	CONSTRAINT "outreach_records_athlete_id_athletes_id_fk"
		FOREIGN KEY ("athlete_id") REFERENCES "public"."athletes"("id") ON DELETE cascade ON UPDATE no action,
	CONSTRAINT "outreach_records_program_id_programs_id_fk"
		FOREIGN KEY ("program_id") REFERENCES "public"."programs"("id") ON DELETE cascade ON UPDATE no action
);--> statement-breakpoint
