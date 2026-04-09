// src/db/schema/programs.ts
import { pgTable, uuid, text, integer, timestamp, jsonb } from "drizzle-orm/pg-core";
import { positionEnum, divisionEnum } from "./shared";

export const programs = pgTable("programs", {
  id: uuid("id").primaryKey().defaultRandom(),

  schoolName: text("school_name").notNull(),
  division: divisionEnum("division").notNull(),
  conference: text("conference"),
  location: text("location").notNull(),

  headCoach: text("head_coach"),
  recruitingCoordinator: text("recruiting_coordinator"),

  // Roster needs
  openScholarships: integer("open_scholarships"),
  walkOnSpots: integer("walk_on_spots"),
  positionsNeeded: positionEnum("positions_needed").array().notNull().default([]),
  classYearsRecruiting: integer("class_years_recruiting").array().notNull().default([]),

  // Style / fit signals
  playStyle: text("play_style").array().notNull().default([]),

  // Academic profile
  academicProfile: jsonb("academic_profile")
    .$type<{ avgGpa?: number; avgTestScore?: number; majorsOffered: string[] }>()
    .notNull()
    .default({ majorsOffered: [] }),

  // Verification (Phase 2 only — stored now to avoid a migration later)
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
