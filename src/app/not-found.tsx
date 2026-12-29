import Link from "next/link";

export default function NotFound() {
  return (
    <div style={{ minHeight: "75vh", display: "flex", alignItems: "center", justifyContent: "center", padding: "2rem" }}>
      <div style={{ maxWidth: "560px", textAlign: "center" }}>
        <div className="nd-mono" style={{ color: "var(--accent-brass)", letterSpacing: "0.18em", fontSize: "0.78rem", marginBottom: "1rem" }}>
          HTTP 404 · RECORD NOT LOCATED
        </div>
        <h1 className="nd-h1" style={{ fontSize: "clamp(2.4rem, 5vw, 4rem)", marginBottom: "1rem" }}>
          This threshold does not exist.
        </h1>
        <p style={{ color: "var(--ink-secondary)", marginBottom: "2rem" }}>
          The page you requested may have moved, been unpublished, or never existed. Return to the
          main chambers directory or search all 35 practice guides.
        </p>
        <div style={{ display: "flex", gap: "0.75rem", justifyContent: "center", flexWrap: "wrap" }}>
          <Link href="/" className="nd-btn nd-btn-primary">Return Home</Link>
          <Link href="/services" className="nd-btn nd-btn-outline">Browse 35 Services</Link>
        </div>
      </div>
    </div>
  );
}
