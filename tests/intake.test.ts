import { describe, it, expect } from "vitest";
import { saveOrSubmitIntake, type IntakeActionState } from "../src/app/intake/actions";
import { getAthleteByEmail } from "../src/db/queries/athletes";
import { listIntakeDrafts } from "../src/db/queries/intake-drafts";

function validFormData(
  overrides: Record<string, string> = {},
  intent: "save" | "submit" = "submit"
): FormData {
  const fd = new FormData();
  fd.set("intent", intent);
  fd.set("currentStep", "4");
  fd.set("firstName", "Jordan");
  fd.set("lastName", "Rivera");
  fd.set("email", "jordan.rivera@example.com");
  fd.set("dateOfBirth", "2003-05-12");
  fd.set("pronouns", "she/her");
  fd.set("phone", "555-123-1234");
  fd.set("currentSchool", "Columbia Basin College");
  fd.set("division", "D2");
  fd.set("classYear", "2027");
  fd.set("yearsEligibilityRemaining", "2");
  fd.set("primaryPosition", "PG");
  fd.set("secondaryPosition", "SG");
  fd.set("filmLinks", JSON.stringify([]));
  fd.set("geographicPreferences", "PNW, West Coast");
  fd.set("intendedMajor", "Business");
  fd.set("academicPriorities", "small class sizes, in-state tuition");
  fd.append("targetDivisions", "D1");
  fd.append("targetDivisions", "D2");
  for (const [key, value] of Object.entries(overrides)) fd.set(key, value);
  return fd;
}

function isRedirect(err: unknown): { url: string } | null {
  if (err && typeof err === "object" && "digest" in err) {
    const digest = (err as { digest?: string }).digest;
    if (typeof digest === "string" && digest.startsWith("NEXT_REDIRECT")) {
      const parts = digest.split(";");
      return { url: parts[2] ?? "" };
    }
  }
  return null;
}

const idle: IntakeActionState = { status: "idle" };

describe("saveOrSubmitIntake server action", () => {
  it("creates a draft and redirects back to intake on save", async () => {
    let redirectUrl: string | null = null;
    try {
      await saveOrSubmitIntake(idle, validFormData({ currentStep: "2" }, "save"));
    } catch (err) {
      const redirect = isRedirect(err);
      if (!redirect) throw err;
      redirectUrl = redirect.url;
    }

    expect(redirectUrl).toMatch(/^\/intake\?draft=.*&saved=1$/);
    const drafts = await listIntakeDrafts();
    expect(drafts).toHaveLength(1);
    expect(drafts[0]!.currentStep).toBe(2);
    expect(drafts[0]!.payload.firstName).toBe("Jordan");
  });

  it("creates an athlete on valid submit and redirects to /intake/thanks", async () => {
    let redirectUrl: string | null = null;
    try {
      await saveOrSubmitIntake(idle, validFormData());
    } catch (err) {
      const redirect = isRedirect(err);
      if (!redirect) throw err;
      redirectUrl = redirect.url;
    }

    expect(redirectUrl).toMatch(/^\/intake\/thanks\?id=/);

    const row = await getAthleteByEmail("jordan.rivera@example.com");
    expect(row).toBeDefined();
    expect(row!.firstName).toBe("Jordan");
    expect(row!.division).toBe("D2");
    expect(row!.secondaryPosition).toBe("SG");
    expect(row!.geographicPreferences).toEqual(["PNW", "West Coast"]);
    expect(row!.academicPriorities).toEqual(["small class sizes", "in-state tuition"]);
    expect(row!.intakeCompletedAt).toBeInstanceOf(Date);
  });

  it("returns field errors for invalid submit input", async () => {
    const result = await saveOrSubmitIntake(
      idle,
      validFormData({ email: "not-an-email", classYear: "1999" })
    );
    expect(result.status).toBe("error");
    if (result.status !== "error") throw new Error("unreachable");
    expect(result.fieldErrors?.email?.[0]).toBeTruthy();
    expect(result.fieldErrors?.classYear?.[0]).toBeTruthy();
  });

  it("accepts film link rows and persists them as JSON on submit", async () => {
    try {
      await saveOrSubmitIntake(
        idle,
        validFormData({
          email: "film@example.com",
          filmLinks: JSON.stringify([
            { url: "https://youtube.com/watch?v=abc", label: "Highlights", season: "2025-26" },
          ]),
        })
      );
    } catch (err) {
      if (!isRedirect(err)) throw err;
    }

    const row = await getAthleteByEmail("film@example.com");
    expect(row).toBeDefined();
    expect(row!.filmLinks).toHaveLength(1);
    expect(row!.filmLinks?.[0]?.url).toBe("https://youtube.com/watch?v=abc");
  });
});
