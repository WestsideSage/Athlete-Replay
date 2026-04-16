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
  level: "D1",
  conference: "Big Ten",
  location: "Seattle, WA",
  region: "Pacific Northwest",
  transferOpenness: "yes",
  recruitingStatus: "active",
  classYearsRecruiting: [2027],
  programIdentity: "Defensive-minded program that values pace, discipline, and guard play.",
  programValues: "Toughness, accountability, and daily development.",
  playerTypes: "Experienced guards, transfer-ready leaders, and versatile wings.",
  rolesNeeded: "Rotation point guard and two-way perimeter depth.",
  recruitNotes: "Open to JUCO transfers who can contribute immediately.",
  academicProfile: {
    majorsOffered: ["Business", "Communications"],
  },
};

describe("programs CRUD", () => {
  it("creates and retrieves a program by id", async () => {
    const created = await createProgram(minimalProgram);
    expect(created.id).toBeTruthy();
    expect(created.schoolName).toBe("University of Washington");
    expect(created.transferOpenness).toBe("yes");
    expect(created.programIdentity).toContain("Defensive-minded");

    const found = await getProgramById(created.id);
    expect(found).toBeDefined();
    expect(found!.id).toBe(created.id);
    expect(found!.rolesNeeded).toContain("point guard");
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
    const updated = await updateProgram(created.id, {
      headCoach: "Coach Name",
      rolesNeeded: "Immediate-need point guard with on-ball defensive presence.",
      recruitNotes: "Prioritizing 2027 transfers with film against strong competition.",
    });
    expect(updated?.headCoach).toBe("Coach Name");
    expect(updated?.rolesNeeded).toContain("Immediate-need point guard");
    expect(updated?.recruitNotes).toContain("2027 transfers");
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

  it("persists the free-text recruiting profile without legacy tag fields", async () => {
    const created = await createProgram({
      ...minimalProgram,
      schoolName: "Seattle University",
      transferOpenness: "selective",
      recruitingStatus: "not_recruiting",
      playerTypes: "Long wings and defensive guards with transfer experience.",
      rolesNeeded: "No immediate scholarships, but monitoring experienced guards.",
    });

    expect(created.transferOpenness).toBe("selective");
    expect(created.recruitingStatus).toBe("not_recruiting");
    expect(created.playerTypes).toContain("defensive guards");
    expect(created.rolesNeeded).not.toEqual(expect.any(Array));
  });
});
