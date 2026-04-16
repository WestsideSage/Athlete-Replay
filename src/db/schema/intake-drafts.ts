import { pgTable, uuid, text, integer, timestamp, jsonb } from "drizzle-orm/pg-core";

export type IntakeDraftPayload = {
  firstName?: string;
  lastName?: string;
  email?: string;
  dateOfBirth?: string;
  pronouns?: string;
  phone?: string;
  currentSchool?: string;
  division?: "D1" | "D2" | "D3" | "NAIA";
  classYear?: string;
  yearsEligibilityRemaining?: string;
  primaryPosition?: "PG" | "SG" | "SF" | "PF" | "C";
  secondaryPosition?: "PG" | "SG" | "SF" | "PF" | "C";
  filmLinks?: { url: string; label: string; season: string }[];
  targetDivisions?: ("D1" | "D2" | "D3" | "NAIA")[];
  geographicPreferences?: string[];
  intendedMajor?: string;
  academicPriorities?: string[];
};

export const intakeDrafts = pgTable("athlete_intake_drafts", {
  id: uuid("id").primaryKey().defaultRandom(),
  email: text("email"),
  currentStep: integer("current_step").notNull().default(1),
  payload: jsonb("payload").$type<IntakeDraftPayload>().notNull().default({}),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),
});

export type IntakeDraft = typeof intakeDrafts.$inferSelect;
export type NewIntakeDraft = typeof intakeDrafts.$inferInsert;
