"use client";

import { useState } from "react";
import { CheckCircle2 } from "lucide-react";
import { Locale } from "@/lib/i18n";

interface ServiceOption {
  id: string;
  title: string;
}

export function EnquiryForm({
  services,
  preselectedServiceId = "",
  sourceType = "CONTACT",
  locale = "en",
}: {
  services: ServiceOption[];
  preselectedServiceId?: string;
  sourceType?: "CONTACT" | "SERVICE" | "CONSULTATION";
  locale?: Locale;
}) {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [city, setCity] = useState("");
  const [serviceId, setServiceId] = useState(preselectedServiceId);
  const [preferredContact, setPreferredContact] = useState<"EMAIL" | "PHONE" | "ONLINE">("EMAIL");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [consentGiven, setConsentGiven] = useState(false);
  const [websiteHoneypot, setWebsiteHoneypot] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});
  const [successRef, setSuccessRef] = useState<string | null>(null);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError("");
    setFieldErrors({});

    try {
      const res = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName,
          email,
          phone,
          city,
          serviceId: serviceId || null,
          sourceType,
          preferredContact,
          preferredLocale: locale,
          subject,
          message,
          consentGiven,
          websiteHoneypot,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to submit enquiry. Please review the form.");
        if (data.fields) setFieldErrors(data.fields);
        return;
      }
      setSuccessRef(data.referenceNumber);
      setFullName("");
      setEmail("");
      setPhone("");
      setCity("");
      setSubject("");
      setMessage("");
      setConsentGiven(false);
    } catch {
      setError("Network error occurred. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  if (successRef) {
    return (
      <div className="nd-notice nd-notice-ok" role="status" aria-live="polite" style={{ padding: "1.75rem" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "0.6rem", marginBottom: "0.65rem" }}>
          <CheckCircle2 size={20} />
          <strong style={{ fontSize: "1.05rem" }}>Enquiry Recorded Successfully</strong>
        </div>
        <p style={{ margin: "0 0 0.75rem" }}>
          Your submission has been stored securely in our chambers enquiry register. Please retain
          your unique tracking reference below:
        </p>
        <div
          className="nd-mono"
          style={{
            display: "inline-block",
            padding: "0.55rem 0.9rem",
            background: "var(--bg-elevated)",
            border: "1px solid var(--rule-strong)",
            fontSize: "0.95rem",
            fontWeight: 600,
          }}
        >
          {successRef}
        </div>
        <div style={{ marginTop: "1.25rem" }}>
          <button
            type="button"
            className="nd-btn nd-btn-outline"
            onClick={() => setSuccessRef(null)}
          >
            Submit Another Enquiry
          </button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} noValidate style={{ display: "flex", flexDirection: "column", gap: "1.2rem" }}>
      {/* Anti-spam honeypot */}
      <div className="nd-hp" aria-hidden="true">
        <label htmlFor="nd-website-hp">Leave this blank</label>
        <input
          id="nd-website-hp"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={websiteHoneypot}
          onChange={(e) => setWebsiteHoneypot(e.target.value)}
        />
      </div>

      {error ? (
        <div className="nd-notice nd-notice-err" role="alert">
          {error}
        </div>
      ) : null}

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "1rem" }}>
        <div className="nd-field">
          <label className="nd-label" htmlFor="enq-name">Full Name *</label>
          <input id="enq-name" className="nd-input" required value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder="Your full name" />
          {fieldErrors.fullName ? <span className="nd-field-error">{fieldErrors.fullName[0]}</span> : null}
        </div>
        <div className="nd-field">
          <label className="nd-label" htmlFor="enq-email">Email Address *</label>
          <input id="enq-email" type="email" className="nd-input" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" />
          {fieldErrors.email ? <span className="nd-field-error">{fieldErrors.email[0]}</span> : null}
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "1rem" }}>
        <div className="nd-field">
          <label className="nd-label" htmlFor="enq-phone">Telephone (Optional)</label>
          <input id="enq-phone" type="tel" className="nd-input" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+91 ..." />
        </div>
        <div className="nd-field">
          <label className="nd-label" htmlFor="enq-city">City / Jurisdiction</label>
          <input id="enq-city" className="nd-input" value={city} onChange={(e) => setCity(e.target.value)} placeholder="e.g. New Delhi, Chandigarh" />
        </div>
        <div className="nd-field">
          <label className="nd-label" htmlFor="enq-pref">Preferred Response</label>
          <select id="enq-pref" className="nd-select" value={preferredContact} onChange={(e) => setPreferredContact(e.target.value as "EMAIL" | "PHONE" | "ONLINE")}>
            <option value="EMAIL">Email</option>
            <option value="PHONE">Telephone</option>
            <option value="ONLINE">Online Call</option>
          </select>
        </div>
      </div>

      <div className="nd-field">
        <label className="nd-label" htmlFor="enq-service">Related Legal Service</label>
        <select id="enq-service" className="nd-select" value={serviceId} onChange={(e) => setServiceId(e.target.value)}>
          <option value="">General Enquiry / Unsure</option>
          {services.map((s) => (
            <option key={s.id} value={s.id}>{s.title}</option>
          ))}
        </select>
      </div>

      <div className="nd-field">
        <label className="nd-label" htmlFor="enq-subject">Subject *</label>
        <input id="enq-subject" className="nd-input" required value={subject} onChange={(e) => setSubject(e.target.value)} placeholder="Concise heading for your enquiry" />
        {fieldErrors.subject ? <span className="nd-field-error">{fieldErrors.subject[0]}</span> : null}
      </div>

      <div className="nd-field">
        <label className="nd-label" htmlFor="enq-message">Brief Summary (Non-sensitive context only) *</label>
        <textarea id="enq-message" className="nd-textarea" required value={message} onChange={(e) => setMessage(e.target.value)} placeholder="Please describe the nature of your question without sharing passwords, card details, or confidential original records." />
        {fieldErrors.message ? <span className="nd-field-error">{fieldErrors.message[0]}</span> : null}
      </div>

      <label style={{ display: "flex", alignItems: "flex-start", gap: "0.65rem", fontSize: "0.84rem", color: "var(--ink-secondary)", cursor: "pointer" }}>
        <input type="checkbox" checked={consentGiven} onChange={(e) => setConsentGiven(e.target.checked)} style={{ marginTop: "0.2rem", width: "16px", height: "16px" }} />
        <span>
          I understand this enquiry is informational, does not create an advocate-client relationship, and consent to processing these details per the Privacy Policy.
        </span>
      </label>
      {fieldErrors.consentGiven ? <span className="nd-field-error">{fieldErrors.consentGiven[0]}</span> : null}

      <div>
        <button type="submit" className="nd-btn nd-btn-primary" disabled={submitting}>
          {submitting ? "Submitting securely..." : "Submit Enquiry"}
        </button>
      </div>
    </form>
  );
}
