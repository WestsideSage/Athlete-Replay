import { and, desc, eq, sql, type SQL } from "drizzle-orm";
import { db } from "../client";
import { outreachRecords, outreachStatusEnum } from "../schema";
import type { NewOutreachRecord, OutreachRecord } from "../schema";

export type ListOutreachRecordsOptions = {
  athleteId?: string;
  programId?: string;
  outreachStatus?: (typeof outreachStatusEnum.enumValues)[number];
  limit?: number;
  offset?: number;
};

function buildOutreachFilters(opts?: ListOutreachRecordsOptions): SQL[] {
  if (!opts) return [];

  const filters: SQL[] = [];

  if (opts.athleteId) {
    filters.push(eq(outreachRecords.athleteId, opts.athleteId));
  }

  if (opts.programId) {
    filters.push(eq(outreachRecords.programId, opts.programId));
  }

  if (opts.outreachStatus) {
    filters.push(eq(outreachRecords.outreachStatus, opts.outreachStatus));
  }

  return filters;
}

export async function getOutreachRecord(
  athleteId: string,
  programId: string
): Promise<OutreachRecord | undefined> {
  const result = await db
    .select()
    .from(outreachRecords)
    .where(and(eq(outreachRecords.athleteId, athleteId), eq(outreachRecords.programId, programId)))
    .limit(1);
  return result[0];
}

export async function listOutreachRecords(
  opts?: ListOutreachRecordsOptions
): Promise<OutreachRecord[]> {
  const filters = buildOutreachFilters(opts);
  let query = db.select().from(outreachRecords).$dynamic();

  if (filters.length > 0) {
    query = query.where(and(...filters));
  }

  return query
    .orderBy(desc(outreachRecords.updatedAt), desc(outreachRecords.createdAt))
    .limit(opts?.limit ?? 100)
    .offset(opts?.offset ?? 0);
}

export async function createOutreachRecord(
  input: NewOutreachRecord
): Promise<OutreachRecord> {
  const result = await db.insert(outreachRecords).values(input).returning();
  if (!result[0]) throw new Error("Insert returned no rows");
  return result[0];
}

export async function updateOutreachRecord(
  athleteId: string,
  programId: string,
  patch: Partial<NewOutreachRecord>
): Promise<OutreachRecord | undefined> {
  const result = await db
    .update(outreachRecords)
    .set({ ...patch, updatedAt: sql`now()` })
    .where(and(eq(outreachRecords.athleteId, athleteId), eq(outreachRecords.programId, programId)))
    .returning();
  return result[0];
}

export async function deleteOutreachRecord(
  athleteId: string,
  programId: string
): Promise<boolean> {
  const result = await db
    .delete(outreachRecords)
    .where(and(eq(outreachRecords.athleteId, athleteId), eq(outreachRecords.programId, programId)))
    .returning({
      athleteId: outreachRecords.athleteId,
      programId: outreachRecords.programId,
    });
  return result.length > 0;
}
