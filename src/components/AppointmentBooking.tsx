"use client";

import { useEffect, useState } from "react";
import { Calendar, CheckCircle2, Clock, ShieldCheck, XCircle } from "lucide-react";

interface SlotOption {
  startIso: string;
  endIso: string;
  labelLocal: string;
  available: boolean;
  reason?: string;
}

export function AppointmentBooking({
  services,
  advocates,
  defaultMode = "ONLINE",
  paymentMode,
  consultationFeeInr,
  timezone,
}: {
  services: { id: string; title: string }[];
  advocates: { id: string; fullName: string; isProvisional: boolean }[];
  defaultMode?: "ONLINE" | "IN_PERSON";
  paymentMode: string;
  consultationFeeInr: number;
  timezone: string;
}) {
  const tomorrow = new Date(Date.now() + 86400000).toISOString().slice(0, 10);

  const [mode, setMode] = useState<"ONLINE" | "IN_PERSON">(defaultMode);
  const [dateIso, setDateIso] = useState(tomorrow);
  const [serviceId, setServiceId] = useState("");
  const [advocateId, setAdvocateId] = useState("");
  const [slots, setSlots] = useState<SlotOption[]>([]);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [selectedSlot, setSelectedSlot] = useState("");

  const [clientName, setClientName] = useState("");
  const [clientEmail, setClientEmail] = useState("");
  const [clientPhone, setClientPhone] = useState("");
  const [clientCity, setClientCity] = useState("");
  const [matterSummary, setMatterSummary] = useState("");
  const [consentGiven, setConsentGiven] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [confirmation, setConfirmation] = useState<{
    referenceNumber: string;
    status: string;
    paymentStatus: string;
    slotStartIso: string;
    cancellationToken: string;
    feeInr: number;
    paymentReference?: string;
  } | null>(null);
  const [sandboxMsg, setSandboxMsg] = useState("");

  // Cancel existing booking state
  const [showCancelForm, setShowCancelForm] = useState(false);
  const [cancelRef, setCancelRef] = useState("");
  const [cancelToken, setCancelToken] = useState("");
  const [cancelFeedback, setCancelFeedback] = useState<{ ok: boolean; msg: string } | null>(null);

  useEffect(() => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(dateIso)) {
      setSlots([]);
      return;
    }
    let active = true;
    (async () => {
      setLoadingSlots(true);
      setSelectedSlot("");
      try {
        const params = new URLSearchParams({ date: dateIso, mode });
        if (advocateId) params.set("advocateId", advocateId);
        const res = await fetch(`/api/appointments/slots?${params.toString()}`);
        if (!res.ok) return;
        const data = await res.json();
        if (active && Array.isArray(data.slots)) setSlots(data.slots);
      } finally {
        if (active) setLoadingSlots(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [dateIso, mode, advocateId]);

  const handleBook = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSlot) {
      setError("Please select an available time slot.");
      return;
    }
    setSubmitting(true);
    setError("");
    try {
      const res = await fetch("/api/appointments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode,
          serviceId: serviceId || null,
          advocateId: advocateId || null,
          slotStartIso: selectedSlot,
          timezone,
          clientName,
          clientEmail,
          clientPhone,
          clientCity,
          matterSummary,
          consentGiven,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Booking failed. Please review your details.");
        return;
      }
      setConfirmation({
        ...data.appointment,
        paymentReference: data.paymentOrder?.paymentReference,
      });
    } catch {
      setError("Network error while scheduling appointment.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleSandboxPay = async (outcome: "CAPTURED" | "FAILED") => {
    if (!confirmation?.paymentReference) return;
    const res = await fetch("/api/payments/sandbox/confirm", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ paymentReference: confirmation.paymentReference, outcome }),
    });
    const data = await res.json();
    if (res.ok) {
      setConfirmation((prev) =>
        prev
          ? {
              ...prev,
              status: outcome === "CAPTURED" ? "CONFIRMED" : "PENDING_PAYMENT",
              paymentStatus: outcome === "CAPTURED" ? "PAID" : "FAILED",
            }
          : prev
      );
      setSandboxMsg(`Sandbox test settled: ${outcome} (${data.providerPaymentId})`);
    } else {
      setSandboxMsg(data.error || "Sandbox confirmation failed.");
    }
  };

  const handleCancelSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setCancelFeedback(null);
    const res = await fetch("/api/appointments/cancel", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        referenceNumber: cancelRef.trim(),
        cancellationToken: cancelToken.trim(),
      }),
    });
    const data = await res.json();
    if (res.ok) {
      setCancelFeedback({ ok: true, msg: `Appointment ${data.referenceNumber} cancelled and time slot released.` });
      setCancelRef("");
      setCancelToken("");
    } else {
      setCancelFeedback({ ok: false, msg: data.error || "Cancellation failed." });
    }
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "2rem" }}>
      {confirmation ? (
        <div className="nd-notice nd-notice-ok" role="status" style={{ padding: "2rem" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "0.6rem", marginBottom: "0.75rem" }}>
            <CheckCircle2 size={22} />
            <h3 className="nd-serif" style={{ fontSize: "1.6rem", margin: 0 }}>
              Consultation Request Recorded
            </h3>
          </div>
          <p style={{ margin: "0 0 1rem", fontSize: "0.92rem" }}>
            Status: <strong>{confirmation.status}</strong> · Payment: <strong>{confirmation.paymentStatus}</strong>
          </p>
          <div style={{ display: "grid", gap: "0.65rem", fontSize: "0.84rem", marginBottom: "1.25rem" }}>
            <div>
              Reference Number:{" "}
              <strong className="nd-mono">{confirmation.referenceNumber}</strong>
            </div>
            <div>
              Scheduled Time ({timezone}):{" "}
              <span className="nd-mono">
                {new Date(confirmation.slotStartIso).toLocaleString("en-IN", { timeZone: timezone })}
              </span>
            </div>
            <div style={{ wordBreak: "break-all" }}>
              One-Time Cancellation Token (save privately):{" "}
              <code className="nd-mono" style={{ background: "var(--bg-elevated)", padding: "0.2rem 0.45rem" }}>
                {confirmation.cancellationToken}
              </code>
            </div>
          </div>

          {confirmation.paymentReference && paymentMode === "SANDBOX" ? (
            <div style={{ borderTop: "1px solid var(--rule-hairline)", paddingTop: "1rem", marginTop: "1rem" }}>
              <p className="nd-mono" style={{ fontSize: "0.74rem", margin: "0 0 0.65rem" }}>
                SANDBOX TEST MODE — No real money is charged (INR {confirmation.feeInr})
              </p>
              <div style={{ display: "flex", flexWrap: "wrap", gap: "0.65rem" }}>
                <button type="button" className="nd-btn nd-btn-primary" onClick={() => handleSandboxPay("CAPTURED")}>
                  Simulate Paid (HMAC Verified)
                </button>
                <button type="button" className="nd-btn nd-btn-outline" onClick={() => handleSandboxPay("FAILED")}>
                  Simulate Failed Payment
                </button>
              </div>
              {sandboxMsg ? <p className="nd-mono" style={{ fontSize: "0.78rem", marginTop: "0.75rem" }}>{sandboxMsg}</p> : null}
            </div>
          ) : null}

          <button
            type="button"
            className="nd-btn nd-btn-outline"
            style={{ marginTop: "1.25rem" }}
            onClick={() => setConfirmation(null)}
          >
            Book Another Slot
          </button>
        </div>
      ) : (
        <form onSubmit={handleBook} style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
          <div className="nd-notice" style={{ display: "flex", alignItems: "center", gap: "0.7rem", fontSize: "0.84rem" }}>
            <ShieldCheck size={18} style={{ flexShrink: 0, color: "var(--accent-brass)" }} />
            <span>
              {paymentMode === "DISABLED" || consultationFeeInr <= 0
                ? "Paid checkout is currently disabled pending fee confirmation. Requests reserve the slot atomically without online payment."
                : `Payment mode: ${paymentMode}. Configured fee: INR ${consultationFeeInr}.`}
            </span>
          </div>

          {error ? <div className="nd-notice nd-notice-err" role="alert">{error}</div> : null}

          {/* Step 1: Mode, Service & Counsel */}
          <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
            <div className="nd-field">
              <span className="nd-label">Consultation Mode</span>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: "0.65rem", maxWidth: "460px" }}>
                <button
                  type="button"
                  className={`nd-btn ${mode === "ONLINE" ? "nd-btn-ink" : "nd-btn-outline"}`}
                  onClick={() => setMode("ONLINE")}
                >
                  Online Video / Call
                </button>
                <button
                  type="button"
                  className={`nd-btn ${mode === "IN_PERSON" ? "nd-btn-ink" : "nd-btn-outline"}`}
                  onClick={() => setMode("IN_PERSON")}
                >
                  In-Person Visit
                </button>
              </div>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: "1rem" }}>
              <div className="nd-field">
                <label className="nd-label" htmlFor="apt-service">Practice Area</label>
                <select id="apt-service" className="nd-select" value={serviceId} onChange={(e) => setServiceId(e.target.value)}>
                  <option value="">General Legal Consultation</option>
                  {services.map((s) => (
                    <option key={s.id} value={s.id}>{s.title}</option>
                  ))}
                </select>
              </div>

              <div className="nd-field">
                <label className="nd-label" htmlFor="apt-advocate">Counsel Desk Preference</label>
                <select id="apt-advocate" className="nd-select" value={advocateId} onChange={(e) => setAdvocateId(e.target.value)}>
                  <option value="">Any Available Counsel Slot</option>
                  {advocates.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.fullName}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Step 2: Date & Live Slots */}
          <div style={{ borderTop: "1px solid var(--rule-hairline)", paddingTop: "1.25rem" }}>
            <div className="nd-slot-grid">
              <div className="nd-field">
                <label className="nd-label" htmlFor="apt-date" style={{ display: "flex", alignItems: "center", gap: "0.4rem" }}>
                  <Calendar size={14} /> Select Date ({timezone})
                </label>
                <input
                  id="apt-date"
                  type="date"
                  className="nd-input"
                  value={dateIso}
                  min={new Date().toISOString().slice(0, 10)}
                  onChange={(e) => setDateIso(e.target.value)}
                />
              </div>

              <div className="nd-field">
                <span className="nd-label" style={{ display: "flex", alignItems: "center", gap: "0.4rem" }}>
                  <Clock size={14} /> Available Slots
                </span>
                {loadingSlots ? (
                  <p className="nd-mono" style={{ fontSize: "0.78rem", color: "var(--ink-muted)" }}>Checking live calendar...</p>
                ) : slots.length === 0 ? (
                  <p style={{ fontSize: "0.86rem", color: "var(--ink-muted)", margin: "0.4rem 0" }}>
                    No slots configured for this date (Sundays or closed days). Try Monday–Saturday.
                  </p>
                ) : (
                  <div style={{ display: "flex", flexWrap: "wrap", gap: "0.55rem" }}>
                    {slots.map((slot) => {
                      const active = selectedSlot === slot.startIso;
                      return (
                        <button
                          key={slot.startIso}
                          type="button"
                          disabled={!slot.available}
                          onClick={() => setSelectedSlot(slot.startIso)}
                          className={`nd-btn ${active ? "nd-btn-primary" : "nd-btn-outline"}`}
                          style={{
                            padding: "0.55rem 0.85rem",
                            fontSize: "0.78rem",
                            minHeight: "38px",
                            fontFamily: "var(--font-mono)",
                            opacity: slot.available ? 1 : 0.38,
                            textDecoration: slot.available ? "none" : "line-through",
                          }}
                          title={slot.reason}
                        >
                          {slot.labelLocal}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Step 3: Contact Details */}
          <div style={{ borderTop: "1px solid var(--rule-hairline)", paddingTop: "1.25rem", display: "flex", flexDirection: "column", gap: "1rem" }}>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))", gap: "1rem" }}>
              <div className="nd-field">
                <label className="nd-label" htmlFor="apt-name">Full Name *</label>
                <input id="apt-name" className="nd-input" required value={clientName} onChange={(e) => setClientName(e.target.value)} />
              </div>
              <div className="nd-field">
                <label className="nd-label" htmlFor="apt-email">Email *</label>
                <input id="apt-email" type="email" className="nd-input" required value={clientEmail} onChange={(e) => setClientEmail(e.target.value)} />
              </div>
              <div className="nd-field">
                <label className="nd-label" htmlFor="apt-phone">Phone *</label>
                <input id="apt-phone" type="tel" className="nd-input" required value={clientPhone} onChange={(e) => setClientPhone(e.target.value)} />
              </div>
            </div>
            <div className="nd-field">
              <label className="nd-label" htmlFor="apt-city">City &amp; State</label>
              <input id="apt-city" className="nd-input" value={clientCity} onChange={(e) => setClientCity(e.target.value)} />
            </div>
            <div className="nd-field">
              <label className="nd-label" htmlFor="apt-summary">Brief Matter Context (Avoid sensitive originals) *</label>
              <textarea id="apt-summary" className="nd-textarea" required value={matterSummary} onChange={(e) => setMatterSummary(e.target.value)} placeholder="State the general topic (e.g., review of lease draft, notice timeline query)." />
            </div>
            <label style={{ display: "flex", gap: "0.65rem", alignItems: "flex-start", fontSize: "0.84rem", color: "var(--ink-secondary)", cursor: "pointer" }}>
              <input type="checkbox" checked={consentGiven} onChange={(e) => setConsentGiven(e.target.checked)} style={{ marginTop: "0.2rem" }} />
              <span>I acknowledge the Legal Disclaimer and Privacy Policy; preliminary scheduling does not create a permanent retainer.</span>
            </label>
            <div>
              <button type="submit" className="nd-btn nd-btn-primary" disabled={submitting || !selectedSlot}>
                {submitting ? "Reserving slot..." : "Confirm Appointment Request"}
              </button>
            </div>
          </div>
        </form>
      )}

      {/* Self-service Cancellation */}
      <div style={{ borderTop: "1px solid var(--rule-strong)", paddingTop: "1.5rem" }}>
        <button
          type="button"
          className="nd-btn nd-btn-outline"
          style={{ fontSize: "0.8rem", padding: "0.5rem 1rem", minHeight: "36px" }}
          onClick={() => setShowCancelForm((v) => !v)}
        >
          <XCircle size={15} /> {showCancelForm ? "Hide Cancellation Form" : "Cancel an Existing Booking"}
        </button>

        {showCancelForm ? (
          <form onSubmit={handleCancelSubmit} style={{ marginTop: "1.2rem", display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "0.85rem", alignItems: "end" }}>
            <div className="nd-field">
              <label className="nd-label" htmlFor="cancel-ref">Booking Reference</label>
              <input id="cancel-ref" className="nd-input" required placeholder="ND-APT-2026-..." value={cancelRef} onChange={(e) => setCancelRef(e.target.value)} />
            </div>
            <div className="nd-field">
              <label className="nd-label" htmlFor="cancel-tok">Cancellation Token</label>
              <input id="cancel-tok" className="nd-input" required value={cancelToken} onChange={(e) => setCancelToken(e.target.value)} />
            </div>
            <button type="submit" className="nd-btn nd-btn-ink">Release Slot</button>
            {cancelFeedback ? (
              <div style={{ gridColumn: "1 / -1" }} className={`nd-notice ${cancelFeedback.ok ? "nd-notice-ok" : "nd-notice-err"}`}>
                {cancelFeedback.msg}
              </div>
            ) : null}
          </form>
        ) : null}
      </div>

    </div>
  );
}
