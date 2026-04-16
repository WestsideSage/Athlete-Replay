"use server";

import { redirect } from "next/navigation";
import { createAthlete, getAthleteByEmail } from "@/db/queries/athletes";
import {
  createIntakeDraft,
  deleteIntakeDraft,
  getIntakeDraftById,
  updateIntakeDraft,
} from "@/db/queries/intake-drafts";
import type { IntakeDraftPayload, NewAthlete } from "@/db/schema";
import { intakeDraftSchema, intakeSubmitSchema } from "./schema";

export type IntakeActionState =
  | { status: "idle" }
  | {
      status: "error";
      fieldErrors?: Record<string, string[] | undefined>;
      formError?: string;
    };

function parseFilmLinks(value: FormDataEntryValue | null): unknown {
  if (typeof value !== "string" || value.length === 0) {
    return [];
  }

  try {
    return JSON.parse(value);
  } catch {
    return Symbol.for("invalid-film-links");
  }
}

function parseRawInput(formData: FormData) {
  const filmLinks = parseFilmLinks(formData.get("filmLinks"));

  return {
    draftId:
      typeof formData.get("draftId") === "string" && formData.get("draftId")?.toString().length
        ? formData.get("draftId")?.toString()
        : undefined,
    currentStep: formData.get("currentStep") ?? "1",
    intent: formData.get("intent") ?? "submit",
    firstName: formData.get("firstName") ?? "",
    lastName: formData.get("lastName") ?? "",
    email: formData.get("email") ?? "",
    dateOfBirth: formData.get("dateOfBirth") ?? "",
    pronouns: formData.get("pronouns") ?? "",
    phone: formData.get("phone") ?? "",
    currentSchool: formData.get("currentSchool") ?? "",
    division: formData.get("division") || undefined,
    classYear: formData.get("classYear") ?? "",
    yearsEligibilityRemaining: formData.get("yearsEligibilityRemaining") ?? "",
    primaryPosition: formData.get("primaryPosition") || undefined,
    secondaryPosition: formData.get("secondaryPosition") ?? "",
    filmLinks,
    targetDivisions: formData.getAll("targetDivisions"),
    geographicPreferences: formData.get("geographicPreferences") ?? "",
    intendedMajor: formData.get("intendedMajor") ?? "",
    academicPriorities: formData.get("academicPriorities") ?? "",
  };
}

function buildDraftPayload(input: ReturnType<typeof intakeDraftSchema.parse>): IntakeDraftPayload {
  const payload: IntakeDraftPayload = {
    filmLinks: input.filmLinks,
    targetDivisions: input.targetDivisions,
    geographicPreferences: input.geographicPreferences,
    academicPriorities: input.academicPriorities,
  };

  if (input.firstName) payload.firstName = input.firstName;
  if (input.lastName) payload.lastName = input.lastName;
  if (input.email) payload.email = input.email;
  if (input.dateOfBirth) payload.dateOfBirth = input.dateOfBirth;
  if (input.pronouns) payload.pronouns = input.pronouns;
  if (input.phone) payload.phone = input.phone;
  if (input.currentSchool) payload.currentSchool = input.currentSchool;
  if (input.division) payload.division = input.division;
  if (input.classYear) payload.classYear = input.classYear;
  if (input.yearsEligibilityRemaining) {
    payload.yearsEligibilityRemaining = input.yearsEligibilityRemaining;
  }
  if (input.primaryPosition) payload.primaryPosition = input.primaryPosition;
  if (input.secondaryPosition) payload.secondaryPosition = input.secondaryPosition;
  if (input.intendedMajor) payload.intendedMajor = input.intendedMajor;

  return payload;
}

export async function saveOrSubmitIntake(
  _prevState: IntakeActionState,
  formData: FormData
): Promise<IntakeActionState> {
  const rawInput = parseRawInput(formData);

  if (rawInput.filmLinks === Symbol.for("invalid-film-links")) {
    return {
      status: "error",
      formError: "Film links payload was malformed. Refresh and try again.",
    };
  }

  const draftParsed = intakeDraftSchema.safeParse(rawInput);
  if (!draftParsed.success) {
    return {
      status: "error",
      fieldErrors: draftParsed.error.flatten().fieldErrors,
    };
  }

  if (draftParsed.data.intent === "save") {
    const payload = buildDraftPayload(draftParsed.data);
    const existingDraft = draftParsed.data.draftId
      ? await getIntakeDraftById(draftParsed.data.draftId)
      : undefined;

    const draft = existingDraft
      ? await updateIntakeDraft(existingDraft.id, {
          email: draftParsed.data.email || null,
          currentStep: draftParsed.data.currentStep,
          payload,
        })
      : await createIntakeDraft({
          email: draftParsed.data.email || null,
          currentStep: draftParsed.data.currentStep,
          payload,
        });

    if (!draft) {
      return {
        status: "error",
        formError: "Draft save failed. Try again.",
      };
    }

    redirect(`/intake?draft=${draft.id}&saved=1`);
  }

  const parsed = intakeSubmitSchema.safeParse(rawInput);
  if (!parsed.success) {
    return {
      status: "error",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  const existingAthlete = await getAthleteByEmail(parsed.data.email);
  if (existingAthlete) {
    return {
      status: "error",
      formError:
        "This email is already registered - reach out to the founder to continue.",
    };
  }

  const newAthlete: NewAthlete = {
    firstName: parsed.data.firstName,
    lastName: parsed.data.lastName,
    email: parsed.data.email,
    dateOfBirth: parsed.data.dateOfBirth,
    pronouns: parsed.data.pronouns || null,
    phone: parsed.data.phone || null,
    currentSchool: parsed.data.currentSchool,
    division: parsed.data.division,
    classYear: parsed.data.classYear,
    yearsEligibilityRemaining: parsed.data.yearsEligibilityRemaining,
    primaryPosition: parsed.data.primaryPosition,
    secondaryPosition: parsed.data.secondaryPosition ?? null,
    filmLinks: parsed.data.filmLinks,
    targetDivisions: parsed.data.targetDivisions,
    geographicPreferences: parsed.data.geographicPreferences,
    intendedMajor: parsed.data.intendedMajor || null,
    academicPriorities: parsed.data.academicPriorities,
    intakeCompletedAt: new Date(),
  };

  const athlete = await createAthlete(newAthlete);

  if (draftParsed.data.draftId) {
    await deleteIntakeDraft(draftParsed.data.draftId);
  }

  redirect(`/intake/thanks?id=${athlete.id}`);
}
