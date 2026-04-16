export const metadata = {
  title: "Intake received — Athlete Replay",
};

export default async function IntakeThanksPage({
  searchParams,
}: {
  searchParams: Promise<{ id?: string }>;
}) {
  const { id } = await searchParams;

  return (
    <main style={{ maxWidth: "640px", margin: "0 auto", padding: "2rem 1rem" }}>
      <h1 style={{ fontSize: "1.75rem", fontWeight: 700, marginBottom: "0.75rem" }}>
        Thanks — we got your intake.
      </h1>
      <p style={{ color: "#4b5563", marginBottom: "1rem" }}>
        A founder will review your profile and film within a few days and follow up
        by email. If you don&apos;t hear back within a week, it&apos;s worth a
        nudge.
      </p>
      {id && (
        <p style={{ color: "#6b7280", fontSize: "0.875rem" }}>
          Reference id: <code>{id}</code>
        </p>
      )}
    </main>
  );
}
