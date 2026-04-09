// tests/athletes.test.ts
import { describe, it, expect } from "vitest";
import {
  createAthlete,
  getAthleteById,
  listAthletes,
  updateAthlete,
  deleteAthlete,
} from "../src/db/queries/athletes";
import type { NewAthlete } from "../src/db/schema";

const minimalAthlete: NewAthlete = {
  firstName: "Test",
  lastName: "Player",
  dateOfBirth: "2003-01-15",
  email: "test@example.com",
  currentSchool: "Columbia Basin College",
  division: "D2",
  classYear: 2027,
  yearsEligibilityRemaining: 2,
  primaryPosition: "PG",
};

describe("athletes CRUD", () => {
  it("creates and retrieves an athlete by id", async () => {
    const created = await createAthlete(minimalAthlete);
    expect(created.id).toBeTruthy();
    expect(created.email).toBe("test@example.com");

    const found = await getAthleteById(created.id);
    expect(found).toBeDefined();
    expect(found!.id).toBe(created.id);
  });

  it("lists athletes ordered by createdAt descending", async () => {
    await createAthlete({ ...minimalAthlete, email: "a@example.com" });
    await createAthlete({ ...minimalAthlete, email: "b@example.com" });
    const list = await listAthletes();
    expect(list).toHaveLength(2);
    expect(list[0]!.createdAt >= list[1]!.createdAt).toBe(true);
  });

  it("updates an athlete and advances updatedAt", async () => {
    const created = await createAthlete(minimalAthlete);
    await new Promise((r) => setTimeout(r, 50));
    const updated = await updateAthlete(created.id, { firstName: "Updated" });
    expect(updated?.firstName).toBe("Updated");
    expect(updated!.updatedAt > created.updatedAt).toBe(true);
  });

  it("deletes an athlete", async () => {
    const created = await createAthlete(minimalAthlete);
    const deleted = await deleteAthlete(created.id);
    expect(deleted).toBe(true);

    const found = await getAthleteById(created.id);
    expect(found).toBeUndefined();
  });

  it("returns undefined for a non-existent id", async () => {
    const found = await getAthleteById("00000000-0000-0000-0000-000000000000");
    expect(found).toBeUndefined();
  });
});
