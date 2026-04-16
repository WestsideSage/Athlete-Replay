import { and, desc, eq, sql, type SQL } from "drizzle-orm";
import { db } from "../client";
import { prospectCardVisibilityEnum, prospectCards } from "../schema";
import type { NewProspectCard, ProspectCard } from "../schema";

export type ListProspectCardsOptions = {
  athleteId?: string;
  evaluatorId?: string;
  visibility?: (typeof prospectCardVisibilityEnum.enumValues)[number];
  limit?: number;
  offset?: number;
};

function buildProspectCardFilters(opts?: ListProspectCardsOptions): SQL[] {
  if (!opts) return [];

  const filters: SQL[] = [];

  if (opts.athleteId) {
    filters.push(eq(prospectCards.athleteId, opts.athleteId));
  }

  if (opts.evaluatorId) {
    filters.push(eq(prospectCards.evaluatorId, opts.evaluatorId));
  }

  if (opts.visibility) {
    filters.push(eq(prospectCards.visibility, opts.visibility));
  }

  return filters;
}

export async function getProspectCardById(id: string): Promise<ProspectCard | undefined> {
  const result = await db.select().from(prospectCards).where(eq(prospectCards.id, id)).limit(1);
  return result[0];
}

export async function getActiveProspectCardByAthleteId(
  athleteId: string
): Promise<ProspectCard | undefined> {
  const result = await listProspectCards({
    athleteId,
    visibility: "active",
    limit: 1,
  });

  return result[0];
}

export async function listProspectCards(
  opts?: ListProspectCardsOptions
): Promise<ProspectCard[]> {
  const filters = buildProspectCardFilters(opts);
  let query = db.select().from(prospectCards).$dynamic();

  if (filters.length > 0) {
    query = query.where(and(...filters));
  }

  return query
    .orderBy(desc(prospectCards.updatedAt), desc(prospectCards.createdAt))
    .limit(opts?.limit ?? 100)
    .offset(opts?.offset ?? 0);
}

export async function createProspectCard(input: NewProspectCard): Promise<ProspectCard> {
  const result = await db.insert(prospectCards).values(input).returning();
  if (!result[0]) throw new Error("Insert returned no rows");
  return result[0];
}

export async function updateProspectCard(
  id: string,
  patch: Partial<NewProspectCard>
): Promise<ProspectCard | undefined> {
  const result = await db
    .update(prospectCards)
    .set({ ...patch, updatedAt: sql`now()` })
    .where(eq(prospectCards.id, id))
    .returning();

  return result[0];
}

export async function setProspectCardVisibility(
  id: string,
  visibility: (typeof prospectCardVisibilityEnum.enumValues)[number]
): Promise<ProspectCard | undefined> {
  const patch: Partial<NewProspectCard> = {
    visibility,
    publishedAt: visibility === "active" ? new Date() : null,
  };

  return updateProspectCard(id, patch);
}

export async function deleteProspectCard(id: string): Promise<boolean> {
  const result = await db
    .delete(prospectCards)
    .where(eq(prospectCards.id, id))
    .returning({ id: prospectCards.id });
  return result.length > 0;
}
