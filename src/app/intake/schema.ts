import { z } from "zod";

export const divisionValues = ["D1", "D2", "D3", "NAIA"] as const;
export const positionValues = ["PG", "SG", "SF", "PF", "C"] as const;
export const intakeStepValues = [1, 2, 3, 4] as const;

const filmLinkSchema = z.object({
  url: z.string().trim().url("Must be a valid URL"),
  label: z.string().trim().min(1, "Label required").max(100),
  season: z.string().trim().min(1, "Season required").max(50),
});

const draftFilmLinkSchema = z.object({
  url: z.string().trim().optional().default(""),
  label: z.string().trim().optional().default(""),
  season: z.string().trim().optional().default(""),
});

const currentYear = new Date().getFullYear();

const commaSeparatedList = z
  .string()
  .transform((value) =>
    value
      .split(",")
      .map((item) => item.trim())
      .filter((item) => item.length > 0)
  );

const baseIntakeShape = {
  firstName: z.string().trim(),
  lastName: z.string().trim(),
  email: z.string().trim().toLowerCase(),
  dateOfBirth: z.string().trim(),
  pronouns: z.string().trim().max(100).optional().default(""),
  phone: z.string().trim().max(30).optional().default(""),
  currentSchool: z.string().trim(),
  division: z.enum(divisionValues).optional(),
  classYear: z.string().trim(),
  yearsEligibilityRemaining: z.string().trim(),
  primaryPosition: z.enum(positionValues).optional(),
  secondaryPosition: z.union([z.enum(positionValues), z.literal("")]).optional().default(""),
  filmLinks: z.array(draftFilmLinkSchema).max(6).default([]),
  targetDivisions: z.array(z.enum(divisionValues)).default([]),
  geographicPreferences: commaSeparatedList.default([]),
  intendedMajor: z.string().trim().max(120).optional().default(""),
  academicPriorities: commaSeparatedList.default([]),
};

export const intakeDraftSchema = z.object({
  draftId: z.string().uuid().optional(),
  currentStep: z.coerce.number().int().min(1).max(4),
  intent: z.enum(["save", "submit"]),
  ...baseIntakeShape,
});

export const intakeSubmitSchema = intakeDraftSchema
  .superRefine((value, ctx) => {
    if (value.firstName.length === 0) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["firstName"],
        message: "Required",
      });
    }

    if (value.lastName.length === 0) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["lastName"],
        message: "Required",
      });
    }

    if (!z.string().email().safeParse(value.email).success) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["email"],
        message: "Must be a valid email",
      });
    }

    if (!/^\d{4}-\d{2}-\d{2}$/.test(value.dateOfBirth)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["dateOfBirth"],
        message: "Must be YYYY-MM-DD",
      });
    }

    if (value.currentSchool.length === 0) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["currentSchool"],
        message: "Required",
      });
    }

    if (!value.division) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["division"],
        message: "Required",
      });
    }

    const classYear = Number(value.classYear);
    if (
      Number.isNaN(classYear) ||
      !Number.isInteger(classYear) ||
      classYear < currentYear - 2 ||
      classYear > currentYear + 8
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["classYear"],
        message: `Must be ${currentYear - 2} or later and ${currentYear + 8} or earlier`,
      });
    }

    const yearsEligibilityRemaining = Number(value.yearsEligibilityRemaining);
    if (
      Number.isNaN(yearsEligibilityRemaining) ||
      !Number.isInteger(yearsEligibilityRemaining) ||
      yearsEligibilityRemaining < 0 ||
      yearsEligibilityRemaining > 5
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["yearsEligibilityRemaining"],
        message: "Must be a whole number between 0 and 5",
      });
    }

    if (!value.primaryPosition) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["primaryPosition"],
        message: "Required",
      });
    }

    const validFilmLinks = value.filmLinks.filter((row) => row.url.length > 0);
    const filmResult = z
      .array(filmLinkSchema)
      .max(6, "Maximum 6 film links")
      .safeParse(validFilmLinks);
    if (!filmResult.success) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["filmLinks"],
        message: filmResult.error.issues[0]?.message ?? "Film links are invalid",
      });
    }
  })
  .transform((value) => {
    const filmLinks = value.filmLinks.filter((row) => row.url.length > 0);

    return {
      ...value,
      division: value.division!,
      classYear: Number(value.classYear),
      yearsEligibilityRemaining: Number(value.yearsEligibilityRemaining),
      primaryPosition: value.primaryPosition!,
      secondaryPosition: value.secondaryPosition || undefined,
      filmLinks,
    };
  });

export type IntakeDraftInput = z.infer<typeof intakeDraftSchema>;
export type IntakeSubmitInput = z.infer<typeof intakeSubmitSchema>;
