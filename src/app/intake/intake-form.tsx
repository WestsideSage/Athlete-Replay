"use client";

import { useActionState, useMemo, useState } from "react";
import type { IntakeDraftPayload } from "@/db/schema";
import { saveOrSubmitIntake, type IntakeActionState } from "./actions";
import { divisionValues, intakeStepValues, positionValues } from "./schema";

type FilmLinkRow = { url: string; label: string; season: string };

type IntakeFormProps = {
  draftId?: string;
  initialPayload?: IntakeDraftPayload;
  initialStep?: number;
  saved?: boolean;
};

type FormValues = {
  firstName: string;
  lastName: string;
  email: string;
  dateOfBirth: string;
  pronouns: string;
  phone: string;
  currentSchool: string;
  division: string;
  classYear: string;
  yearsEligibilityRemaining: string;
  primaryPosition: string;
  secondaryPosition: string;
  targetDivisions: string[];
  geographicPreferences: string;
  intendedMajor: string;
  academicPriorities: string;
};

const initialState: IntakeActionState = { status: "idle" };
const emptyRow: FilmLinkRow = { url: "", label: "", season: "" };

const labelStyle = { display: "block", fontWeight: 600, marginBottom: "0.25rem" };
const fieldWrap = { marginBottom: "1rem" };
const errorStyle = { color: "#b91c1c", fontSize: "0.875rem", marginTop: "0.25rem" };
const inputStyle = {
  display: "block",
  width: "100%",
  padding: "0.5rem",
  fontSize: "1rem",
  border: "1px solid #d1d5db",
  borderRadius: "4px",
};

function fieldError(state: IntakeActionState, name: string): string | undefined {
  if (state.status !== "error" || !state.fieldErrors) return undefined;
  return state.fieldErrors[name]?.[0];
}

function buildInitialValues(payload?: IntakeDraftPayload): FormValues {
  return {
    firstName: payload?.firstName ?? "",
    lastName: payload?.lastName ?? "",
    email: payload?.email ?? "",
    dateOfBirth: payload?.dateOfBirth ?? "",
    pronouns: payload?.pronouns ?? "",
    phone: payload?.phone ?? "",
    currentSchool: payload?.currentSchool ?? "",
    division: payload?.division ?? "",
    classYear: payload?.classYear ?? "",
    yearsEligibilityRemaining: payload?.yearsEligibilityRemaining ?? "",
    primaryPosition: payload?.primaryPosition ?? "",
    secondaryPosition: payload?.secondaryPosition ?? "",
    targetDivisions: payload?.targetDivisions ?? [],
    geographicPreferences: (payload?.geographicPreferences ?? []).join(", "),
    intendedMajor: payload?.intendedMajor ?? "",
    academicPriorities: (payload?.academicPriorities ?? []).join(", "),
  };
}

function buildInitialFilmLinks(payload?: IntakeDraftPayload): FilmLinkRow[] {
  if (!payload?.filmLinks?.length) return [{ ...emptyRow }];
  return payload.filmLinks.map((row) => ({
    url: row.url ?? "",
    label: row.label ?? "",
    season: row.season ?? "",
  }));
}

export function IntakeForm({
  draftId,
  initialPayload,
  initialStep = 1,
  saved = false,
}: IntakeFormProps) {
  const [state, formAction, isPending] = useActionState(saveOrSubmitIntake, initialState);
  const [currentStep, setCurrentStep] = useState(initialStep);
  const [values, setValues] = useState<FormValues>(() => buildInitialValues(initialPayload));
  const [filmLinks, setFilmLinks] = useState<FilmLinkRow[]>(() => buildInitialFilmLinks(initialPayload));

  const filmLinksPayload = useMemo(
    () => JSON.stringify(filmLinks.map((row) => ({ ...row }))),
    [filmLinks]
  );

  const setField = (name: keyof FormValues, value: string | string[]) => {
    setValues((current) => ({ ...current, [name]: value }));
  };

  const toggleTargetDivision = (division: string) => {
    setValues((current) => ({
      ...current,
      targetDivisions: current.targetDivisions.includes(division)
        ? current.targetDivisions.filter((item) => item !== division)
        : [...current.targetDivisions, division],
    }));
  };

  const updateRow = (idx: number, patch: Partial<FilmLinkRow>) => {
    setFilmLinks((rows) => rows.map((row, rowIndex) => (rowIndex === idx ? { ...row, ...patch } : row)));
  };

  const addRow = () => {
    if (filmLinks.length < 6) {
      setFilmLinks((rows) => [...rows, { ...emptyRow }]);
    }
  };

  const removeRow = (idx: number) => {
    setFilmLinks((rows) => {
      const nextRows = rows.filter((_, rowIndex) => rowIndex !== idx);
      return nextRows.length > 0 ? nextRows : [{ ...emptyRow }];
    });
  };

  const isFirstStep = currentStep === intakeStepValues[0];
  const isLastStep = currentStep === intakeStepValues[intakeStepValues.length - 1];

  return (
    <form action={formAction} style={{ maxWidth: "680px" }}>
      <input type="hidden" name="draftId" value={draftId ?? ""} />
      <input type="hidden" name="currentStep" value={String(currentStep)} />
      <input type="hidden" name="filmLinks" value={filmLinksPayload} />

      {saved && (
        <div
          style={{
            padding: "0.75rem",
            border: "1px solid #16a34a",
            borderRadius: "4px",
            marginBottom: "1rem",
            color: "#166534",
            background: "#f0fdf4",
          }}
        >
          Draft saved.
        </div>
      )}

      {state.status === "error" && state.formError && (
        <div
          role="alert"
          style={{
            ...errorStyle,
            padding: "0.75rem",
            border: "1px solid #b91c1c",
            borderRadius: "4px",
            marginBottom: "1rem",
          }}
        >
          {state.formError}
        </div>
      )}

      <div style={{ marginBottom: "1rem", color: "#4b5563", fontSize: "0.95rem" }}>
        Step {currentStep} of {intakeStepValues.length}
      </div>

      {currentStep === 1 && (
        <fieldset style={{ border: "none", padding: 0, marginBottom: "1.5rem" }}>
          <legend style={{ fontSize: "1.125rem", fontWeight: 700, marginBottom: "0.75rem" }}>
            Identity
          </legend>

          <div style={fieldWrap}>
            <label htmlFor="firstName" style={labelStyle}>First name</label>
            <input
              id="firstName"
              name="firstName"
              value={values.firstName}
              onChange={(event) => setField("firstName", event.target.value)}
              style={inputStyle}
            />
            {fieldError(state, "firstName") && <p style={errorStyle}>{fieldError(state, "firstName")}</p>}
          </div>

          <div style={fieldWrap}>
            <label htmlFor="lastName" style={labelStyle}>Last name</label>
            <input
              id="lastName"
              name="lastName"
              value={values.lastName}
              onChange={(event) => setField("lastName", event.target.value)}
              style={inputStyle}
            />
            {fieldError(state, "lastName") && <p style={errorStyle}>{fieldError(state, "lastName")}</p>}
          </div>

          <div style={fieldWrap}>
            <label htmlFor="email" style={labelStyle}>Email</label>
            <input
              id="email"
              name="email"
              type="email"
              value={values.email}
              onChange={(event) => setField("email", event.target.value)}
              style={inputStyle}
            />
            {fieldError(state, "email") && <p style={errorStyle}>{fieldError(state, "email")}</p>}
          </div>

          <div style={fieldWrap}>
            <label htmlFor="dateOfBirth" style={labelStyle}>Date of birth</label>
            <input
              id="dateOfBirth"
              name="dateOfBirth"
              type="date"
              value={values.dateOfBirth}
              onChange={(event) => setField("dateOfBirth", event.target.value)}
              style={inputStyle}
            />
            {fieldError(state, "dateOfBirth") && (
              <p style={errorStyle}>{fieldError(state, "dateOfBirth")}</p>
            )}
          </div>

          <div style={fieldWrap}>
            <label htmlFor="pronouns" style={labelStyle}>Pronouns</label>
            <input
              id="pronouns"
              name="pronouns"
              value={values.pronouns}
              onChange={(event) => setField("pronouns", event.target.value)}
              style={inputStyle}
            />
          </div>

          <div style={fieldWrap}>
            <label htmlFor="phone" style={labelStyle}>Phone</label>
            <input
              id="phone"
              name="phone"
              type="tel"
              value={values.phone}
              onChange={(event) => setField("phone", event.target.value)}
              style={inputStyle}
            />
          </div>
        </fieldset>
      )}

      {currentStep === 2 && (
        <fieldset style={{ border: "none", padding: 0, marginBottom: "1.5rem" }}>
          <legend style={{ fontSize: "1.125rem", fontWeight: 700, marginBottom: "0.75rem" }}>
            Enrollment & athletic profile
          </legend>

          <div style={fieldWrap}>
            <label htmlFor="currentSchool" style={labelStyle}>Current school</label>
            <input
              id="currentSchool"
              name="currentSchool"
              value={values.currentSchool}
              onChange={(event) => setField("currentSchool", event.target.value)}
              style={inputStyle}
            />
            {fieldError(state, "currentSchool") && (
              <p style={errorStyle}>{fieldError(state, "currentSchool")}</p>
            )}
          </div>

          <div style={fieldWrap}>
            <label htmlFor="division" style={labelStyle}>Current division</label>
            <select
              id="division"
              name="division"
              value={values.division}
              onChange={(event) => setField("division", event.target.value)}
              style={inputStyle}
            >
              <option value="">Select...</option>
              {divisionValues.map((division) => (
                <option key={division} value={division}>
                  {division}
                </option>
              ))}
            </select>
            {fieldError(state, "division") && <p style={errorStyle}>{fieldError(state, "division")}</p>}
          </div>

          <div style={fieldWrap}>
            <label htmlFor="classYear" style={labelStyle}>Class year</label>
            <input
              id="classYear"
              name="classYear"
              type="number"
              inputMode="numeric"
              value={values.classYear}
              onChange={(event) => setField("classYear", event.target.value)}
              style={inputStyle}
            />
            {fieldError(state, "classYear") && <p style={errorStyle}>{fieldError(state, "classYear")}</p>}
          </div>

          <div style={fieldWrap}>
            <label htmlFor="yearsEligibilityRemaining" style={labelStyle}>
              Years of eligibility remaining
            </label>
            <input
              id="yearsEligibilityRemaining"
              name="yearsEligibilityRemaining"
              type="number"
              inputMode="numeric"
              min={0}
              max={5}
              value={values.yearsEligibilityRemaining}
              onChange={(event) => setField("yearsEligibilityRemaining", event.target.value)}
              style={inputStyle}
            />
            {fieldError(state, "yearsEligibilityRemaining") && (
              <p style={errorStyle}>{fieldError(state, "yearsEligibilityRemaining")}</p>
            )}
          </div>

          <div style={fieldWrap}>
            <label htmlFor="primaryPosition" style={labelStyle}>Primary position</label>
            <select
              id="primaryPosition"
              name="primaryPosition"
              value={values.primaryPosition}
              onChange={(event) => setField("primaryPosition", event.target.value)}
              style={inputStyle}
            >
              <option value="">Select...</option>
              {positionValues.map((position) => (
                <option key={position} value={position}>
                  {position}
                </option>
              ))}
            </select>
            {fieldError(state, "primaryPosition") && (
              <p style={errorStyle}>{fieldError(state, "primaryPosition")}</p>
            )}
          </div>

          <div style={fieldWrap}>
            <label htmlFor="secondaryPosition" style={labelStyle}>Secondary position</label>
            <select
              id="secondaryPosition"
              name="secondaryPosition"
              value={values.secondaryPosition}
              onChange={(event) => setField("secondaryPosition", event.target.value)}
              style={inputStyle}
            >
              <option value="">None</option>
              {positionValues.map((position) => (
                <option key={position} value={position}>
                  {position}
                </option>
              ))}
            </select>
          </div>
        </fieldset>
      )}

      {currentStep === 3 && (
        <fieldset style={{ border: "none", padding: 0, marginBottom: "1.5rem" }}>
          <legend style={{ fontSize: "1.125rem", fontWeight: 700, marginBottom: "0.75rem" }}>
            Film
          </legend>

          {filmLinks.map((row, idx) => (
            <div
              key={idx}
              style={{
                display: "grid",
                gridTemplateColumns: "2fr 1fr 1fr auto",
                gap: "0.5rem",
                marginBottom: "0.5rem",
                alignItems: "end",
              }}
            >
              <div>
                <label htmlFor={`film-url-${idx}`} style={labelStyle}>URL</label>
                <input
                  id={`film-url-${idx}`}
                  type="url"
                  value={row.url}
                  onChange={(event) => updateRow(idx, { url: event.target.value })}
                  style={inputStyle}
                />
              </div>
              <div>
                <label htmlFor={`film-label-${idx}`} style={labelStyle}>Label</label>
                <input
                  id={`film-label-${idx}`}
                  value={row.label}
                  onChange={(event) => updateRow(idx, { label: event.target.value })}
                  style={inputStyle}
                />
              </div>
              <div>
                <label htmlFor={`film-season-${idx}`} style={labelStyle}>Season</label>
                <input
                  id={`film-season-${idx}`}
                  value={row.season}
                  onChange={(event) => updateRow(idx, { season: event.target.value })}
                  placeholder="e.g. 2025-26"
                  style={inputStyle}
                />
              </div>
              <button
                type="button"
                onClick={() => removeRow(idx)}
                disabled={filmLinks.length === 1}
                style={{ padding: "0.5rem" }}
              >
                Remove
              </button>
            </div>
          ))}

          <button
            type="button"
            onClick={addRow}
            disabled={filmLinks.length >= 6}
            style={{ padding: "0.5rem 0.75rem", marginTop: "0.25rem" }}
          >
            + Add film link
          </button>
          {fieldError(state, "filmLinks") && <p style={errorStyle}>{fieldError(state, "filmLinks")}</p>}
        </fieldset>
      )}

      {currentStep === 4 && (
        <fieldset style={{ border: "none", padding: 0, marginBottom: "1.5rem" }}>
          <legend style={{ fontSize: "1.125rem", fontWeight: 700, marginBottom: "0.75rem" }}>
            Intent & academics
          </legend>

          <div style={fieldWrap}>
            <span style={labelStyle}>Target divisions</span>
            <div style={{ display: "flex", gap: "1rem", flexWrap: "wrap" }}>
              {divisionValues.map((division) => (
                <label key={division} style={{ fontWeight: 400 }}>
                  <input
                    type="checkbox"
                    name="targetDivisions"
                    value={division}
                    checked={values.targetDivisions.includes(division)}
                    onChange={() => toggleTargetDivision(division)}
                  />{" "}
                  {division}
                </label>
              ))}
            </div>
          </div>

          <div style={fieldWrap}>
            <label htmlFor="geographicPreferences" style={labelStyle}>
              Geographic preferences
            </label>
            <input
              id="geographicPreferences"
              name="geographicPreferences"
              placeholder="e.g. PNW, West Coast, Mountain West"
              value={values.geographicPreferences}
              onChange={(event) => setField("geographicPreferences", event.target.value)}
              style={inputStyle}
            />
          </div>

          <div style={fieldWrap}>
            <label htmlFor="intendedMajor" style={labelStyle}>Intended major</label>
            <input
              id="intendedMajor"
              name="intendedMajor"
              value={values.intendedMajor}
              onChange={(event) => setField("intendedMajor", event.target.value)}
              style={inputStyle}
            />
          </div>

          <div style={fieldWrap}>
            <label htmlFor="academicPriorities" style={labelStyle}>
              Academic priorities
            </label>
            <input
              id="academicPriorities"
              name="academicPriorities"
              placeholder="e.g. smaller class sizes, business program, in-state tuition"
              value={values.academicPriorities}
              onChange={(event) => setField("academicPriorities", event.target.value)}
              style={inputStyle}
            />
          </div>
        </fieldset>
      )}

      <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap" }}>
        <button
          type="button"
          onClick={() => setCurrentStep((step) => Math.max(1, step - 1))}
          disabled={isFirstStep}
          style={{ padding: "0.75rem 1rem" }}
        >
          Back
        </button>

        {!isLastStep && (
          <button
            type="button"
            onClick={() => setCurrentStep((step) => Math.min(4, step + 1))}
            style={{ padding: "0.75rem 1rem" }}
          >
            Next
          </button>
        )}

        <button
          type="submit"
          name="intent"
          value="save"
          disabled={isPending}
          style={{ padding: "0.75rem 1rem" }}
        >
          {isPending ? "Saving..." : draftId ? "Save draft" : "Save and create draft"}
        </button>

        {isLastStep && (
          <button
            type="submit"
            name="intent"
            value="submit"
            disabled={isPending}
            style={{
              padding: "0.75rem 1.5rem",
              fontSize: "1rem",
              fontWeight: 600,
              border: "none",
              borderRadius: "4px",
              background: isPending ? "#9ca3af" : "#111827",
              color: "white",
              cursor: isPending ? "not-allowed" : "pointer",
            }}
          >
            {isPending ? "Submitting..." : "Submit intake"}
          </button>
        )}
      </div>
    </form>
  );
}
