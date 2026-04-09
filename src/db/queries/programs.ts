// src/db/queries/programs.ts
import { eq, desc } from "drizzle-orm";
import { sql } from "drizzle-orm";
import { db } from "../client";
import { programs } from "../schema";
import type { Program, NewProgram } from "../schema";

export async function getProgramById(id: string): Promise<Program | undefined> {
  const result = await db.select().from(programs).where(eq(programs.id, id)).limit(1);
  return result[0];
}

export async function listPrograms(opts?: {
  limit?: number;
  offset?: number;
}): Promise<Program[]> {
  return db
    .select()
    .from(programs)
    .orderBy(desc(programs.createdAt))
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
