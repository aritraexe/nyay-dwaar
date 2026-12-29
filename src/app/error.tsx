"use client";

import Link from "next/link";

export default function GlobalError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div style={{ minHeight: "70vh", display: "flex", alignItems: "center", justifyContent: "center", padding: "2rem" }}>
      <div style={{ maxWidth: "520px", textAlign: "center" }}>
        <div className="nd-mono" style={{ color: "var(--accent-primary)", fontSize: "0.76rem", letterSpacing: "0.14em", marginBottom: "0.75rem" }}>
          UNEXPECTED SYSTEM ERROR
        </div>
        <h1 className="nd-h2" style={{ marginBottom: "1rem" }}>We encountered a temporary issue.</h1>
        <p style={{ color: "var(--ink-secondary)", marginBottom: "2rem" }}>
          No sensitive details are displayed here. Please try again or return to the homepage.
        </p>
        <div style={{ display: "flex", gap: "0.75rem", justifyContent: "center" }}>
          <button type="button" className="nd-btn nd-btn-primary" onClick={reset}>Retry</button>
          <Link href="/" className="nd-btn nd-btn-outline">Return Home</Link>
        </div>
      </div>
    </div>
  );
}
