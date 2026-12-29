"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ShieldCheck, Lock } from "lucide-react";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [totpCode, setTotpCode] = useState("");
  const [mfaRequired, setMfaRequired] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError("");
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password, totpCode }),
      });
      const data = await res.json();
      if (data.mfaRequired && !res.ok) {
        setMfaRequired(true);
        setError(data.error || "Invalid authenticator code.");
        return;
      }
      if (data.mfaRequired && res.ok) {
        setMfaRequired(true);
        return;
      }
      if (!res.ok) {
        setError(data.error || "Sign-in failed.");
        return;
      }
      router.push("/admin");
      router.refresh();
    } catch {
      setError("Network error occurred. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        display: "grid",
        gridTemplateColumns: "minmax(0, 1fr) minmax(0, 1.05fr)",
        background: "var(--bg-canvas)",
      }}
      className="nd-login-split"
    >
      {/* Left Brand Architectural Panel */}
      <div
        style={{
          background: "var(--bg-ink-band)",
          color: "var(--ink-on-dark)",
          padding: "clamp(2rem, 5vw, 4rem)",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          position: "relative",
          overflow: "hidden",
        }}
        className="nd-login-art"
      >
        <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
          <img src="/images/nyay-dwaar-mark.svg" alt="" width={30} height={30} style={{ filter: "invert(1)" }} />
          <span className="nd-serif" style={{ fontSize: "1.45rem", letterSpacing: "0.06em", textTransform: "uppercase" }}>
            Nyay Dwaar
          </span>
        </div>

        <div style={{ position: "relative", zIndex: 2, maxWidth: "42ch" }}>
          <div className="nd-eyebrow" style={{ color: "var(--accent-brass-light)" }}>
            Restricted Chambers Platform
          </div>
          <h1 className="nd-serif" style={{ fontSize: "clamp(2rem, 3.6vw, 3.1rem)", margin: "0 0 1rem", lineHeight: 1.08 }}>
            Operations, editorial review &amp; compliance console.
          </h1>
          <p style={{ color: "var(--ink-on-dark-muted)", fontSize: "0.92rem", lineHeight: 1.65 }}>
            Protected by scrypt hashing, opaque revocable server sessions, role-based access
            enforcement, login rate limiting, optional TOTP MFA, and redacted audit logging.
          </p>
        </div>

        <div className="nd-mono" style={{ fontSize: "0.72rem", color: "var(--ink-on-dark-muted)" }}>
          No default production passwords · Bootstrap via CLI
        </div>
      </div>

      {/* Right Form Panel */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", padding: "clamp(1.5rem, 5vw, 3.5rem)" }}>
        <div style={{ width: "min(420px, 100%)" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", color: "var(--accent-primary)", marginBottom: "0.75rem" }}>
            <Lock size={17} />
            <span className="nd-mono" style={{ fontSize: "0.72rem", letterSpacing: "0.14em", textTransform: "uppercase" }}>
              Authorised Sign-In
            </span>
          </div>
          <h2 className="nd-h2" style={{ fontSize: "2.2rem", marginBottom: "0.65rem" }}>
            {mfaRequired ? "Two-Factor Verification" : "Admin Sign-In"}
          </h2>
          <p style={{ color: "var(--ink-secondary)", fontSize: "0.9rem", margin: "0 0 1.75rem" }}>
            {mfaRequired
              ? "Enter the 6-digit code from your authenticator app or one of your backup recovery codes."
              : "Sign in with your provisioned administrator or staff credentials."}
          </p>

          {error ? (
            <div className="nd-notice nd-notice-err" role="alert" style={{ marginBottom: "1.25rem" }}>
              {error}
            </div>
          ) : null}

          <form onSubmit={onSubmit} style={{ display: "flex", flexDirection: "column", gap: "1.15rem" }}>
            <div className="nd-field">
              <label className="nd-label" htmlFor="adm-email">Email Address</label>
              <input
                id="adm-email"
                type="email"
                className="nd-input"
                autoComplete="username"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={mfaRequired}
              />
            </div>

            <div className="nd-field">
              <label className="nd-label" htmlFor="adm-pass">Password</label>
              <input
                id="adm-pass"
                type="password"
                className="nd-input"
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={mfaRequired}
              />
            </div>

            {mfaRequired ? (
              <div className="nd-field">
                <label className="nd-label" htmlFor="adm-totp" style={{ display: "flex", alignItems: "center", gap: "0.35rem" }}>
                  <ShieldCheck size={14} /> Authenticator / Recovery Code
                </label>
                <input
                  id="adm-totp"
                  className="nd-input nd-mono"
                  autoFocus
                  required
                  placeholder="123456"
                  value={totpCode}
                  onChange={(e) => setTotpCode(e.target.value)}
                />
              </div>
            ) : null}

            <button type="submit" className="nd-btn nd-btn-primary" disabled={submitting} style={{ marginTop: "0.35rem" }}>
              {submitting ? "Verifying..." : mfaRequired ? "Verify & Enter Console" : "Sign In"}
            </button>
          </form>

          <div style={{ marginTop: "2rem", paddingTop: "1.25rem", borderTop: "1px solid var(--rule-hairline)", fontSize: "0.82rem", color: "var(--ink-muted)" }}>
            <Link href="/" style={{ textDecoration: "underline" }}>
              ← Return to Public Website
            </Link>
          </div>
        </div>
      </div>

      <style>{`
        @media (max-width: 820px) {
          .nd-login-split { grid-template-columns: 1fr !important; }
          .nd-login-art { min-height: 220px; }
        }
      `}</style>
    </div>
  );
}
