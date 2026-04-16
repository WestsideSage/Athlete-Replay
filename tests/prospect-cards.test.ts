import { describe, it, expect } from "vitest";
import {
  createProspectCard,
  getProspectCardById,
  listProspectCards,
  updateProspectCard,
  deleteProspectCard,
} from "../src/db/queries/prospect-cards";
import { createAthlete } from "../src/db/queries/athletes";
import type { NewAthlete, NewProspectCard } from "../src/db/schema";

const evaluatorId = "11111111-1111-1111-1111-111111111111";
let athleteSeedCounter = 0;

const minimalAthlete: NewAthlete = {
  firstName: "Jordan",
  lastName: "Reyes",
  dateOfBirth: "2003-01-15",
  email: "jordan.reyes@example.com",
  currentSchool: "Lane Community College",
  division: "D2",
  classYear: 2027,
  yearsEligibilityRemaining: 2,
  primaryPosition: "PG",
};

async function createAthleteSeed(overrides: Partial<NewAthlete> = {}) {
  return createAthlete({
    ...minimalAthlete,
    ...overrides,
  });
}

async function buildProspectCardInput(
  overrides: Partial<NewProspectCard> = {}
): Promise<NewProspectCard> {
  athleteSeedCounter += 1;
  const athlete = await createAthleteSeed({
    email: `prospect-card-${athleteSeedCounter}@example.com`,
  });

  return {
    athleteId: athlete.id,
    evaluatorId,
    primaryRole: "Defensive-minded guard / connector",
    impactSummary: "Creates value through on-ball defense, pace control, and low-turnover decisions.",
    filmPatterns: "Consistently organizes the offense, tags rollers early, and competes through second efforts.",
    fitIndicators: "Best fit in programs that value guard defense, maturity, and immediate rotation stability.",
    seasonContext: [
      "Transferred into a larger role mid-season.",
      "Usage increased after conference play began.",
    ],
    filmLinks: [
      {
        url: "https://example.com/film/late-season",
        label: "Late-season full game",
        season: "2025-26",
      },
    ],
    visibility: "draft",
    ...overrides,
  };
}

describe("prospect cards CRUD", () => {
  it("creates and retrieves a prospect card by id", async () => {
    const created = await createProspectCard(await buildProspectCardInput());
    expect(created.id).toBeTruthy();
    expect(created.primaryRole).toBe("Defensive-minded guard / connector");

    const found = await getProspectCardById(created.id);
    expect(found).toBeDefined();
    expect(found!.id).toBe(created.id);
    expect(found!.impactSummary).toContain("on-ball defense");
  });

  it("lists prospect cards ordered by createdAt descending", async () => {
    await createProspectCard(
      await buildProspectCardInput({
        primaryRole: "Lead guard / stabilizer",
      })
    );
    await createProspectCard(
      await buildProspectCardInput({
        primaryRole: "Two-way guard / connective piece",
      })
    );

    const list = await listProspectCards();
    expect(list).toHaveLength(2);
    expect(list[0]!.createdAt >= list[1]!.createdAt).toBe(true);
  });

  it("updates a prospect card and advances updatedAt", async () => {
    const created = await createProspectCard(await buildProspectCardInput());
    await new Promise((r) => setTimeout(r, 50));

    const updated = await updateProspectCard(created.id, {
      visibility: "active",
      qaReviewedAt: new Date("2026-04-16T18:30:00.000Z"),
      publishedAt: new Date("2026-04-16T19:00:00.000Z"),
      fitIndicators:
        "Strong fit for programs recruiting experienced guards who defend, communicate, and settle possessions.",
    });

    expect(updated?.visibility).toBe("active");
    expect(updated?.qaReviewedAt?.toISOString()).toBe("2026-04-16T18:30:00.000Z");
    expect(updated?.publishedAt?.toISOString()).toBe("2026-04-16T19:00:00.000Z");
    expect(updated?.fitIndicators).toContain("experienced guards");
    expect(updated!.updatedAt > created.updatedAt).toBe(true);
  });

  it("deletes a prospect card", async () => {
    const created = await createProspectCard(await buildProspectCardInput());

    const deleted = await deleteProspectCard(created.id);
    expect(deleted).toBe(true);

    const found = await getProspectCardById(created.id);
    expect(found).toBeUndefined();
  });

  it("returns undefined for a non-existent id", async () => {
    const found = await getProspectCardById("00000000-0000-0000-0000-000000000000");
    expect(found).toBeUndefined();
  });
});
