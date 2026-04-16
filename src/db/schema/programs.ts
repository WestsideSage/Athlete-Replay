// src/db/schema/programs.ts
import {
  pgEnum,
  pgTable,
  uuid,
  text,
  integer,
  timestamp,
  jsonb,
  varchar,
} from "drizzle-orm/pg-core";

export const transferOpennessEnum = pgEnum("transfer_openness", ["yes", "selective", "no"]);
export const recruitingStatusEnum = pgEnum("recruiting_status", ["active", "not_recruiting"]);

export const programs = pgTable("programs", {
  id: uuid("id").primaryKey().defaultRandom(),

  schoolName: text("school_name").notNull(),
  level: text("level").notNull(),
  conference: text("conference"),
  location: text("location").notNull(),
  region: text("region"),

  headCoach: text("head_coach"),
  recruitingCoordinator: text("recruiting_coordinator"),

  // Structured hard filters
  transferOpenness: transferOpennessEnum("transfer_openness").notNull(),
  recruitingStatus: recruitingStatusEnum("recruiting_status").notNull().default("active"),
  openScholarships: integer("open_scholarships"),
  walkOnSpots: integer("walk_on_spots"),
  classYearsRecruiting: integer("class_years_recruiting").array().notNull().default([]),

  // Searchable free-text fields with caps from the revised MVP spec
  programIdentity: varchar("program_identity", { length: 250 }),
  programValues: varchar("program_values", { length: 150 }),
  playerTypes: varchar("player_types", { length: 200 }),
  rolesNeeded: varchar("roles_needed", { length: 200 }),
  recruitNotes: varchar("recruit_notes", { length: 250 }),

  // Academic profile
  academicProfile: jsonb("academic_profile")
    .$type<{ avgGpa?: number; avgTestScore?: number; majorsOffered: string[] }>()
    .notNull()
    .default({ majorsOffered: [] }),

  // Verification (Phase 3 per the revised MVP spec)
  verifiedCoachEmails: text("verified_coach_emails").array().notNull().default([]),
  verifiedAt: timestamp("verified_at", { withTimezone: true }),

  // Audit
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),
});

export type Program = typeof programs.$inferSelect;
export type NewProgram = typeof programs.$inferInsert;
