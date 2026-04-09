// tests/programs.test.ts
import { describe, it, expect } from "vitest";
import {
  createProgram,
  getProgramById,
  listPrograms,
  updateProgram,
  deleteProgram,
} from "../src/db/queries/programs";
import type { NewProgram } from "../src/db/schema";

const minimalProgram: NewProgram = {
  schoolName: "University of Washington",
  division: "D1",
  location: "Seattle, WA",
};

describe("programs CRUD", () => {
  it("creates and retrieves a program by id", async () => {
    const created = await createProgram(minimalProgram);
    expect(created.id).toBeTruthy();
    expect(created.schoolName).toBe("University of Washington");

    const found = await getProgramById(created.id);
    expect(found).toBeDefined();
    expect(found!.id).toBe(created.id);
  });

  it("lists programs ordered by createdAt descending", async () => {
    await createProgram({ ...minimalProgram, schoolName: "Oregon" });
    await createProgram({ ...minimalProgram, schoolName: "Oregon State" });
    const list = await listPrograms();
    expect(list).toHaveLength(2);
    expect(list[0]!.createdAt >= list[1]!.createdAt).toBe(true);
  });

  it("updates a program and advances updatedAt", async () => {
    const created = await createProgram(minimalProgram);
    await new Promise((r) => setTimeout(r, 50));
    const updated = await updateProgram(created.id, { headCoach: "Coach Name" });
    expect(updated?.headCoach).toBe("Coach Name");
    expect(updated!.updatedAt > created.updatedAt).toBe(true);
  });

  it("deletes a program", async () => {
    const created = await createProgram(minimalProgram);
    const deleted = await deleteProgram(created.id);
    expect(deleted).toBe(true);

    const found = await getProgramById(created.id);
    expect(found).toBeUndefined();
  });

  it("returns undefined for a non-existent id", async () => {
    const found = await getProgramById("00000000-0000-0000-0000-000000000000");
    expect(found).toBeUndefined();
  });
});
