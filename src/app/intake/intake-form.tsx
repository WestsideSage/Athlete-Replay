"use client";

import { useActionState, useState } from "react";
import {
  divisionValues,
  positionValues,
} from "./schema";
import { submitIntake, type IntakeActionState } from "./actions";

type FilmLinkRow = { url: string; label: string; season: string };

const initialState: IntakeActionState = { status: "idle" };
const emptyRow: FilmLinkRow = { url: "", label: "", season: "" };

function fieldError(
  state: IntakeActionState,
  name: string
): string | undefined {
  if (state.status !== "error" || !state.fieldErrors) return undefined;
  return state.fieldErrors[name]?.[0];
}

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

export function IntakeForm() {
  const [state, formAction, isPending] = useActionState(submitIntake, initialState);
  const [filmLinks, setFilmLinks] = useState<FilmLinkRow[]>([{ ...emptyRow }]);

  const updateRow = (idx: number, patch: Partial<FilmLinkRow>) => {
    setFilmLinks((rows) => rows.map((r, i) => (i === idx ? { ...r, ...patch } : r)));
  };
  const addRow = () => {
    if (filmLinks.length < 6) setFilmLinks((rows) => [...rows, { ...emptyRow }]);
  };
  const removeRow = (idx: number) => {
    setFilmLinks((rows) => rows.filter((_, i) => i !== idx));
  };

  // Only send rows that have at least a URL entered. Empty rows are dropped
  // client-side so zod doesn't reject a default blank row.
  const filmLinksPayload = JSON.stringify(
    filmLinks.filter((r) => r.url.trim().length > 0)
  );

  return (
    <form action={formAction} style={{ maxWidth: "640px" }}>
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

      <fieldset style={{ border: "none", padding: 0, marginBottom: "1.5rem" }}>
        <legend style={{ fontSize: "1.125rem", fontWeight: 700, marginBottom: "0.75rem" }}>
          Identity
        </legend>

        <div style={fieldWrap}>
          <label htmlFor="firstName" style={labelStyle}>First name</label>
          <input id="firstName" name="firstName" required style={inputStyle} />
          {fieldError(state, "firstName") && (
            <p style={errorStyle}>{fieldError(state, "firstName")}</p>
          )}
        </div>

        <div style={fieldWrap}>
          <label htmlFor="lastName" style={labelStyle}>Last name</label>
          <input id="lastName" name="lastName" required style={inputStyle} />
          {fieldError(state, "lastName") && (
            <p style={errorStyle}>{fieldError(state, "lastName")}</p>
          )}
        </div>

        <div style={fieldWrap}>
          <label htmlFor="email" style={labelStyle}>Email</label>
          <input id="email" name="email" type="email" required style={inputStyle} />
          {fieldError(state, "email") && (
            <p style={errorStyle}>{fieldError(state, "email")}</p>
          )}
        </div>

        <div style={fieldWrap}>
          <label htmlFor="dateOfBirth" style={labelStyle}>Date of birth</label>
          <input id="dateOfBirth" name="dateOfBirth" type="date" required style={inputStyle} />
          {fieldError(state, "dateOfBirth") && (
            <p style={errorStyle}>{fieldError(state, "dateOfBirth")}</p>
          )}
        </div>
      </fieldset>

      <fieldset style={{ border: "none", padding: 0, marginBottom: "1.5rem" }}>
        <legend style={{ fontSize: "1.125rem", fontWeight: 700, marginBottom: "0.75rem" }}>
          Enrollment & Athletic
        </legend>

        <div style={fieldWrap}>
          <label htmlFor="currentSchool" style={labelStyle}>Current school</label>
          <input id="currentSchool" name="currentSchool" required style={inputStyle} />
          {fieldError(state, "currentSchool") && (
            <p style={errorStyle}>{fieldError(state, "currentSchool")}</p>
          )}
        </div>

        <div style={fieldWrap}>
          <label htmlFor="division" style={labelStyle}>Current division</label>
          <select id="division" name="division" required style={inputStyle} defaultValue="">
            <option value="" disabled>Select…</option>
            {divisionValues.map((d) => (
              <option key={d} value={d}>{d}</option>
            ))}
          </select>
          {fieldError(state, "division") && (
            <p style={errorStyle}>{fieldError(state, "division")}</p>
          )}
        </div>

        <div style={fieldWrap}>
          <label htmlFor="classYear" style={labelStyle}>Class year (e.g. 2027)</label>
          <input
            id="classYear"
            name="classYear"
            type="number"
            inputMode="numeric"
            required
            style={inputStyle}
          />
          {fieldError(state, "classYear") && (
            <p style={errorStyle}>{fieldError(state, "classYear")}</p>
          )}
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
            required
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
            required
            style={inputStyle}
            defaultValue=""
          >
            <option value="" disabled>Select…</option>
            {positionValues.map((p) => (
              <option key={p} value={p}>{p}</option>
            ))}
          </select>
          {fieldError(state, "primaryPosition") && (
            <p style={errorStyle}>{fieldError(state, "primaryPosition")}</p>
          )}
        </div>
      </fieldset>

      <fieldset style={{ border: "none", padding: 0, marginBottom: "1.5rem" }}>
        <legend style={{ fontSize: "1.125rem", fontWeight: 700, marginBottom: "0.75rem" }}>
          Film links (up to 6)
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
                onChange={(e) => updateRow(idx, { url: e.target.value })}
                style={inputStyle}
              />
            </div>
            <div>
              <label htmlFor={`film-label-${idx}`} style={labelStyle}>Label</label>
              <input
                id={`film-label-${idx}`}
                value={row.label}
                onChange={(e) => updateRow(idx, { label: e.target.value })}
                style={inputStyle}
              />
            </div>
            <div>
              <label htmlFor={`film-season-${idx}`} style={labelStyle}>Season</label>
              <input
                id={`film-season-${idx}`}
                value={row.season}
                onChange={(e) => updateRow(idx, { season: e.target.value })}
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
        <input type="hidden" name="filmLinks" value={filmLinksPayload} />
        {fieldError(state, "filmLinks") && (
          <p style={errorStyle}>{fieldError(state, "filmLinks")}</p>
        )}
      </fieldset>

      <fieldset style={{ border: "none", padding: 0, marginBottom: "1.5rem" }}>
        <legend style={{ fontSize: "1.125rem", fontWeight: 700, marginBottom: "0.75rem" }}>
          Intent
        </legend>

        <div style={fieldWrap}>
          <span style={labelStyle}>Target divisions (select all that apply)</span>
          <div style={{ display: "flex", gap: "1rem", flexWrap: "wrap" }}>
            {divisionValues.map((d) => (
              <label key={d} style={{ fontWeight: 400 }}>
                <input type="checkbox" name="targetDivisions" value={d} /> {d}
              </label>
            ))}
          </div>
        </div>

        <div style={fieldWrap}>
          <label htmlFor="geographicPreferences" style={labelStyle}>
            Geographic preferences (comma-separated)
          </label>
          <input
            id="geographicPreferences"
            name="geographicPreferences"
            placeholder="e.g. PNW, West Coast, Mountain West"
            style={inputStyle}
          />
        </div>
      </fieldset>

      <button
        type="submit"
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
        {isPending ? "Submitting…" : "Submit intake"}
      </button>
    </form>
  );
}
