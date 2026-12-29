"use client";

import { useState } from "react";
import { CheckCircle2, Upload } from "lucide-react";

export function CareerApplyForm({
  opportunities,
  preselectedId = "",
}: {
  opportunities: { id: string; title: string; employmentType: string }[];
  preselectedId?: string;
}) {
  const [opportunityId, setOpportunityId] = useState(preselectedId || opportunities[0]?.id || "");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [currentLocation, setCurrentLocation] = useState("");
  const [barEnrolmentInfo, setBarEnrolmentInfo] = useState("");
  const [coverLetter, setCoverLetter] = useState("");
  const [consentGiven, setConsentGiven] = useState(false);
  const [resume, setResume] = useState<File | null>(null);
  const [supportingDoc, setSupportingDoc] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [refNumber, setRefNumber] = useState("");

  if (opportunities.length === 0) {
    return (
      <div className="nd-notice">
        There are currently no published live vacancies accepting applications. Once the
        organisation approves and publishes a position from the Admin Panel, the secure application
        form activates automatically here.
      </div>
    );
  }

  if (refNumber) {
    return (
      <div className="nd-notice nd-notice-ok" role="status" style={{ padding: "1.75rem" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "0.55rem", marginBottom: "0.5rem" }}>
          <CheckCircle2 size={20} />
          <strong>Application Received &amp; Documents Stored Privately</strong>
        </div>
        <p style={{ margin: "0 0 0.75rem" }}>
          Your résumé has been placed in non-public recruitment storage accessible solely to
          authorised staff. Tracking reference:
        </p>
        <div className="nd-mono" style={{ padding: "0.5rem 0.85rem", background: "var(--bg-elevated)", border: "1px solid var(--rule-strong)", display: "inline-block" }}>
          {refNumber}
        </div>
      </div>
    );
  }

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resume) {
      setError("Please attach your résumé (PDF, DOC, or DOCX).");
      return;
    }
    setSubmitting(true);
    setError("");
    const fd = new FormData();
    fd.set("opportunityId", opportunityId);
    fd.set("fullName", fullName);
    fd.set("email", email);
    fd.set("phone", phone);
    fd.set("currentLocation", currentLocation);
    fd.set("barEnrolmentInfo", barEnrolmentInfo);
    fd.set("coverLetter", coverLetter);
    fd.set("consentGiven", consentGiven ? "true" : "false");
    fd.set("resume", resume);
    if (supportingDoc) fd.set("supportingDoc", supportingDoc);

    try {
      const res = await fetch("/api/careers/apply", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Application could not be submitted.");
        return;
      }
      setRefNumber(data.referenceNumber);
    } catch {
      setError("Network error while uploading application.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={onSubmit} style={{ display: "flex", flexDirection: "column", gap: "1.15rem" }}>
      {error ? <div className="nd-notice nd-notice-err" role="alert">{error}</div> : null}

      <div className="nd-field">
        <label className="nd-label" htmlFor="app-opp">Position *</label>
        <select id="app-opp" className="nd-select" value={opportunityId} onChange={(e) => setOpportunityId(e.target.value)} required>
          {opportunities.map((o) => (
            <option key={o.id} value={o.id}>{o.title} ({o.employmentType.replace("_", " ")})</option>
          ))}
        </select>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "1rem" }}>
        <div className="nd-field">
          <label className="nd-label" htmlFor="app-name">Full Name *</label>
          <input id="app-name" className="nd-input" required value={fullName} onChange={(e) => setFullName(e.target.value)} />
        </div>
        <div className="nd-field">
          <label className="nd-label" htmlFor="app-email">Email *</label>
          <input id="app-email" type="email" className="nd-input" required value={email} onChange={(e) => setEmail(e.target.value)} />
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "1rem" }}>
        <div className="nd-field">
          <label className="nd-label" htmlFor="app-phone">Telephone</label>
          <input id="app-phone" type="tel" className="nd-input" value={phone} onChange={(e) => setPhone(e.target.value)} />
        </div>
        <div className="nd-field">
          <label className="nd-label" htmlFor="app-loc">Current City</label>
          <input id="app-loc" className="nd-input" value={currentLocation} onChange={(e) => setCurrentLocation(e.target.value)} />
        </div>
        <div className="nd-field">
          <label className="nd-label" htmlFor="app-bar">Bar Enrolment / University</label>
          <input id="app-bar" className="nd-input" value={barEnrolmentInfo} onChange={(e) => setBarEnrolmentInfo(e.target.value)} />
        </div>
      </div>

      <div className="nd-field">
        <label className="nd-label" htmlFor="app-resume" style={{ display: "flex", alignItems: "center", gap: "0.4rem" }}>
          <Upload size={14} /> Résumé / CV (PDF, DOC, or DOCX — max 5 MB) *
        </label>
        <input id="app-resume" type="file" accept=".pdf,.doc,.docx" className="nd-input" required onChange={(e) => setResume(e.target.files?.[0] ?? null)} />
      </div>

      <div className="nd-field">
        <label className="nd-label" htmlFor="app-support">Writing Sample / Supporting Document (Optional, max 5 MB)</label>
        <input id="app-support" type="file" accept=".pdf,.doc,.docx" className="nd-input" onChange={(e) => setSupportingDoc(e.target.files?.[0] ?? null)} />
      </div>

      <div className="nd-field">
        <label className="nd-label" htmlFor="app-cover">Brief Cover Note</label>
        <textarea id="app-cover" className="nd-textarea" value={coverLetter} onChange={(e) => setCoverLetter(e.target.value)} />
      </div>

      <label style={{ display: "flex", gap: "0.65rem", alignItems: "flex-start", fontSize: "0.84rem", color: "var(--ink-secondary)", cursor: "pointer" }}>
        <input type="checkbox" checked={consentGiven} onChange={(e) => setConsentGiven(e.target.checked)} style={{ marginTop: "0.2rem" }} />
        <span>I consent to secure private storage and review of my application files for recruitment under the Privacy Policy retention schedule.</span>
      </label>

      <div>
        <button type="submit" className="nd-btn nd-btn-primary" disabled={submitting}>
          {submitting ? "Uploading securely..." : "Submit Application"}
        </button>
      </div>
    </form>
  );
}
