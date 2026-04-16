// MVS scope: identity + enrollment + film + intent basics.
// Deferred from athletes schema (see MVP doc §8.1): stats, academics,
// physical measurables, verification flags, pronouns, phone, secondaryPosition,
// expectedGradDate, programSizePreference, climateOk, costSensitivity.
import { z } from "zod";

export const divisionValues = ["D1", "D2", "D3", "NAIA"] as const;
export const positionValues = ["PG", "SG", "SF", "PF", "C"] as const;

const filmLinkSchema = z.object({
  url: z.string().trim().url("Must be a valid URL"),
  label: z.string().trim().min(1, "Label required").max(100),
  season: z.string().trim().min(1, "Season required").max(50),
});

const currentYear = new Date().getFullYear();

export const intakeSchema = z.object({
  firstName: z.string().trim().min(1, "Required").max(100),
  lastName: z.string().trim().min(1, "Required").max(100),
  email: z
    .string()
    .trim()
    .toLowerCase()
    .email("Must be a valid email"),
  dateOfBirth: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Must be YYYY-MM-DD"),
  currentSchool: z.string().trim().min(1, "Required").max(200),
  division: z.enum(divisionValues),
  classYear: z
    .coerce.number()
    .int("Must be a whole number")
    .min(currentYear - 2, `Must be ${currentYear - 2} or later`)
    .max(currentYear + 8, `Must be ${currentYear + 8} or earlier`),
  yearsEligibilityRemaining: z
    .coerce.number()
    .int("Must be a whole number")
    .min(0)
    .max(5),
  primaryPosition: z.enum(positionValues),
  filmLinks: z.array(filmLinkSchema).max(6, "Maximum 6 film links").default([]),
  targetDivisions: z.array(z.enum(divisionValues)).default([]),
  geographicPreferences: z.array(z.string().trim().min(1)).default([]),
});

export type IntakeInput = z.infer<typeof intakeSchema>;
