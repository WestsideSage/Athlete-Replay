// tests/intake.test.ts
import { describe, it, expect } from "vitest";
import { submitIntake, type IntakeActionState } from "../src/app/intake/actions";
import { createAthlete, getAthleteByEmail } from "../src/db/queries/athletes";

function validFormData(overrides: Record<string, string> = {}): FormData {
  const fd = new FormData();
  fd.set("firstName", "Jordan");
  fd.set("lastName", "Rivera");
  fd.set("email", "jordan.rivera@example.com");
  fd.set("dateOfBirth", "2003-05-12");
  fd.set("currentSchool", "Columbia Basin College");
  fd.set("division", "D2");
  fd.set("classYear", "2027");
  fd.set("yearsEligibilityRemaining", "2");
  fd.set("primaryPosition", "PG");
  fd.set("filmLinks", JSON.stringify([]));
  fd.set("geographicPreferences", "PNW, West Coast");
  for (const [k, v] of Object.entries(overrides)) fd.set(k, v);
  return fd;
}

// Next.js redirect() throws an error with digest "NEXT_REDIRECT;...;<url>;...".
// The server action calls redirect on success, so a successful submission is
// observable as a thrown redirect error rather than a returned state.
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

describe("submitIntake server action", () => {
  it("creates an athlete on valid input and redirects to /intake/thanks", async () => {
    let redirectUrl: string | null = null;
    try {
      await submitIntake(idle, validFormData());
    } catch (err) {
      const r = isRedirect(err);
      if (!r) throw err;
      redirectUrl = r.url;
    }

    expect(redirectUrl).toMatch(/^\/intake\/thanks\?id=/);

    const row = await getAthleteByEmail("jordan.rivera@example.com");
    expect(row).toBeDefined();
    expect(row!.firstName).toBe("Jordan");
    expect(row!.division).toBe("D2");
    expect(row!.geographicPreferences).toEqual(["PNW", "West Coast"]);
    expect(row!.intakeCompletedAt).toBeInstanceOf(Date);
  });

  it("returns field errors for invalid input", async () => {
    const fd = validFormData({ email: "not-an-email", classYear: "1999" });
    const result = await submitIntake(idle, fd);
    expect(result.status).toBe("error");
    if (result.status !== "error") throw new Error("unreachable");
    expect(result.fieldErrors?.email?.[0]).toBeTruthy();
    expect(result.fieldErrors?.classYear?.[0]).toBeTruthy();
  });

  it("rejects a duplicate email at the form level", async () => {
    await createAthlete({
      firstName: "Existing",
      lastName: "Athlete",
      email: "dup@example.com",
      dateOfBirth: "2003-01-01",
      currentSchool: "Somewhere CC",
      division: "D2",
      classYear: 2027,
      yearsEligibilityRemaining: 2,
      primaryPosition: "SG",
    });

    const result = await submitIntake(idle, validFormData({ email: "dup@example.com" }));
    expect(result.status).toBe("error");
    if (result.status !== "error") throw new Error("unreachable");
    expect(result.formError).toMatch(/already registered/i);
  });

  it("accepts film link rows and persists them as JSON", async () => {
    const fd = validFormData({
      email: "film@example.com",
      filmLinks: JSON.stringify([
        { url: "https://youtube.com/watch?v=abc", label: "Highlights", season: "2025-26" },
      ]),
    });

    try {
      await submitIntake(idle, fd);
    } catch (err) {
      if (!isRedirect(err)) throw err;
    }

    const row = await getAthleteByEmail("film@example.com");
    expect(row).toBeDefined();
    expect(row!.filmLinks).toHaveLength(1);
    expect(row!.filmLinks?.[0]?.url).toBe("https://youtube.com/watch?v=abc");
  });
});
