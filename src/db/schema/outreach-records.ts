import {
  pgEnum,
  pgTable,
  uuid,
  text,
  primaryKey,
  timestamp,
} from "drizzle-orm/pg-core";
import { athletes } from "./athletes";
import { programs } from "./programs";

export const outreachStatusEnum = pgEnum("outreach_status", [
  "not_sent",
  "drafted",
  "sent",
  "responded",
  "passed",
]);

export const outreachRecords = pgTable(
  "outreach_records",
  {
    athleteId: uuid("athlete_id")
      .notNull()
      .references(() => athletes.id, { onDelete: "cascade" }),
    programId: uuid("program_id")
      .notNull()
      .references(() => programs.id, { onDelete: "cascade" }),
    fitReasons: text("fit_reasons").array().notNull().default([]),
    outreachStatus: outreachStatusEnum("outreach_status").notNull().default("not_sent"),
    notes: text("notes"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  (table) => ({
    pk: primaryKey({ columns: [table.athleteId, table.programId] }),
  })
);

export type OutreachRecord = typeof outreachRecords.$inferSelect;
export type NewOutreachRecord = typeof outreachRecords.$inferInsert;
