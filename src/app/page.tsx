export default function Home() {
  return (
    <main style={{ maxWidth: "760px", margin: "0 auto", padding: "2rem 1rem" }}>
      <h1 style={{ fontSize: "2rem", fontWeight: 700, marginBottom: "0.75rem" }}>
        Athlete Replay
      </h1>
      <p style={{ color: "#4b5563", marginBottom: "1rem", lineHeight: 1.6 }}>
        Concierge recruiting software for JUCO women&apos;s basketball transfers. The current
        build is a foundation-first app: athlete intake is live, the revised database model is
        in place, and coach-facing/network features are intentionally deferred.
      </p>
      <ul style={{ paddingLeft: "1.25rem", lineHeight: 1.8 }}>
        <li>
          Athlete intake: <a href="/intake">/intake</a>
        </li>
        <li>Current implementation status and commands live in the root README.</li>
        <li>
          Product source of truth: <code>docs/Athlete_Replay_MVP_v2_Synthesized.md</code>
        </li>
      </ul>
    </main>
  );
}
