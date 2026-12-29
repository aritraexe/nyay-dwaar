"use client";

import { useCallback, useEffect, useState } from "react";
import { Plus, Upload } from "lucide-react";
import styles from "./AdminConsole.module.css";

/* eslint-disable @typescript-eslint/no-explicit-any */

export function ServicesCmsPanel() {
  const [data, setData] = useState<{ services: any[]; categories: any[] }>({ services: [], categories: [] });
  const [editing, setEditing] = useState<any>(null);
  const [creating, setCreating] = useState(false);
  const [newSvc, setNewSvc] = useState({ title: "", categoryId: "", shortSummary: "", overview: "", layoutVariant: "ADVISORY" });
  const [msg, setMsg] = useState("");

  const load = useCallback(async () => {
    const res = await fetch("/api/admin/services");
    if (res.ok) {
      const d = await res.json();
      setData(d);
      if (!newSvc.categoryId && d.categories[0]) {
        setNewSvc((prev) => ({ ...prev, categoryId: d.categories[0].id }));
      }
    }
  }, [newSvc.categoryId]);

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const createService = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/services", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(newSvc) });
    const d = await res.json();
    if (res.ok) {
      setMsg("New service drafted successfully.");
      setCreating(false);
      setNewSvc({ title: "", categoryId: data.categories[0]?.id ?? "", shortSummary: "", overview: "", layoutVariant: "ADVISORY" });
      load();
    } else setMsg(d.error || "Creation failed.");
  };

  const saveEdit = async () => {
    const res = await fetch("/api/admin/services", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id: editing.id,
        title: editing.title,
        shortSummary: editing.shortSummary,
        overview: editing.overview,
        status: editing.status,
        layoutVariant: editing.layoutVariant,
        needsLegalReview: editing.needsLegalReview,
      }),
    });
    const d = await res.json();
    setMsg(res.ok ? "Service saved with revision snapshot." : d.error || "Save failed.");
    if (res.ok) {
      setEditing(null);
      load();
    }
  };

  return (
    <div className={styles.panel}>
      <h2 className={styles.panelTitle}>
        <span>Legal Services CMS ({data.services.length})</span>
        <button type="button" className="nd-btn nd-btn-primary" style={{ minHeight: "34px", padding: "0.35rem 0.9rem", fontSize: "0.78rem" }} onClick={() => setCreating((v) => !v)}>
          <Plus size={14} /> Add New Service
        </button>
      </h2>

      {msg ? <div className="nd-notice nd-notice-ok" style={{ marginBottom: "1rem" }}>{msg}</div> : null}

      {creating ? (
        <form onSubmit={createService} style={{ padding: "1.25rem", background: "var(--bg-surface)", marginBottom: "1.25rem", display: "grid", gap: "0.85rem" }}>
          <input className="nd-input" required placeholder="Service title" value={newSvc.title} onChange={(e) => setNewSvc({ ...newSvc, title: e.target.value })} />
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem" }}>
            <select className="nd-select" value={newSvc.categoryId} onChange={(e) => setNewSvc({ ...newSvc, categoryId: e.target.value })}>
              {data.categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
            <select className="nd-select" value={newSvc.layoutVariant} onChange={(e) => setNewSvc({ ...newSvc, layoutVariant: e.target.value })}>
              {["CHAMBER", "BRIEF", "PROCEDURAL", "ADVISORY"].map((v) => <option key={v} value={v}>{v}</option>)}
            </select>
          </div>
          <input className="nd-input" required placeholder="Short summary (min 10 chars)" value={newSvc.shortSummary} onChange={(e) => setNewSvc({ ...newSvc, shortSummary: e.target.value })} />
          <textarea className="nd-textarea" required placeholder="Detailed overview..." value={newSvc.overview} onChange={(e) => setNewSvc({ ...newSvc, overview: e.target.value })} />
          <div style={{ display: "flex", gap: "0.5rem" }}>
            <button type="submit" className="nd-btn nd-btn-primary">Create Draft Service</button>
            <button type="button" className="nd-btn nd-btn-outline" onClick={() => setCreating(false)}>Cancel</button>
          </div>
        </form>
      ) : null}

      {editing ? (
        <div style={{ padding: "1.25rem", border: "2px solid var(--accent-primary)", background: "var(--bg-surface)", marginBottom: "1.25rem", display: "grid", gap: "0.85rem" }}>
          <h3 className="nd-serif" style={{ margin: 0 }}>Editing: {editing.code} — {editing.title}</h3>
          <input className="nd-input" value={editing.title} onChange={(e) => setEditing({ ...editing, title: e.target.value })} />
          <textarea className="nd-textarea" style={{ minHeight: "76px" }} value={editing.shortSummary} onChange={(e) => setEditing({ ...editing, shortSummary: e.target.value })} />
          <textarea className="nd-textarea" value={editing.overview} onChange={(e) => setEditing({ ...editing, overview: e.target.value })} />
          <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap", alignItems: "center" }}>
            <select className="nd-select" style={{ maxWidth: "160px" }} value={editing.status} onChange={(e) => setEditing({ ...editing, status: e.target.value })}>
              <option value="DRAFT">DRAFT</option><option value="PUBLISHED">PUBLISHED</option><option value="ARCHIVED">ARCHIVED</option>
            </select>
            <select className="nd-select" style={{ maxWidth: "160px" }} value={editing.layoutVariant} onChange={(e) => setEditing({ ...editing, layoutVariant: e.target.value })}>
              {["CHAMBER", "BRIEF", "PROCEDURAL", "ADVISORY"].map((v) => <option key={v} value={v}>{v}</option>)}
            </select>
            <label style={{ fontSize: "0.84rem", display: "flex", gap: "0.4rem", alignItems: "center" }}>
              <input type="checkbox" checked={!editing.needsLegalReview} onChange={(e) => setEditing({ ...editing, needsLegalReview: !e.target.checked })} />
              Attorney Reviewed
            </label>
          </div>
          <div style={{ display: "flex", gap: "0.5rem" }}>
            <button type="button" className="nd-btn nd-btn-primary" onClick={saveEdit}>Save Changes</button>
            <button type="button" className="nd-btn nd-btn-outline" onClick={() => setEditing(null)}>Close</button>
          </div>
        </div>
      ) : null}

      <div className="nd-table-wrap">
        <table className="nd-table">
          <thead><tr><th>Code</th><th>Service</th><th>Category</th><th>Layout</th><th>Status</th><th>Review</th><th>Action</th></tr></thead>
          <tbody>
            {data.services.map((s) => (
              <tr key={s.id}>
                <td className="nd-mono" style={{ fontSize: "0.72rem" }}>{s.code}</td>
                <td><strong>{s.title}</strong></td>
                <td style={{ fontSize: "0.8rem" }}>{s.category?.name}</td>
                <td className="nd-mono" style={{ fontSize: "0.72rem" }}>{s.layoutVariant}</td>
                <td><span className={`${styles.badge} ${s.status === "PUBLISHED" ? styles.badgeOk : styles.badgeWarn}`}>{s.status}</span></td>
                <td><span className={`${styles.badge} ${s.needsLegalReview ? styles.badgeWarn : styles.badgeOk}`}>{s.needsLegalReview ? "Pending" : "Reviewed"}</span></td>
                <td><button type="button" className="nd-btn nd-btn-outline" style={{ minHeight: "28px", padding: "0.2rem 0.6rem", fontSize: "0.74rem" }} onClick={() => setEditing({ ...s })}>Edit</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function ArticlesCmsPanel() {
  const [data, setData] = useState<{ articles: any[]; categories: any[] }>({ articles: [], categories: [] });
  const [msg, setMsg] = useState("");
  const [form, setForm] = useState({ title: "", categoryId: "", kind: "EDUCATIONAL", excerpt: "", contentMarkdown: "" });

  const load = useCallback(async () => {
    const res = await fetch("/api/admin/articles");
    if (res.ok) {
      const d = await res.json();
      setData(d);
      if (!form.categoryId && d.categories[0]) setForm((p) => ({ ...p, categoryId: d.categories[0].id }));
    }
  }, [form.categoryId]);

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const submitNew = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/articles", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) });
    if (res.ok) {
      setMsg("Draft article created.");
      setForm({ title: "", categoryId: data.categories[0]?.id ?? "", kind: "EDUCATIONAL", excerpt: "", contentMarkdown: "" });
      load();
    }
  };

  const toggleStatus = async (art: any) => {
    const next = art.status === "PUBLISHED" ? "DRAFT" : "PUBLISHED";
    const res = await fetch("/api/admin/articles", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: art.id, status: next }) });
    if (res.ok) { setMsg(`Article set to ${next}.`); load(); }
  };

  return (
    <div className={styles.panel}>
      <h2 className={styles.panelTitle}><span>Knowledge Centre Articles</span></h2>
      {msg ? <div className="nd-notice nd-notice-ok" style={{ marginBottom: "1rem" }}>{msg}</div> : null}
      <form onSubmit={submitNew} style={{ display: "grid", gap: "0.75rem", padding: "1.1rem", background: "var(--bg-surface)", marginBottom: "1.5rem" }}>
        <strong style={{ fontSize: "0.86rem" }}>Draft New Article</strong>
        <input className="nd-input" required placeholder="Article title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem" }}>
          <select className="nd-select" value={form.categoryId} onChange={(e) => setForm({ ...form, categoryId: e.target.value })}>
            {data.categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
          <select className="nd-select" value={form.kind} onChange={(e) => setForm({ ...form, kind: e.target.value })}>
            <option value="EDUCATIONAL">Educational</option><option value="LEGAL_UPDATE">Legal Update</option><option value="GUIDE">Procedural Guide</option>
          </select>
        </div>
        <input className="nd-input" required placeholder="Concise excerpt" value={form.excerpt} onChange={(e) => setForm({ ...form, excerpt: e.target.value })} />
        <textarea className="nd-textarea" required placeholder="Markdown body (headings ##, lists -, quotes >)" value={form.contentMarkdown} onChange={(e) => setForm({ ...form, contentMarkdown: e.target.value })} />
        <div><button type="submit" className="nd-btn nd-btn-primary">Save Draft Article</button></div>
      </form>
      <div className="nd-table-wrap">
        <table className="nd-table">
          <thead><tr><th>Title</th><th>Category</th><th>Status</th><th>Review</th><th>Action</th></tr></thead>
          <tbody>
            {data.articles.map((a) => (
              <tr key={a.id}>
                <td><strong>{a.title}</strong></td>
                <td>{a.category?.name}</td>
                <td><span className={`${styles.badge} ${a.status === "PUBLISHED" ? styles.badgeOk : styles.badgeWarn}`}>{a.status}</span></td>
                <td><span className={styles.badge}>{a.needsLegalReview ? "Pending" : "Approved"}</span></td>
                <td><button type="button" className="nd-btn nd-btn-outline" style={{ minHeight: "28px", padding: "0.2rem 0.6rem", fontSize: "0.74rem" }} onClick={() => toggleStatus(a)}>{a.status === "PUBLISHED" ? "Unpublish" : "Publish"}</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function PagesNavPanel() {
  const [data, setData] = useState<{ pages: any[]; navItems: any[] }>({ pages: [], navItems: [] });
  const [editing, setEditing] = useState<any>(null);
  const [msg, setMsg] = useState("");

  const load = useCallback(async () => {
    const res = await fetch("/api/admin/pages");
    if (res.ok) setData(await res.json());
  }, []);

  useEffect(() => { load(); }, [load]);

  const savePage = async () => {
    const res = await fetch("/api/admin/pages", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: editing.id, title: editing.title, subtitle: editing.subtitle, bodyMarkdown: editing.bodyMarkdown, seoTitle: editing.seoTitle, seoDescription: editing.seoDescription }),
    });
    if (res.ok) { setMsg("Page updated."); setEditing(null); load(); }
  };

  return (
    <div>
      {msg ? <div className="nd-notice nd-notice-ok" style={{ marginBottom: "1rem" }}>{msg}</div> : null}
      <div className={styles.panel}>
        <h2 className={styles.panelTitle}><span>Core Pages &amp; Policies CMS</span></h2>
        {editing ? (
          <div style={{ display: "grid", gap: "0.75rem", padding: "1.1rem", background: "var(--bg-surface)", marginBottom: "1.25rem", border: "2px solid var(--accent-primary)" }}>
            <input className="nd-input" value={editing.title} onChange={(e) => setEditing({ ...editing, title: e.target.value })} />
            <input className="nd-input" value={editing.subtitle} onChange={(e) => setEditing({ ...editing, subtitle: e.target.value })} />
            <textarea className="nd-textarea" style={{ minHeight: "180px" }} value={editing.bodyMarkdown} onChange={(e) => setEditing({ ...editing, bodyMarkdown: e.target.value })} />
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem" }}>
              <input className="nd-input" placeholder="SEO Title" value={editing.seoTitle} onChange={(e) => setEditing({ ...editing, seoTitle: e.target.value })} />
              <input className="nd-input" placeholder="SEO Description" value={editing.seoDescription} onChange={(e) => setEditing({ ...editing, seoDescription: e.target.value })} />
            </div>
            <div style={{ display: "flex", gap: "0.5rem" }}>
              <button type="button" className="nd-btn nd-btn-primary" onClick={savePage}>Save Page</button>
              <button type="button" className="nd-btn nd-btn-outline" onClick={() => setEditing(null)}>Cancel</button>
            </div>
          </div>
        ) : null}
        <div className="nd-table-wrap">
          <table className="nd-table">
            <thead><tr><th>Slug</th><th>Title</th><th>Legal Review</th><th>Action</th></tr></thead>
            <tbody>
              {data.pages.map((p) => (
                <tr key={p.id}>
                  <td className="nd-mono" style={{ fontSize: "0.76rem" }}>/{p.slug}</td>
                  <td>{p.title}</td>
                  <td><span className={styles.badge}>{p.needsLegalReview ? "Pending" : "Reviewed"}</span></td>
                  <td><button type="button" className="nd-btn nd-btn-outline" style={{ minHeight: "28px", padding: "0.2rem 0.6rem", fontSize: "0.74rem" }} onClick={() => setEditing({ ...p })}>Edit</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export function TranslationsPanel() {
  const [locale, setLocale] = useState("hi");
  const [rows, setRows] = useState<any[]>([]);
  const [msg, setMsg] = useState("");

  const load = useCallback(async () => {
    const res = await fetch(`/api/admin/translations?locale=${locale}`);
    if (res.ok) {
      const d = await res.json();
      setRows(d.translations);
    }
  }, [locale]);

  useEffect(() => { load(); }, [load]);

  const saveRow = async (row: any, nextStatus: string) => {
    const res = await fetch("/api/admin/translations", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: row.id, value: row.value, status: nextStatus }),
    });
    const d = await res.json();
    setMsg(res.ok ? `Saved translation (${nextStatus}).` : d.error || "Failed.");
    if (res.ok) load();
  };

  return (
    <div className={styles.panel}>
      <h2 className={styles.panelTitle}>
        <span>Multilingual Translations Workbench</span>
        <select className="nd-select" style={{ width: "160px", minHeight: "36px" }} value={locale} onChange={(e) => setLocale(e.target.value)}>
          <option value="hi">Hindi (हिन्दी)</option>
          <option value="pa">Punjabi (ਪੰਜਾਬੀ)</option>
        </select>
      </h2>
      {msg ? <div className="nd-notice nd-notice-ok" style={{ marginBottom: "1rem" }}>{msg}</div> : null}
      <div className="nd-table-wrap">
        <table className="nd-table">
          <thead><tr><th>Service / Field</th><th>English Source</th><th>Translation</th><th>Status</th><th>Action</th></tr></thead>
          <tbody>
            {rows.slice(0, 40).map((r) => (
              <tr key={r.id}>
                <td><strong>{r.sourceLabel}</strong><br /><span className="nd-mono" style={{ fontSize: "0.7rem" }}>{r.fieldKey}</span></td>
                <td style={{ fontSize: "0.82rem", color: "var(--ink-secondary)", maxWidth: "240px" }}>{r.sourceText}</td>
                <td style={{ minWidth: "220px" }}>
                  <input
                    className="nd-input"
                    style={{ minHeight: "34px", fontSize: "0.84rem" }}
                    value={r.value}
                    onChange={(e) => setRows((prev) => prev.map((x) => (x.id === r.id ? { ...x, value: e.target.value } : x)))}
                  />
                </td>
                <td><span className={`${styles.badge} ${r.status === "APPROVED" ? styles.badgeOk : styles.badgeWarn}`}>{r.status}</span></td>
                <td style={{ display: "flex", gap: "0.35rem" }}>
                  <button type="button" className="nd-btn nd-btn-outline" style={{ minHeight: "28px", padding: "0.2rem 0.5rem", fontSize: "0.7rem" }} onClick={() => saveRow(r, "DRAFT_PENDING_REVIEW")}>Save Draft</button>
                  <button type="button" className="nd-btn nd-btn-primary" style={{ minHeight: "28px", padding: "0.2rem 0.5rem", fontSize: "0.7rem" }} onClick={() => saveRow(r, "APPROVED")}>Approve</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function MediaLibraryPanel() {
  const [assets, setAssets] = useState<any[]>([]);
  const [altText, setAltText] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [msg, setMsg] = useState("");

  const load = useCallback(async () => {
    const res = await fetch("/api/admin/media");
    if (res.ok) { const d = await res.json(); setAssets(d.assets); }
  }, []);

  useEffect(() => { load(); }, [load]);

  const upload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) return;
    const fd = new FormData();
    fd.set("file", file);
    fd.set("altText", altText);
    fd.set("category", "CLIENT_UPLOAD");
    const res = await fetch("/api/admin/media", { method: "POST", body: fd });
    const d = await res.json();
    setMsg(res.ok ? "Image uploaded & verified." : d.error || "Upload failed.");
    if (res.ok) { setFile(null); setAltText(""); load(); }
  };

  return (
    <div className={styles.panel}>
      <h2 className={styles.panelTitle}><span>Media Library</span></h2>
      {msg ? <div className="nd-notice" style={{ marginBottom: "1rem" }}>{msg}</div> : null}
      <form onSubmit={upload} style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap", alignItems: "end", marginBottom: "1.5rem", padding: "1rem", background: "var(--bg-surface)" }}>
        <div className="nd-field"><label className="nd-label">Image (PNG / JPG / WebP)</label><input type="file" accept=".png,.jpg,.jpeg,.webp" onChange={(e) => setFile(e.target.files?.[0] ?? null)} /></div>
        <div className="nd-field" style={{ flex: 1, minWidth: "200px" }}><label className="nd-label">Alt Text</label><input className="nd-input" value={altText} onChange={(e) => setAltText(e.target.value)} placeholder="Descriptive image alt text" /></div>
        <button type="submit" className="nd-btn nd-btn-primary"><Upload size={14} /> Upload</button>
      </form>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))", gap: "1rem" }}>
        {assets.map((a) => (
          <div key={a.id} style={{ border: "1px solid var(--rule-hairline)", background: "var(--bg-surface)" }}>
            <img src={a.publicUrl} alt={a.altText || a.filename} style={{ width: "100%", height: "130px", objectFit: "cover", borderBottom: "1px solid var(--rule-hairline)" }} />
            <div style={{ padding: "0.75rem", fontSize: "0.78rem" }}>
              <div style={{ fontWeight: 600, wordBreak: "break-word" }}>{a.filename}</div>
              <div className="nd-mono" style={{ fontSize: "0.66rem", color: "var(--ink-muted)", marginTop: "0.2rem" }}>{a.originSource}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
