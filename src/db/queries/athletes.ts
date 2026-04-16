// src/db/queries/athletes.ts
import { eq, desc, sql } from "drizzle-orm";
import { db } from "../client";
import { athletes } from "../schema";
import type { Athlete, NewAthlete } from "../schema";

export async function getAthleteById(id: string): Promise<Athlete | undefined> {
  const result = await db.select().from(athletes).where(eq(athletes.id, id)).limit(1);
  return result[0];
}

export async function getAthleteByEmail(email: string): Promise<Athlete | undefined> {
  const result = await db.select().from(athletes).where(eq(athletes.email, email)).limit(1);
  return result[0];
}

export async function listAthletes(opts?: {
  limit?: number;
  offset?: number;
}): Promise<Athlete[]> {
  return db
    .select()
    .from(athletes)
    .orderBy(desc(athletes.createdAt))
    .limit(opts?.limit ?? 100)
    .offset(opts?.offset ?? 0);
}

export async function createAthlete(input: NewAthlete): Promise<Athlete> {
  const result = await db.insert(athletes).values(input).returning();
  if (!result[0]) throw new Error("Insert returned no rows");
  return result[0];
}

export async function updateAthlete(
  id: string,
  patch: Partial<NewAthlete>
): Promise<Athlete | undefined> {
  const result = await db
    .update(athletes)
    .set({ ...patch, updatedAt: sql`now()` })
    .where(eq(athletes.id, id))
    .returning();
  return result[0];
}

export async function deleteAthlete(id: string): Promise<boolean> {
  const result = await db
    .delete(athletes)
    .where(eq(athletes.id, id))
    .returning({ id: athletes.id });
  return result.length > 0;
}
