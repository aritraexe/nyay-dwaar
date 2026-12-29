"use client";

import { useCallback, useEffect, useState } from "react";
import { Download, ShieldCheck } from "lucide-react";
import styles from "./AdminConsole.module.css";

/* eslint-disable @typescript-eslint/no-explicit-any */

export function TeamPanel() {
  const [members, setMembers] = useState<any[]>([]);
  const [editing, setEditing] = useState<any>(null);
  const [msg, setMsg] = useState("");

  const load = useCallback(async () => {
    const res = await fetch("/api/admin/team");
    if (res.ok) { const d = await res.json(); setMembers(d.members); }
  }, []);

  useEffect(() => { load(); }, [load]);

  const save = async () => {
    const res = await fetch("/api/admin/team", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(editing) });
    if (res.ok) { setMsg("Profile saved."); setEditing(null); load(); }
  };

  return (
    <div className={styles.panel}>
      <h2 className={styles.panelTitle}><span>Advocates &amp; Team Directory</span></h2>
      {msg ? <div className="nd-notice nd-notice-ok" style={{ marginBottom: "1rem" }}>{msg}</div> : null}
      {editing ? (
        <div style={{ display: "grid", gap: "0.75rem", padding: "1.1rem", background: "var(--bg-surface)", border: "2px solid var(--accent-primary)", marginBottom: "1.25rem" }}>
          <input className="nd-input" placeholder="Full Name" value={editing.fullName} onChange={(e) => setEditing({ ...editing, fullName: e.target.value })} />
          <input className="nd-input" placeholder="Designation" value={editing.designation} onChange={(e) => setEditing({ ...editing, designation: e.target.value })} />
          <input className="nd-input" placeholder="Qualifications" value={editing.qualifications} onChange={(e) => setEditing({ ...editing, qualifications: e.target.value })} />
          <input className="nd-input" placeholder="Bar Council Enrolment No." value={editing.enrolmentNumber} onChange={(e) => setEditing({ ...editing, enrolmentNumber: e.target.value })} />
          <textarea className="nd-textarea" value={editing.biography} onChange={(e) => setEditing({ ...editing, biography: e.target.value })} />
          <div style={{ display: "flex", gap: "1.2rem", flexWrap: "wrap", fontSize: "0.84rem" }}>
            <label><input type="checkbox" checked={!editing.isProvisional} onChange={(e) => setEditing({ ...editing, isProvisional: !e.target.checked })} /> Verified Non-Placeholder</label>
            <label><input type="checkbox" checked={editing.isPublished} onChange={(e) => setEditing({ ...editing, isPublished: e.target.checked })} /> Published</label>
          </div>
          <div style={{ display: "flex", gap: "0.5rem" }}>
            <button type="button" className="nd-btn nd-btn-primary" onClick={save}>Save Profile</button>
            <button type="button" className="nd-btn nd-btn-outline" onClick={() => setEditing(null)}>Cancel</button>
          </div>
        </div>
      ) : null}
      <div className="nd-table-wrap">
        <table className="nd-table">
          <thead><tr><th>Name</th><th>Role</th><th>Verification</th><th>Action</th></tr></thead>
          <tbody>
            {members.map((m) => (
              <tr key={m.id}>
                <td><strong>{m.fullName}</strong><br /><span style={{ fontSize: "0.78rem", color: "var(--ink-muted)" }}>{m.designation}</span></td>
                <td>{m.roleType}</td>
                <td><span className={`${styles.badge} ${m.isProvisional ? styles.badgeWarn : styles.badgeOk}`}>{m.isProvisional ? "Provisional Slot" : "Verified"}</span></td>
                <td><button type="button" className="nd-btn nd-btn-outline" style={{ minHeight: "28px", padding: "0.2rem 0.6rem", fontSize: "0.74rem" }} onClick={() => setEditing({ ...m })}>Edit</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function CareersAdminPanel() {
  const [data, setData] = useState<{ opportunities: any[]; applications: any[] }>({ opportunities: [], applications: [] });
  const [msg, setMsg] = useState("");

  const load = useCallback(async () => {
    const res = await fetch("/api/admin/careers");
    if (res.ok) setData(await res.json());
  }, []);

  useEffect(() => { load(); }, [load]);

  const tryPublish = async (opp: any, nextStatus: string) => {
    const res = await fetch("/api/admin/careers", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: opp.id, status: nextStatus, isPlaceholder: opp.isPlaceholder }) });
    const d = await res.json();
    setMsg(res.ok ? `Opportunity updated to ${nextStatus}.` : d.error || "Blocked by placeholder guard.");
    load();
  };

  return (
    <div>
      {msg ? <div className="nd-notice" style={{ marginBottom: "1rem" }}>{msg}</div> : null}
      <div className={styles.panel}>
        <h2 className={styles.panelTitle}><span>Job Opportunities &amp; Templates</span></h2>
        <div className="nd-table-wrap">
          <table className="nd-table">
            <thead><tr><th>Role</th><th>Type</th><th>Status</th><th>Apps</th><th>Action</th></tr></thead>
            <tbody>
              {data.opportunities.map((o) => (
                <tr key={o.id}>
                  <td><strong>{o.title}</strong><br /><span style={{ fontSize: "0.76rem", color: "var(--ink-muted)" }}>{o.department}</span></td>
                  <td>{o.employmentType}</td>
                  <td><span className={`${styles.badge} ${o.status === "PUBLISHED" ? styles.badgeOk : styles.badgeWarn}`}>{o.status}</span></td>
                  <td>{o._count?.applications ?? 0}</td>
                  <td><button type="button" className="nd-btn nd-btn-outline" style={{ minHeight: "28px", padding: "0.2rem 0.6rem", fontSize: "0.72rem" }} onClick={() => tryPublish(o, o.status === "PUBLISHED" ? "CLOSED" : "PUBLISHED")}>{o.status === "PUBLISHED" ? "Close" : "Publish"}</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className={styles.panel}>
        <h2 className={styles.panelTitle}><span>Submitted Applications (Private Résumé Storage)</span></h2>
        <div className="nd-table-wrap">
          <table className="nd-table">
            <thead><tr><th>Ref</th><th>Candidate</th><th>Position</th><th>Status</th><th>Private Résumé</th></tr></thead>
            <tbody>
              {data.applications.length === 0 ? (
                <tr><td colSpan={5} style={{ textAlign: "center", padding: "1.5rem", color: "var(--ink-muted)" }}>No applications submitted yet.</td></tr>
              ) : data.applications.map((app) => (
                <tr key={app.id}>
                  <td className="nd-mono" style={{ fontSize: "0.74rem" }}>{app.referenceNumber}</td>
                  <td><strong>{app.fullName}</strong><br /><span style={{ fontSize: "0.76rem" }}>{app.email}</span></td>
                  <td>{app.opportunity?.title}</td>
                  <td>
                    <select className="nd-select" style={{ minHeight: "30px", fontSize: "0.76rem" }} value={app.status} onChange={async (e) => {
                      await fetch("/api/admin/careers", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ kind: "APPLICATION", id: app.id, status: e.target.value }) });
                      load();
                    }}>
                      {["RECEIVED", "SCREENING", "SHORTLISTED", "INTERVIEW", "OFFERED", "REJECTED", "ARCHIVED"].map((s) => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </td>
                  <td>
                    <a href={`/api/admin/documents/${app.resumeDoc.id}`} className="nd-btn nd-btn-outline" style={{ minHeight: "28px", padding: "0.2rem 0.6rem", fontSize: "0.72rem" }}>
                      <Download size={12} /> Download
                    </a>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export function SettingsSeoPanel() {
  const [settings, setSettings] = useState<any>(null);
  const [redirects, setRedirects] = useState<any[]>([]);
  const [newSrc, setNewSrc] = useState("");
  const [newTgt, setNewTgt] = useState("");
  const [msg, setMsg] = useState("");

  const load = useCallback(async () => {
    const res = await fetch("/api/admin/settings");
    if (res.ok) {
      const d = await res.json();
      setSettings(d.settings);
      setRedirects(d.redirects);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const save = async () => {
    const res = await fetch("/api/admin/settings", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(settings) });
    const d = await res.json();
    setMsg(res.ok ? "Site settings updated." : d.error || "Failed.");
    if (res.ok) {
      document.documentElement.setAttribute("data-accent", settings.accentToken);
      load();
    }
  };

  const addRedirect = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/settings", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ kind: "REDIRECT", sourcePath: newSrc, targetPath: newTgt, statusCode: 301 }) });
    if (res.ok) { setNewSrc(""); setNewTgt(""); setMsg("Redirect rule added."); load(); }
  };

  if (!settings) return <p className="nd-mono">Loading settings...</p>;

  return (
    <div>
      {msg ? <div className="nd-notice" style={{ marginBottom: "1rem" }}>{msg}</div> : null}
      <div className={styles.panel}>
        <h2 className={styles.panelTitle}><span>Brand, Placeholders &amp; Appearance Settings</span></h2>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: "1rem", marginBottom: "1.25rem" }}>
          <div className="nd-field"><label className="nd-label">Brand Name</label><input className="nd-input" value={settings.brandName} onChange={(e) => setSettings({ ...settings, brandName: e.target.value })} /></div>
          <div className="nd-field"><label className="nd-label">Legal Entity Name</label><input className="nd-input" value={settings.legalEntityName} onChange={(e) => setSettings({ ...settings, legalEntityName: e.target.value })} /></div>
          <div className="nd-field"><label className="nd-label">Primary Email</label><input className="nd-input" value={settings.primaryEmail} onChange={(e) => setSettings({ ...settings, primaryEmail: e.target.value })} /></div>
          <div className="nd-field"><label className="nd-label">Primary Phone</label><input className="nd-input" value={settings.primaryPhone} onChange={(e) => setSettings({ ...settings, primaryPhone: e.target.value })} /></div>
          <div className="nd-field"><label className="nd-label">Business Hours</label><input className="nd-input" value={settings.businessHours} onChange={(e) => setSettings({ ...settings, businessHours: e.target.value })} /></div>
          <div className="nd-field"><label className="nd-label">Canonical Domain URL</label><input className="nd-input" value={settings.domainUrl} onChange={(e) => setSettings({ ...settings, domainUrl: e.target.value })} /></div>
          <div className="nd-field"><label className="nd-label">WhatsApp Number (leave blank to hide)</label><input className="nd-input" value={settings.whatsappNumber} onChange={(e) => setSettings({ ...settings, whatsappNumber: e.target.value })} /></div>
          <div className="nd-field">
            <label className="nd-label">Design-System Accent Token</label>
            <select className="nd-select" value={settings.accentToken} onChange={(e) => setSettings({ ...settings, accentToken: e.target.value })}>
              <option value="oxblood">Judicial Oxblood (Default)</option>
              <option value="terracotta">Terracotta Seal</option>
              <option value="slate">Mineral Slate</option>
              <option value="bronze">Aged Bronze</option>
            </select>
          </div>
        </div>
        <div style={{ display: "flex", gap: "1.4rem", flexWrap: "wrap", fontSize: "0.86rem", marginBottom: "1.25rem" }}>
          <label><input type="checkbox" checked={settings.bciGateEnabled} onChange={(e) => setSettings({ ...settings, bciGateEnabled: e.target.checked })} /> BCI Rule 36 First-Visit Gate</label>
          <label><input type="checkbox" checked={settings.whatsappEnabled} onChange={(e) => setSettings({ ...settings, whatsappEnabled: e.target.checked })} /> Enable WhatsApp Link</label>
          <label><input type="checkbox" checked={settings.allowThemeToggle} onChange={(e) => setSettings({ ...settings, allowThemeToggle: e.target.checked })} /> Allow Dark/Light Toggle</label>
        </div>
        <button type="button" className="nd-btn nd-btn-primary" onClick={save}>Save Configuration</button>
      </div>

      <div className={styles.panel}>
        <h2 className={styles.panelTitle}><span>SEO Redirects (301/302)</span></h2>
        <form onSubmit={addRedirect} style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap", marginBottom: "1rem" }}>
          <input className="nd-input" style={{ maxWidth: "240px" }} placeholder="/old-slug" required value={newSrc} onChange={(e) => setNewSrc(e.target.value)} />
          <input className="nd-input" style={{ maxWidth: "240px" }} placeholder="/services" required value={newTgt} onChange={(e) => setNewTgt(e.target.value)} />
          <button type="submit" className="nd-btn nd-btn-ink">Add Redirect</button>
        </form>
        {redirects.map((r) => (
          <div key={r.id} className="nd-mono" style={{ fontSize: "0.78rem", padding: "0.45rem 0", borderBottom: "1px solid var(--rule-hairline)" }}>
            {r.statusCode}: {r.sourcePath} → {r.targetPath}
          </div>
        ))}
      </div>
    </div>
  );
}

export function SecurityPanel() {
  const [data, setData] = useState<any>(null);
  const [mfaSetup, setMfaSetup] = useState<{ secret: string; qrDataUrl: string } | null>(null);
  const [totpCode, setTotpCode] = useState("");
  const [recovery, setRecovery] = useState<string[]>([]);
  const [msg, setMsg] = useState("");

  const load = useCallback(async () => {
    const res = await fetch("/api/admin/security");
    if (res.ok) setData(await res.json());
  }, []);

  useEffect(() => { load(); }, [load]);

  const initMfa = async () => {
    const res = await fetch("/api/admin/security", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "MFA_INIT" }) });
    if (res.ok) setMfaSetup(await res.json());
  };

  const enableMfa = async () => {
    const res = await fetch("/api/admin/security", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "MFA_ENABLE", code: totpCode }) });
    const d = await res.json();
    if (res.ok) {
      setRecovery(d.recoveryCodes);
      setMfaSetup(null);
      setMsg("TOTP Multi-Factor Authentication activated!");
      load();
    } else setMsg(d.error || "Invalid code.");
  };

  if (!data) return <p className="nd-mono">Loading security console...</p>;

  return (
    <div>
      {msg ? <div className="nd-notice nd-notice-ok" style={{ marginBottom: "1rem" }}>{msg}</div> : null}
      <div className={styles.panel}>
        <h2 className={styles.panelTitle}>
          <span style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}><ShieldCheck size={18} /> Multi-Factor Authentication (TOTP)</span>
          <span className={`${styles.badge} ${data.me.mfaEnabled ? styles.badgeOk : styles.badgeWarn}`}>{data.me.mfaEnabled ? "Enabled" : "Not Enabled"}</span>
        </h2>
        {!data.me.mfaEnabled && !mfaSetup ? (
          <button type="button" className="nd-btn nd-btn-primary" onClick={initMfa}>Set Up Authenticator App (QR)</button>
        ) : null}
        {mfaSetup ? (
          <div style={{ display: "flex", gap: "1.5rem", flexWrap: "wrap", alignItems: "center" }}>
            <img src={mfaSetup.qrDataUrl} alt="TOTP MFA QR Code" width={180} height={180} style={{ border: "1px solid var(--rule-hairline)" }} />
            <div style={{ display: "grid", gap: "0.65rem", maxWidth: "320px" }}>
              <div className="nd-mono" style={{ fontSize: "0.76rem", wordBreak: "break-all" }}>Secret: {mfaSetup.secret}</div>
              <input className="nd-input nd-mono" placeholder="Enter 6-digit code" value={totpCode} onChange={(e) => setTotpCode(e.target.value)} />
              <button type="button" className="nd-btn nd-btn-primary" onClick={enableMfa}>Verify &amp; Activate MFA</button>
            </div>
          </div>
        ) : null}
        {recovery.length > 0 ? (
          <div className="nd-notice nd-notice-warn" style={{ marginTop: "1rem" }}>
            <strong>Save these single-use recovery codes privately:</strong>
            <div className="nd-mono" style={{ marginTop: "0.4rem", display: "flex", gap: "0.6rem", flexWrap: "wrap" }}>
              {recovery.map((c) => <span key={c} style={{ background: "var(--bg-elevated)", padding: "0.2rem 0.5rem" }}>{c}</span>)}
            </div>
          </div>
        ) : null}
      </div>

      {data.me.canManageUsers ? (
        <div className={styles.panel}>
          <h2 className={styles.panelTitle}><span>Staff Accounts &amp; RBAC Roles</span></h2>
          <div className="nd-table-wrap">
            <table className="nd-table">
              <thead><tr><th>Name</th><th>Email</th><th>Role</th><th>MFA</th><th>Status</th></tr></thead>
              <tbody>
                {data.users.map((u: any) => (
                  <tr key={u.id}>
                    <td>{u.fullName}</td>
                    <td>{u.email}</td>
                    <td><span className={styles.badge}>{u.role?.name}</span></td>
                    <td>{u.mfaEnabled ? "Yes" : "No"}</td>
                    <td>{u.isActive ? "Active" : "Disabled"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : null}

      <div className={styles.panel}>
        <h2 className={styles.panelTitle}><span>Audit Trail (Sensitive Data Redacted)</span></h2>
        <div className="nd-table-wrap">
          <table className="nd-table">
            <thead><tr><th>Timestamp</th><th>Actor</th><th>Action</th><th>Entity</th><th>Severity</th></tr></thead>
            <tbody>
              {data.auditEvents.map((a: any) => (
                <tr key={a.id}>
                  <td className="nd-mono" style={{ fontSize: "0.72rem" }}>{new Date(a.createdAt).toLocaleString()}</td>
                  <td>{a.actorLabel}</td>
                  <td className="nd-mono" style={{ fontSize: "0.74rem" }}>{a.action}</td>
                  <td>{a.entityType}</td>
                  <td><span className={`${styles.badge} ${a.severity === "SECURITY" ? styles.badgeErr : ""}`}>{a.severity}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
