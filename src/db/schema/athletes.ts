// src/db/schema/athletes.ts
import {
  pgTable,
  uuid,
  text,
  date,
  integer,
  boolean,
  timestamp,
  jsonb,
  numeric,
} from "drizzle-orm/pg-core";
import { positionEnum, divisionEnum, dominantHandEnum } from "./shared";

export const athletes = pgTable("athletes", {
  id: uuid("id").primaryKey().defaultRandom(),

  // Identity
  firstName: text("first_name").notNull(),
  lastName: text("last_name").notNull(),
  dateOfBirth: date("date_of_birth").notNull(),
  pronouns: text("pronouns"),
  email: text("email").notNull().unique(),
  phone: text("phone"),

  // Enrollment
  currentSchool: text("current_school").notNull(),
  division: divisionEnum("division").notNull(),
  classYear: integer("class_year").notNull(),
  expectedGradDate: date("expected_grad_date"),
  yearsEligibilityRemaining: integer("years_eligibility_remaining").notNull(),

  // Athletic
  primaryPosition: positionEnum("primary_position").notNull(),
  secondaryPosition: positionEnum("secondary_position"),
  heightInches: integer("height_inches"),
  weightLbs: integer("weight_lbs"),
  wingspanInches: integer("wingspan_inches"),
  dominantHand: dominantHandEnum("dominant_hand"),

  // Performance
  // Shooting percentages stored as decimal fractions (0.000–1.000), not 0–100.
  // Session 2 intake form converts on input.
  ppg: numeric("ppg", { precision: 4, scale: 1 }),
  rpg: numeric("rpg", { precision: 4, scale: 1 }),
  apg: numeric("apg", { precision: 4, scale: 1 }),
  spg: numeric("spg", { precision: 4, scale: 1 }),
  bpg: numeric("bpg", { precision: 4, scale: 1 }),
  fgPct: numeric("fg_pct", { precision: 5, scale: 3 }),
  threePtPct: numeric("three_pt_pct", { precision: 5, scale: 3 }),
  ftPct: numeric("ft_pct", { precision: 5, scale: 3 }),
  statSeason: text("stat_season"),
  statSource: text("stat_source"),

  // Film — jsonb for now; TODO: promote to film_links child table in Session 2
  filmLinks: jsonb("film_links")
    .$type<{ url: string; label: string; season: string }[]>()
    .notNull()
    .default([]),

  // Academic
  cumulativeGpa: numeric("cumulative_gpa", { precision: 3, scale: 2 }),
  satScore: integer("sat_score"),
  actScore: integer("act_score"),
  intendedMajor: text("intended_major"),
  academicPriorities: text("academic_priorities").array().notNull().default([]),

  // Intent
  targetDivisions: divisionEnum("target_divisions").array().notNull().default([]),
  geographicPreferences: text("geographic_preferences").array().notNull().default([]),
  programSizePreference: text("program_size_preference"),
  climateOk: boolean("climate_ok"),
  costSensitivity: text("cost_sensitivity"),

  // Verification — booleans + per-flag timestamps (audit table deferred to Phase 2)
  idVerified: boolean("id_verified").notNull().default(false),
  idVerifiedAt: timestamp("id_verified_at", { withTimezone: true }),
  transcriptVerified: boolean("transcript_verified").notNull().default(false),
  transcriptVerifiedAt: timestamp("transcript_verified_at", { withTimezone: true }),
  filmReviewed: boolean("film_reviewed").notNull().default(false),
  filmReviewedAt: timestamp("film_reviewed_at", { withTimezone: true }),

  intakeCompletedAt: timestamp("intake_completed_at", { withTimezone: true }),

  // Audit
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  // $onUpdate is required — defaultNow() alone only fires on INSERT, not UPDATE
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),
});

export type Athlete = typeof athletes.$inferSelect;
export type NewAthlete = typeof athletes.$inferInsert;
