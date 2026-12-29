"use client";

import { useCallback, useEffect, useState } from "react";
import { CheckCircle2, Download, RefreshCw } from "lucide-react";
import styles from "./AdminConsole.module.css";

/* eslint-disable @typescript-eslint/no-explicit-any */

export function OverviewPanel({ onNavigate }: { onNavigate: (tab: string) => void }) {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    const res = await fetch("/api/admin/overview");
    if (res.ok) setData(await res.json());
    setLoading(false);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const toggleChecklist = async (id: string, nextVal: boolean) => {
    const res = await fetch("/api/admin/settings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ kind: "CHECKLIST", id, isCompleted: nextVal }),
    });
    if (res.ok) {
      setToast("Checklist status updated.");
      load();
    }
  };

  if (loading || !data) return <p className="nd-mono" style={{ fontSize: "0.82rem" }}>Loading live database overview...</p>;
  const m = data.metrics;
  const pct = m.checklistTotal ? Math.round((m.checklistCompleted / m.checklistTotal) * 100) : 0;

  return (
    <div>
      {toast ? <div className="nd-notice nd-notice-ok" style={{ marginBottom: "1rem" }}>{toast}</div> : null}

      <div className={styles.kpiGrid}>
        <div className={styles.kpiCard}>
          <div className={styles.kpiLabel}>New Enquiries</div>
          <div className={styles.kpiValue} style={{ color: "var(--accent-primary)" }}>{m.newEnquiries}</div>
          <div style={{ fontSize: "0.78rem", color: "var(--ink-muted)" }}>{m.totalEnquiries} total records</div>
        </div>
        <div className={styles.kpiCard}>
          <div className={styles.kpiLabel}>Active Appointments</div>
          <div className={styles.kpiValue}>{m.upcomingAppointments}</div>
          <div style={{ fontSize: "0.78rem", color: "var(--ink-muted)" }}>{m.totalAppointments} total booked</div>
        </div>
        <div className={styles.kpiCard}>
          <div className={styles.kpiLabel}>Published Services</div>
          <div className={styles.kpiValue}>{m.publishedServices}</div>
          <div style={{ fontSize: "0.78rem", color: "var(--ink-muted)" }}>{m.pendingLegalServices} awaiting legal review</div>
        </div>
        <div className={styles.kpiCard}>
          <div className={styles.kpiLabel}>Knowledge Articles</div>
          <div className={styles.kpiValue}>{m.publishedArticles}</div>
          <div style={{ fontSize: "0.78rem", color: "var(--ink-muted)" }}>{m.pendingTranslations} translations pending review</div>
        </div>
        <div className={styles.kpiCard}>
          <div className={styles.kpiLabel}>Recruitment</div>
          <div className={styles.kpiValue}>{m.openVacancies}</div>
          <div style={{ fontSize: "0.78rem", color: "var(--ink-muted)" }}>{m.totalApplications} applications received</div>
        </div>
        <div className={styles.kpiCard}>
          <div className={styles.kpiLabel}>Launch Readiness</div>
          <div className={styles.kpiValue}>{pct}%</div>
          <div style={{ fontSize: "0.78rem", color: "var(--ink-muted)" }}>{m.checklistCompleted}/{m.checklistTotal} items verified</div>
        </div>
      </div>

      {/* Business Setup Checklist */}
      <div className={styles.panel}>
        <h2 className={styles.panelTitle}>
          <span>Production Setup Checklist</span>
          <span className={`${styles.badge} ${pct === 100 ? styles.badgeOk : styles.badgeWarn}`}>
            {pct === 100 ? "Ready to unlock" : "Publish Lock Active"}
          </span>
        </h2>
        <div style={{ width: "100%", height: "6px", background: "var(--bg-surface)", marginBottom: "1.2rem" }}>
          <div style={{ width: `${pct}%`, height: "100%", background: "var(--accent-primary)", transition: "width 300ms ease" }} />
        </div>
        <div style={{ display: "grid", gap: "0.55rem" }}>
          {data.checklistItems.map((item: any) => (
            <div
              key={item.id}
              style={{
                display: "grid",
                gridTemplateColumns: "auto 1fr auto",
                gap: "0.85rem",
                alignItems: "center",
                padding: "0.75rem 0.9rem",
                border: "1px solid var(--rule-hairline)",
                background: item.isCompleted ? "var(--status-ok-bg)" : "transparent",
              }}
            >
              <input
                type="checkbox"
                checked={item.isCompleted}
                onChange={(e) => toggleChecklist(item.id, e.target.checked)}
                aria-label={`Mark ${item.title} complete`}
                style={{ width: "17px", height: "17px", cursor: "pointer" }}
              />
              <div>
                <div style={{ fontWeight: 600, fontSize: "0.9rem", textDecoration: item.isCompleted ? "line-through" : "none" }}>
                  {item.title}
                </div>
                <div style={{ fontSize: "0.78rem", color: "var(--ink-muted)" }}>{item.description}</div>
              </div>
              <span className={styles.badge}>{item.category}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Recent Audit Activity */}
      <div className={styles.panel}>
        <h2 className={styles.panelTitle}>
          <span>Recent Audit Activity</span>
          <button type="button" className="nd-btn nd-btn-outline" style={{ minHeight: "32px", padding: "0.3rem 0.75rem", fontSize: "0.76rem" }} onClick={() => onNavigate("security")}>
            View Full Security Log
          </button>
        </h2>
        <div className="nd-table-wrap">
          <table className="nd-table">
            <thead>
              <tr><th>Time</th><th>Actor</th><th>Action</th><th>Entity</th><th>Severity</th></tr>
            </thead>
            <tbody>
              {data.recentAudit.map((a: any) => (
                <tr key={a.id}>
                  <td className="nd-mono" style={{ fontSize: "0.74rem", whiteSpace: "nowrap" }}>{new Date(a.createdAt).toLocaleString()}</td>
                  <td>{a.actorLabel}</td>
                  <td className="nd-mono" style={{ fontSize: "0.76rem" }}>{a.action}</td>
                  <td>{a.entityType}</td>
                  <td><span className={`${styles.badge} ${a.severity === "SECURITY" ? styles.badgeErr : a.severity === "WARN" ? styles.badgeWarn : ""}`}>{a.severity}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export function EnquiriesPanel() {
  const [enquiries, setEnquiries] = useState<any[]>([]);
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [q, setQ] = useState("");
  const [selected, setSelected] = useState<any>(null);
  const [noteText, setNoteText] = useState("");
  const [msg, setMsg] = useState("");

  const load = useCallback(async () => {
    const params = new URLSearchParams({ status: statusFilter });
    if (q.trim()) params.set("q", q.trim());
    const res = await fetch(`/api/admin/enquiries?${params.toString()}`);
    if (res.ok) {
      const d = await res.json();
      setEnquiries(d.enquiries);
      if (selected) {
        const refreshed = d.enquiries.find((x: any) => x.id === selected.id);
        if (refreshed) setSelected(refreshed);
      }
    }
  }, [statusFilter, q, selected]);

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [statusFilter]);

  const updateEnquiry = async (id: string, payload: any) => {
    const res = await fetch("/api/admin/enquiries", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, ...payload }),
    });
    if (res.ok) {
      setMsg("Enquiry updated.");
      setNoteText("");
      await load();
    } else {
      const e = await res.json().catch(() => ({}));
      setMsg(e.error || "Update failed.");
    }
  };

  return (
    <div className={styles.panel}>
      <h2 className={styles.panelTitle}>
        <span>Enquiries CRM</span>
        <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
          <a href="/api/admin/enquiries?format=csv" download="nyay-dwaar-enquiries.csv" className="nd-btn nd-btn-outline" style={{ minHeight: "34px", padding: "0.35rem 0.85rem", fontSize: "0.78rem" }}>
            <Download size={14} /> Export CSV
          </a>
          <button type="button" className="nd-btn nd-btn-outline" style={{ minHeight: "34px", padding: "0.35rem 0.75rem" }} onClick={load}>
            <RefreshCw size={14} />
          </button>
        </div>
      </h2>

      {msg ? <div className="nd-notice nd-notice-ok" style={{ marginBottom: "1rem" }}>{msg}</div> : null}

      <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap", marginBottom: "1rem" }}>
        <select className="nd-select" style={{ maxWidth: "180px", minHeight: "38px" }} value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
          <option value="ALL">All Statuses</option>
          {["NEW", "IN_REVIEW", "CONTACTED", "SCHEDULED", "RESOLVED", "CLOSED", "ARCHIVED"].map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
        <input className="nd-input" style={{ maxWidth: "280px", minHeight: "38px" }} placeholder="Search ref, name, email..." value={q} onChange={(e) => setQ(e.target.value)} />
        <button type="button" className="nd-btn nd-btn-ink" style={{ minHeight: "38px", padding: "0.4rem 1rem" }} onClick={load}>Search</button>
      </div>

      <div className="nd-table-wrap">
        <table className="nd-table">
          <thead>
            <tr><th>Ref</th><th>Sender</th><th>Subject / Service</th><th>Status</th><th>Priority</th><th>Date</th><th>Action</th></tr>
          </thead>
          <tbody>
            {enquiries.length === 0 ? (
              <tr><td colSpan={7} style={{ color: "var(--ink-muted)", textAlign: "center", padding: "2rem" }}>No enquiries recorded yet.</td></tr>
            ) : enquiries.map((e) => (
              <tr key={e.id}>
                <td className="nd-mono" style={{ fontSize: "0.76rem", whiteSpace: "nowrap" }}>{e.referenceNumber}</td>
                <td><strong>{e.fullName}</strong><br /><span style={{ fontSize: "0.78rem", color: "var(--ink-muted)" }}>{e.email}</span></td>
                <td>{e.subject}<br /><span style={{ fontSize: "0.76rem", color: "var(--accent-brass)" }}>{e.service?.title ?? "General"}</span></td>
                <td><span className={`${styles.badge} ${e.status === "NEW" ? styles.badgeWarn : styles.badgeOk}`}>{e.status}</span></td>
                <td>{e.priority}</td>
                <td className="nd-mono" style={{ fontSize: "0.74rem" }}>{new Date(e.createdAt).toLocaleDateString()}</td>
                <td>
                  <button type="button" className="nd-btn nd-btn-outline" style={{ minHeight: "30px", padding: "0.25rem 0.65rem", fontSize: "0.75rem" }} onClick={() => setSelected(e)}>
                    Manage
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {selected ? (
        <div style={{ marginTop: "1.5rem", borderTop: "2px solid var(--accent-primary)", paddingTop: "1.25rem" }}>
          <h3 className="nd-serif" style={{ fontSize: "1.35rem", margin: "0 0 0.5rem" }}>{selected.referenceNumber} — {selected.subject}</h3>
          <p style={{ fontSize: "0.9rem", color: "var(--ink-secondary)", marginBottom: "1rem", whiteSpace: "pre-wrap" }}>{selected.message}</p>
          <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap", marginBottom: "1rem" }}>
            <select className="nd-select" style={{ maxWidth: "180px", minHeight: "38px" }} value={selected.status} onChange={(e) => updateEnquiry(selected.id, { status: e.target.value })}>
              {["NEW", "IN_REVIEW", "CONTACTED", "SCHEDULED", "RESOLVED", "CLOSED", "ARCHIVED"].map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
            <select className="nd-select" style={{ maxWidth: "140px", minHeight: "38px" }} value={selected.priority} onChange={(e) => updateEnquiry(selected.id, { priority: e.target.value })}>
              {["LOW", "NORMAL", "HIGH"].map((p) => <option key={p} value={p}>{p}</option>)}
            </select>
          </div>
          <div style={{ display: "flex", gap: "0.75rem", marginBottom: "1rem" }}>
            <input className="nd-input" placeholder="Add internal note..." value={noteText} onChange={(e) => setNoteText(e.target.value)} />
            <button type="button" className="nd-btn nd-btn-primary" onClick={() => noteText.trim() && updateEnquiry(selected.id, { note: noteText.trim() })}>Add Note</button>
          </div>
          {selected.notes?.length ? (
            <div style={{ display: "grid", gap: "0.5rem" }}>
              {selected.notes.map((n: any) => (
                <div key={n.id} style={{ padding: "0.65rem 0.85rem", background: "var(--bg-surface)", fontSize: "0.84rem" }}>
                  <strong>{n.authorName}</strong> · <span className="nd-mono" style={{ fontSize: "0.72rem" }}>{new Date(n.createdAt).toLocaleString()}</span>
                  <div style={{ marginTop: "0.2rem" }}>{n.content}</div>
                </div>
              ))}
            </div>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}

export function AppointmentsPanel() {
  const [data, setData] = useState<any>({ appointments: [], rules: [], exceptions: [] });
  const [msg, setMsg] = useState("");
  const [excDate, setExcDate] = useState("");
  const [excReason, setExcReason] = useState("");
  const days = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

  const load = useCallback(async () => {
    const res = await fetch("/api/admin/appointments");
    if (res.ok) setData(await res.json());
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const setStatus = async (id: string, status: string) => {
    const res = await fetch("/api/admin/appointments", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status }),
    });
    if (res.ok) {
      setMsg(`Appointment updated to ${status}.`);
      load();
    }
  };

  const addException = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/appointments", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "ADD_EXCEPTION", dateIso: excDate, isClosed: true, reason: excReason }),
    });
    if (res.ok) {
      setMsg("Blocked holiday/exception date added.");
      setExcDate("");
      setExcReason("");
      load();
    }
  };

  return (
    <div>
      {msg ? <div className="nd-notice nd-notice-ok" style={{ marginBottom: "1rem" }}>{msg}</div> : null}
      <div className={styles.panel}>
        <h2 className={styles.panelTitle}><span>Appointments Calendar &amp; Ledger</span></h2>
        <div className="nd-table-wrap">
          <table className="nd-table">
            <thead>
              <tr><th>Ref</th><th>Client</th><th>Mode</th><th>Slot (IST)</th><th>Status</th><th>Payment</th><th>Actions</th></tr>
            </thead>
            <tbody>
              {data.appointments.length === 0 ? (
                <tr><td colSpan={7} style={{ textAlign: "center", padding: "2rem", color: "var(--ink-muted)" }}>No appointments scheduled yet.</td></tr>
              ) : data.appointments.map((a: any) => (
                <tr key={a.id}>
                  <td className="nd-mono" style={{ fontSize: "0.74rem" }}>{a.referenceNumber}</td>
                  <td><strong>{a.clientName}</strong><br /><span style={{ fontSize: "0.76rem", color: "var(--ink-muted)" }}>{a.clientEmail}</span></td>
                  <td>{a.mode}</td>
                  <td className="nd-mono" style={{ fontSize: "0.76rem" }}>{new Date(a.slotStartIso).toLocaleString("en-IN", { timeZone: "Asia/Kolkata" })}</td>
                  <td><span className={`${styles.badge} ${a.status === "CANCELLED" ? styles.badgeErr : a.status === "CONFIRMED" ? styles.badgeOk : styles.badgeWarn}`}>{a.status}</span></td>
                  <td><span className={styles.badge}>{a.paymentStatus}</span></td>
                  <td style={{ display: "flex", gap: "0.35rem", flexWrap: "wrap" }}>
                    <button type="button" className="nd-btn nd-btn-outline" style={{ minHeight: "28px", padding: "0.2rem 0.55rem", fontSize: "0.72rem" }} onClick={() => setStatus(a.id, "CONFIRMED")}>Confirm</button>
                    <button type="button" className="nd-btn nd-btn-outline" style={{ minHeight: "28px", padding: "0.2rem 0.55rem", fontSize: "0.72rem" }} onClick={() => setStatus(a.id, "COMPLETED")}>Complete</button>
                    <button type="button" className="nd-btn nd-btn-outline" style={{ minHeight: "28px", padding: "0.2rem 0.55rem", fontSize: "0.72rem" }} onClick={() => setStatus(a.id, "CANCELLED")}>Cancel</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className={styles.panel}>
        <h2 className={styles.panelTitle}><span>Weekly Availability Rules &amp; Blocked Dates</span></h2>
        <div className="nd-table-wrap" style={{ marginBottom: "1.25rem" }}>
          <table className="nd-table">
            <thead><tr><th>Day</th><th>Window</th><th>Slot Min</th><th>Mode</th><th>Active</th></tr></thead>
            <tbody>
              {data.rules.map((r: any) => (
                <tr key={r.id}>
                  <td>{days[r.dayOfWeek]}</td>
                  <td className="nd-mono">{r.startTime} – {r.endTime}</td>
                  <td>{r.slotMinutes}m</td>
                  <td>{r.mode}</td>
                  <td>{r.isActive ? <CheckCircle2 size={15} style={{ color: "var(--status-ok)" }} /> : "Off"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <form onSubmit={addException} style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap", alignItems: "end" }}>
          <div className="nd-field"><label className="nd-label">Block Date</label><input type="date" className="nd-input" required value={excDate} onChange={(e) => setExcDate(e.target.value)} /></div>
          <div className="nd-field" style={{ flex: 1, minWidth: "200px" }}><label className="nd-label">Reason (Court Holiday / Unavailable)</label><input className="nd-input" value={excReason} onChange={(e) => setExcReason(e.target.value)} /></div>
          <button type="submit" className="nd-btn nd-btn-ink">Block Date</button>
        </form>
      </div>
    </div>
  );
}

export function PaymentsPanel() {
  const [data, setData] = useState<any>(null);
  const [fee, setFee] = useState(0);
  const [mode, setMode] = useState("DISABLED");
  const [msg, setMsg] = useState("");

  const load = useCallback(async () => {
    const res = await fetch("/api/admin/payments");
    if (res.ok) {
      const d = await res.json();
      setData(d);
      setFee(d.config?.consultationFeeInr ?? 0);
      setMode(d.config?.paymentMode ?? "DISABLED");
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const saveConfig = async () => {
    const res = await fetch("/api/admin/payments", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "UPDATE_CONFIG", paymentMode: mode, consultationFeeInr: Number(fee) }),
    });
    const d = await res.json();
    setMsg(res.ok ? "Payment configuration saved." : d.error || "Failed.");
    load();
  };

  if (!data) return <p className="nd-mono" style={{ fontSize: "0.82rem" }}>Loading payments module...</p>;

  return (
    <div>
      {msg ? <div className="nd-notice" style={{ marginBottom: "1rem" }}>{msg}</div> : null}
      <div className={styles.panel}>
        <h2 className={styles.panelTitle}><span>Payment Integration Settings</span></h2>
        <div className="nd-notice nd-notice-warn" style={{ marginBottom: "1.25rem", fontSize: "0.84rem" }}>
          Server Razorpay Secret present: <strong>{data.config.hasServerKeySecret ? "Yes" : "No"}</strong> · Webhook Secret present: <strong>{data.config.hasWebhookSecret ? "Yes" : "No"}</strong>. Raw card credentials are never collected or stored.
        </div>
        <div style={{ display: "flex", gap: "1rem", flexWrap: "wrap", alignItems: "end" }}>
          <div className="nd-field">
            <label className="nd-label">Gateway Mode</label>
            <select className="nd-select" value={mode} onChange={(e) => setMode(e.target.value)}>
              <option value="DISABLED">DISABLED (Default Safe Mode)</option>
              <option value="SANDBOX">SANDBOX (Test Simulation Only)</option>
              <option value="RAZORPAY">RAZORPAY (Requires Server Env Keys)</option>
            </select>
          </div>
          <div className="nd-field">
            <label className="nd-label">Consultation Fee (INR)</label>
            <input type="number" min={0} className="nd-input" value={fee} onChange={(e) => setFee(Number(e.target.value))} />
          </div>
          <button type="button" className="nd-btn nd-btn-primary" onClick={saveConfig}>Save Settings</button>
        </div>
      </div>

      <div className={styles.panel}>
        <h2 className={styles.panelTitle}><span>Transactions Ledger</span></h2>
        <div className="nd-table-wrap">
          <table className="nd-table">
            <thead><tr><th>Payment Ref</th><th>Appointment</th><th>Provider / Mode</th><th>Amount</th><th>Status</th><th>Action</th></tr></thead>
            <tbody>
              {data.transactions.length === 0 ? (
                <tr><td colSpan={6} style={{ textAlign: "center", padding: "1.5rem", color: "var(--ink-muted)" }}>No payment transactions recorded.</td></tr>
              ) : data.transactions.map((t: any) => (
                <tr key={t.id}>
                  <td className="nd-mono" style={{ fontSize: "0.74rem" }}>{t.referenceNumber}</td>
                  <td>{t.appointment?.referenceNumber}</td>
                  <td>{t.provider} / {t.mode}</td>
                  <td>INR {Math.round(t.amountPaise / 100)}</td>
                  <td><span className={styles.badge}>{t.status}</span></td>
                  <td>
                    {t.status === "CAPTURED" ? (
                      <button
                        type="button"
                        className="nd-btn nd-btn-outline"
                        style={{ minHeight: "28px", padding: "0.2rem 0.6rem", fontSize: "0.72rem" }}
                        onClick={async () => {
                          await fetch("/api/admin/payments", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "RECORD_REFUND", transactionId: t.id }) });
                          load();
                        }}
                      >Record Refund</button>
                    ) : "—"}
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

export function AnalyticsPanel() {
  const [days, setDays] = useState(30);
  const [data, setData] = useState<any>(null);

  useEffect(() => {
    fetch(`/api/admin/analytics?days=${days}`).then((r) => r.ok ? r.json() : null).then(setData);
  }, [days]);

  return (
    <div className={styles.panel}>
      <h2 className={styles.panelTitle}>
        <span>Privacy-Conscious First-Party Analytics</span>
        <div style={{ display: "flex", gap: "0.5rem" }}>
          <select className="nd-select" style={{ minHeight: "34px", width: "120px" }} value={days} onChange={(e) => setDays(Number(e.target.value))}>
            <option value={7}>Last 7d</option>
            <option value={30}>Last 30d</option>
            <option value={90}>Last 90d</option>
          </select>
          <a href={`/api/admin/analytics?days=${days}&format=csv`} className="nd-btn nd-btn-outline" style={{ minHeight: "34px", padding: "0.3rem 0.75rem", fontSize: "0.76rem" }}>
            <Download size={14} /> CSV
          </a>
        </div>
      </h2>
      {!data ? <p className="nd-mono">Loading metrics...</p> : (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: "1.25rem" }}>
          <div>
            <h3 className="nd-serif" style={{ fontSize: "1.2rem" }}>Event Totals</h3>
            {data.events.map((e: any) => (
              <div key={e.name} style={{ display: "flex", justifyContent: "space-between", padding: "0.45rem 0", borderBottom: "1px solid var(--rule-hairline)", fontSize: "0.86rem" }}>
                <span className="nd-mono" style={{ fontSize: "0.76rem" }}>{e.name}</span>
                <strong>{e.count}</strong>
              </div>
            ))}
          </div>
          <div>
            <h3 className="nd-serif" style={{ fontSize: "1.2rem" }}>Top Viewed Services</h3>
            {data.topServices.length === 0 ? <p style={{ fontSize: "0.84rem", color: "var(--ink-muted)" }}>No service views yet.</p> : data.topServices.map((s: any) => (
              <div key={s.slug} style={{ display: "flex", justifyContent: "space-between", padding: "0.45rem 0", borderBottom: "1px solid var(--rule-hairline)", fontSize: "0.84rem" }}>
                <span>{s.slug}</span><strong>{s.count}</strong>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
