"use server";

import { redirect } from "next/navigation";
import { createAthlete, getAthleteByEmail } from "@/db/queries/athletes";
import type { NewAthlete } from "@/db/schema";
import { intakeSchema } from "./schema";

export type IntakeActionState =
  | { status: "idle" }
  | {
      status: "error";
      fieldErrors?: Record<string, string[] | undefined>;
      formError?: string;
    };

export async function submitIntake(
  _prevState: IntakeActionState,
  formData: FormData
): Promise<IntakeActionState> {
  const filmLinksRaw = formData.get("filmLinks");
  let filmLinksParsed: unknown = [];
  if (typeof filmLinksRaw === "string" && filmLinksRaw.length > 0) {
    try {
      filmLinksParsed = JSON.parse(filmLinksRaw);
    } catch {
      return {
        status: "error",
        formError: "Film links payload was malformed. Refresh and try again.",
      };
    }
  }

  const geoRaw = formData.get("geographicPreferences");
  const geographicPreferences =
    typeof geoRaw === "string"
      ? geoRaw
          .split(",")
          .map((s) => s.trim())
          .filter((s) => s.length > 0)
      : [];

  const rawInput = {
    firstName: formData.get("firstName"),
    lastName: formData.get("lastName"),
    email: formData.get("email"),
    dateOfBirth: formData.get("dateOfBirth"),
    currentSchool: formData.get("currentSchool"),
    division: formData.get("division"),
    classYear: formData.get("classYear"),
    yearsEligibilityRemaining: formData.get("yearsEligibilityRemaining"),
    primaryPosition: formData.get("primaryPosition"),
    filmLinks: filmLinksParsed,
    targetDivisions: formData.getAll("targetDivisions"),
    geographicPreferences,
  };

  const parsed = intakeSchema.safeParse(rawInput);
  if (!parsed.success) {
    return {
      status: "error",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  const existing = await getAthleteByEmail(parsed.data.email);
  if (existing) {
    return {
      status: "error",
      formError:
        "This email is already registered — reach out to the founder to continue.",
    };
  }

  const newAthlete: NewAthlete = {
    firstName: parsed.data.firstName,
    lastName: parsed.data.lastName,
    email: parsed.data.email,
    dateOfBirth: parsed.data.dateOfBirth,
    currentSchool: parsed.data.currentSchool,
    division: parsed.data.division,
    classYear: parsed.data.classYear,
    yearsEligibilityRemaining: parsed.data.yearsEligibilityRemaining,
    primaryPosition: parsed.data.primaryPosition,
    filmLinks: parsed.data.filmLinks,
    targetDivisions: parsed.data.targetDivisions,
    geographicPreferences: parsed.data.geographicPreferences,
    intakeCompletedAt: new Date(),
  };

  const athlete = await createAthlete(newAthlete);
  redirect(`/intake/thanks?id=${athlete.id}`);
}
