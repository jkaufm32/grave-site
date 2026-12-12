import { DEMO_CARETAKER, DEMO_FAMILY, DEMO_PASSWORD } from "@/lib/demo";

/**
 * Placeholder until the ui branch replaces this screen.
 * Product screens belong to that branch. The API under src/app/api is the contract.
 */
export default function HomePage() {
  return (
    <main style={{ maxWidth: "40rem", margin: "0 auto", padding: "3rem 1.25rem", fontFamily: "Georgia, serif" }}>
      <p style={{ letterSpacing: "0.08em", textTransform: "uppercase", fontSize: "0.8rem" }}>Tend</p>
      <h1 style={{ fontSize: "2.4rem", fontWeight: 500, margin: "0.2rem 0 0.75rem" }}>Demo sign-in</h1>
      <p style={{ fontSize: "1.1rem", lineHeight: 1.5 }}>
        Fictional accounts for a family and the caretaker. These are not real people. Records are saved and are still
        there after a refresh.
      </p>
      <p style={{ fontSize: "1.25rem" }}>
        Password for both: <strong>{DEMO_PASSWORD}</strong>
      </p>
      <ul style={{ fontSize: "1.1rem", lineHeight: 1.6 }}>
        <li>
          Family: <strong>{DEMO_FAMILY.email}</strong> ({DEMO_FAMILY.name})
        </li>
        <li>
          Caretaker: <strong>{DEMO_CARETAKER.email}</strong> ({DEMO_CARETAKER.name})
        </li>
      </ul>
      <p>
        The same credentials are at <code>GET /api/demo</code>. Sign in with <code>POST /api/auth/login</code> and{" "}
        <code>credentials: &quot;include&quot;</code>.
      </p>
    </main>
  );
}
