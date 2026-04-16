import { getIntakeDraftById } from "@/db/queries/intake-drafts";
import { IntakeForm } from "./intake-form";

export const metadata = {
  title: "Athlete intake - Athlete Replay",
};

type IntakePageProps = {
  searchParams: Promise<{ draft?: string; saved?: string }>;
};

export default async function IntakePage({ searchParams }: IntakePageProps) {
  const { draft, saved } = await searchParams;
  const draftRecord = draft ? await getIntakeDraftById(draft).catch(() => undefined) : undefined;

  return (
    <main style={{ maxWidth: "720px", margin: "0 auto", padding: "2rem 1rem" }}>
      <h1 style={{ fontSize: "1.75rem", fontWeight: 700, marginBottom: "0.5rem" }}>
        Athlete intake
      </h1>
      <p style={{ color: "#4b5563", marginBottom: "1.5rem", lineHeight: 1.6 }}>
        Tell us who you are, where you play now, and what you&apos;re looking for. This
        version is organized as a draftable multi-step intake so work can be saved between
        sessions before final submission.
      </p>
      <IntakeForm
        {...(draftRecord?.id ? { draftId: draftRecord.id } : {})}
        {...(draftRecord?.payload ? { initialPayload: draftRecord.payload } : {})}
        initialStep={draftRecord?.currentStep ?? 1}
        saved={saved === "1"}
      />
    </main>
  );
}
