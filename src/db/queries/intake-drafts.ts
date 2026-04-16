import { desc, eq, sql } from "drizzle-orm";
import { db } from "../client";
import { intakeDrafts } from "../schema";
import type { IntakeDraft, NewIntakeDraft } from "../schema";

export async function getIntakeDraftById(id: string): Promise<IntakeDraft | undefined> {
  const result = await db.select().from(intakeDrafts).where(eq(intakeDrafts.id, id)).limit(1);
  return result[0];
}

export async function listIntakeDrafts(limit = 50): Promise<IntakeDraft[]> {
  return db.select().from(intakeDrafts).orderBy(desc(intakeDrafts.updatedAt)).limit(limit);
}

export async function createIntakeDraft(input: NewIntakeDraft): Promise<IntakeDraft> {
  const result = await db.insert(intakeDrafts).values(input).returning();
  if (!result[0]) throw new Error("Insert returned no rows");
  return result[0];
}

export async function updateIntakeDraft(
  id: string,
  patch: Partial<NewIntakeDraft>
): Promise<IntakeDraft | undefined> {
  const result = await db
    .update(intakeDrafts)
    .set({ ...patch, updatedAt: sql`now()` })
    .where(eq(intakeDrafts.id, id))
    .returning();
  return result[0];
}

export async function deleteIntakeDraft(id: string): Promise<boolean> {
  const result = await db
    .delete(intakeDrafts)
    .where(eq(intakeDrafts.id, id))
    .returning({ id: intakeDrafts.id });
  return result.length > 0;
}
