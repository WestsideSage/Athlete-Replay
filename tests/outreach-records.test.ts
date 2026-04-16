import { describe, it, expect } from "vitest";
import {
  createOutreachRecord,
  getOutreachRecord,
  listOutreachRecords,
  updateOutreachRecord,
  deleteOutreachRecord,
} from "../src/db/queries/outreach-records";
import { createAthlete } from "../src/db/queries/athletes";
import { createProgram } from "../src/db/queries/programs";
import type { NewAthlete, NewOutreachRecord, NewProgram } from "../src/db/schema";

const minimalAthlete: NewAthlete = {
  firstName: "Jordan",
  lastName: "Reyes",
  dateOfBirth: "2003-01-15",
  email: "outreach-athlete@example.com",
  currentSchool: "Lane Community College",
  division: "D2",
  classYear: 2027,
  yearsEligibilityRemaining: 2,
  primaryPosition: "PG",
};

const minimalProgram: NewProgram = {
  schoolName: "Seattle University",
  level: "D1",
  conference: "WAC",
  location: "Seattle, WA",
  region: "Pacific Northwest",
  transferOpenness: "yes",
  recruitingStatus: "active",
  classYearsRecruiting: [2027],
  programIdentity: "Defense-first program with strong guard development.",
  programValues: "Toughness, communication, and consistency.",
  playerTypes: "Experienced guards and versatile perimeter defenders.",
  rolesNeeded: "Rotation point guard with immediate game management value.",
  recruitNotes: "Interested in mature JUCO transfers.",
  academicProfile: {
    majorsOffered: ["Business", "Psychology"],
  },
};

async function buildOutreachRecordInput(
  overrides: Partial<NewOutreachRecord> = {},
  suffix = "base"
): Promise<NewOutreachRecord> {
  const athlete = await createAthlete({
    ...minimalAthlete,
    email: `outreach-athlete-${suffix}@example.com`,
  });
  const program = await createProgram({
    ...minimalProgram,
    schoolName: `Seattle University ${suffix}`,
  });

  return {
    athleteId: athlete.id,
    programId: program.id,
    fitReasons: [
      "Needs PG class of 2027.",
      "Academic profile aligns.",
      "Location matches stated preferences.",
    ],
    outreachStatus: "not_sent",
    notes: "Hold until transcript review is complete.",
    ...overrides,
  };
}

describe("outreach records CRUD", () => {
  it("creates and retrieves an outreach record by athlete/program id", async () => {
    const created = await createOutreachRecord(await buildOutreachRecordInput());
    expect(created.outreachStatus).toBe("not_sent");

    const found = await getOutreachRecord(created.athleteId, created.programId);
    expect(found).toBeDefined();
    expect(found!.athleteId).toBe(created.athleteId);
    expect(found!.programId).toBe(created.programId);
    expect(found!.fitReasons).toContain("Academic profile aligns.");
  });

  it("lists outreach records ordered by createdAt descending", async () => {
    await createOutreachRecord(await buildOutreachRecordInput({}, "one"));
    await createOutreachRecord(
      await buildOutreachRecordInput(
        {
          outreachStatus: "drafted",
        },
        "two"
      )
    );

    const list = await listOutreachRecords();
    expect(list).toHaveLength(2);
    expect(list[0]!.createdAt >= list[1]!.createdAt).toBe(true);
  });

  it("updates an outreach record and advances updatedAt", async () => {
    const created = await createOutreachRecord(await buildOutreachRecordInput());
    await new Promise((r) => setTimeout(r, 50));

    const updated = await updateOutreachRecord(created.athleteId, created.programId, {
      outreachStatus: "responded",
      notes: "Coach replied requesting transcript and one more full-game film.",
      fitReasons: [
        "Needs PG class of 2027.",
        "Academic profile aligns.",
        "Coach specifically values experienced JUCO ball-handlers.",
      ],
    });

    expect(updated?.outreachStatus).toBe("responded");
    expect(updated?.notes).toContain("requesting transcript");
    expect(updated?.fitReasons).toContain(
      "Coach specifically values experienced JUCO ball-handlers."
    );
    expect(updated!.updatedAt > created.updatedAt).toBe(true);
  });

  it("deletes an outreach record", async () => {
    const created = await createOutreachRecord(await buildOutreachRecordInput());

    const deleted = await deleteOutreachRecord(created.athleteId, created.programId);
    expect(deleted).toBe(true);

    const found = await getOutreachRecord(created.athleteId, created.programId);
    expect(found).toBeUndefined();
  });

  it("returns undefined for a non-existent athlete/program pair", async () => {
    const found = await getOutreachRecord(
      "00000000-0000-0000-0000-000000000000",
      "00000000-0000-0000-0000-000000000001"
    );
    expect(found).toBeUndefined();
  });
});
