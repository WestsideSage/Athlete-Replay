import { and, desc, eq, ilike, or, sql, type SQL } from "drizzle-orm";
import { db } from "../client";
import { programs, recruitingStatusEnum, transferOpennessEnum } from "../schema";
import type { Program, NewProgram } from "../schema";

export type ListProgramsOptions = {
  limit?: number;
  offset?: number;
  schoolName?: string;
  conference?: string;
  location?: string;
  level?: string;
  region?: string;
  transferOpenness?: (typeof transferOpennessEnum.enumValues)[number];
  recruitingStatus?: (typeof recruitingStatusEnum.enumValues)[number];
  search?: string;
};

function buildProgramFilters(opts?: ListProgramsOptions): SQL[] {
  if (!opts) return [];

  const filters: SQL[] = [];

  if (opts.schoolName?.trim()) {
    filters.push(ilike(programs.schoolName, `%${opts.schoolName.trim()}%`));
  }

  if (opts.conference?.trim()) {
    filters.push(ilike(programs.conference, `%${opts.conference.trim()}%`));
  }

  if (opts.location?.trim()) {
    filters.push(ilike(programs.location, `%${opts.location.trim()}%`));
  }

  if (opts.level?.trim()) {
    filters.push(eq(programs.level, opts.level.trim()));
  }

  if (opts.region?.trim()) {
    filters.push(ilike(programs.region, `%${opts.region.trim()}%`));
  }

  if (opts.transferOpenness) {
    filters.push(eq(programs.transferOpenness, opts.transferOpenness));
  }

  if (opts.recruitingStatus) {
    filters.push(eq(programs.recruitingStatus, opts.recruitingStatus));
  }

  if (opts.search?.trim()) {
    const searchTerm = `%${opts.search.trim()}%`;
    filters.push(
      or(
        ilike(programs.schoolName, searchTerm),
        ilike(programs.conference, searchTerm),
        ilike(programs.location, searchTerm),
        ilike(programs.region, searchTerm),
        ilike(programs.programIdentity, searchTerm),
        ilike(programs.programValues, searchTerm),
        ilike(programs.playerTypes, searchTerm),
        ilike(programs.rolesNeeded, searchTerm),
        ilike(programs.recruitNotes, searchTerm)
      )!
    );
  }

  return filters;
}

export async function getProgramById(id: string): Promise<Program | undefined> {
  const result = await db.select().from(programs).where(eq(programs.id, id)).limit(1);
  return result[0];
}

export async function getProgramBySchoolName(schoolName: string): Promise<Program | undefined> {
  const result = await db
    .select()
    .from(programs)
    .where(eq(programs.schoolName, schoolName))
    .limit(1);
  return result[0];
}

export async function listPrograms(opts?: ListProgramsOptions): Promise<Program[]> {
  const filters = buildProgramFilters(opts);
  let query = db.select().from(programs).$dynamic();

  if (filters.length > 0) {
    query = query.where(and(...filters));
  }

  return query
    .orderBy(desc(programs.updatedAt), desc(programs.createdAt))
    .limit(opts?.limit ?? 100)
    .offset(opts?.offset ?? 0);
}

export async function createProgram(input: NewProgram): Promise<Program> {
  const result = await db.insert(programs).values(input).returning();
  if (!result[0]) throw new Error("Insert returned no rows");
  return result[0];
}

export async function updateProgram(
  id: string,
  patch: Partial<NewProgram>
): Promise<Program | undefined> {
  const result = await db
    .update(programs)
    .set({ ...patch, updatedAt: sql`now()` })
    .where(eq(programs.id, id))
    .returning();
  return result[0];
}

export async function deleteProgram(id: string): Promise<boolean> {
  const result = await db
    .delete(programs)
    .where(eq(programs.id, id))
    .returning({ id: programs.id });
  return result.length > 0;
}
