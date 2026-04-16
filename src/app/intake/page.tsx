import { IntakeForm } from "./intake-form";

export const metadata = {
  title: "Athlete intake — Athlete Replay",
};

export default function IntakePage() {
  return (
    <main style={{ maxWidth: "720px", margin: "0 auto", padding: "2rem 1rem" }}>
      <h1 style={{ fontSize: "1.75rem", fontWeight: 700, marginBottom: "0.5rem" }}>
        Athlete intake
      </h1>
      <p style={{ color: "#4b5563", marginBottom: "1.5rem" }}>
        Tell us who you are, where you play now, and what you&apos;re looking for.
        A founder will review your intake and follow up personally.
      </p>
      <IntakeForm />
    </main>
  );
}
