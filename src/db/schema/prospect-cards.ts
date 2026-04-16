// src/db/schema/prospect-cards.ts
import { pgEnum, pgTable, uuid, text, timestamp, jsonb } from "drizzle-orm/pg-core";
import { athletes } from "./athletes";

export const prospectCardVisibilityEnum = pgEnum("prospect_card_visibility", [
  "draft",
  "active",
  "inactive",
]);

export const prospectCards = pgTable("prospect_cards", {
  id: uuid("id").primaryKey().defaultRandom(),
  athleteId: uuid("athlete_id")
    .notNull()
    .references(() => athletes.id, { onDelete: "cascade" }),
  // Evaluators are modeled later; keep the UUID now without a foreign key target.
  evaluatorId: uuid("evaluator_id").notNull(),

  // Evaluator-authored narrative
  primaryRole: text("primary_role").notNull(),
  impactSummary: text("impact_summary").notNull(),
  filmPatterns: text("film_patterns").notNull(),
  fitIndicators: text("fit_indicators").notNull(),
  seasonContext: text("season_context").array().notNull().default([]),

  // Curated subset of athlete-provided film links
  filmLinks: jsonb("film_links")
    .$type<{ url: string; label: string; season: string }[]>()
    .notNull()
    .default([]),

  // Publication + visibility
  visibility: prospectCardVisibilityEnum("visibility").notNull().default("draft"),
  qaReviewedAt: timestamp("qa_reviewed_at", { withTimezone: true }),
  publishedAt: timestamp("published_at", { withTimezone: true }),

  // Audit
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),
});

export type ProspectCard = typeof prospectCards.$inferSelect;
export type NewProspectCard = typeof prospectCards.$inferInsert;
