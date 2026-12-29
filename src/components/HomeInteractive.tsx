"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Search } from "lucide-react";
import { Locale, localePath } from "@/lib/i18n";

export function ScrollProgressHairline() {
  const [ratio, setRatio] = useState(0);
  useEffect(() => {
    const onScroll = () => {
      const total = document.documentElement.scrollHeight - window.innerHeight;
      setRatio(total > 0 ? Math.min(1, window.scrollY / total) : 0);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  return (
    <div
      className="nd-scroll-progress"
      style={{ width: "100%", transform: `scaleX(${ratio})` }}
      aria-hidden="true"
    />
  );
}

interface PillarCategory {
  id: string;
  slug: string;
  name: string;
  description: string;
  editorialImage: string;
  serviceCount: number;
}

export function PracticePillarsStage({
  categories,
  locale,
}: {
  categories: PillarCategory[];
  locale: Locale;
}) {
  const [activeIdx, setActiveIdx] = useState(0);
  const current = categories[activeIdx] ?? categories[0];

  return (
      <div
        className="nd-pillars-grid"
      >
      <div>
        {categories.map((cat, idx) => {
          const isActive = idx === activeIdx;
          return (
            <Link
              key={cat.id}
              href={`${localePath(locale, "/services")}?category=${cat.slug}`}
              onMouseEnter={() => setActiveIdx(idx)}
              onFocus={() => setActiveIdx(idx)}
              style={{
                display: "grid",
                gridTemplateColumns: "48px 1fr auto",
                gap: "1rem",
                alignItems: "baseline",
                paddingBlock: "1.55rem",
                borderTop: "1px solid var(--rule-on-dark)",
                borderBottom: idx === categories.length - 1 ? "1px solid var(--rule-on-dark)" : "none",
                color: isActive ? "var(--ink-on-dark)" : "var(--ink-on-dark-muted)",
                transition: "color 260ms ease, padding-left 260ms cubic-bezier(0.22,1,0.36,1)",
                paddingLeft: isActive ? "0.75rem" : "0",
              }}
            >
              <span className="nd-mono" style={{ fontSize: "0.76rem", color: isActive ? "var(--accent-brass-light)" : "inherit" }}>
                0{idx + 1}
              </span>
              <div>
                <h3
                  className="nd-serif"
                  style={{ fontSize: "clamp(1.45rem, 2.3vw, 2rem)", margin: "0 0 0.45rem", color: "inherit" }}
                >
                  {cat.name}
                </h3>
                <p style={{ margin: 0, fontSize: "0.88rem", lineHeight: 1.55, maxWidth: "48ch", opacity: isActive ? 0.92 : 0.72 }}>
                  {cat.description}
                </p>
              </div>
              <span className="nd-mono" style={{ fontSize: "0.74rem", display: "inline-flex", alignItems: "center", gap: "0.4rem" }}>
                {cat.serviceCount} guides <ArrowRight size={14} />
              </span>
            </Link>
          );
        })}
      </div>

      <div
        style={{
          position: "relative",
          aspectRatio: "4 / 3",
          overflow: "hidden",
          border: "1px solid var(--rule-on-dark)",
          backgroundColor: "var(--bg-ink-surface)",
        }}
      >
        {categories.map((cat, idx) => (
          <img
            key={cat.id}
            src={cat.editorialImage}
            alt={cat.name}
            style={{
              position: "absolute",
              inset: 0,
              width: "100%",
              height: "100%",
              objectFit: "cover",
              opacity: idx === activeIdx ? 1 : 0,
              transform: idx === activeIdx ? "scale(1)" : "scale(1.04)",
              transition: "opacity 480ms cubic-bezier(0.22,1,0.36,1), transform 700ms cubic-bezier(0.22,1,0.36,1)",
            }}
          />
        ))}
        <div
          style={{
            position: "absolute",
            inset: "auto 0 0 0",
            padding: "1.1rem 1.25rem",
            background: "linear-gradient(to top, rgba(11,14,13,0.82), transparent)",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <span className="nd-mono" style={{ fontSize: "0.72rem", letterSpacing: "0.1em", textTransform: "uppercase", color: "var(--accent-brass-light)" }}>
            {current?.name}
          </span>
        </div>
      </div>
    </div>
  );
}

interface IndexService {
  id: string;
  code: string;
  slug: string;
  title: string;
  shortSummary: string;
  categorySlug: string;
  categoryName: string;
}

export function ServiceFolioIndex({
  services,
  categories,
  locale,
  viewAllLabel,
}: {
  services: IndexService[];
  categories: { slug: string; name: string }[];
  locale: Locale;
  viewAllLabel: string;
}) {
  const [selectedCat, setSelectedCat] = useState("ALL");
  const [filterText, setFilterText] = useState("");

  const filtered = services.filter((s) => {
    const matchCat = selectedCat === "ALL" || s.categorySlug === selectedCat;
    const term = filterText.trim().toLowerCase();
    const matchText =
      !term ||
      s.title.toLowerCase().includes(term) ||
      s.shortSummary.toLowerCase().includes(term) ||
      s.code.toLowerCase().includes(term);
    return matchCat && matchText;
  });

  return (
    <div>
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          gap: "1rem",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: "2rem",
          paddingBottom: "1.25rem",
          borderBottom: "1px solid var(--rule-strong)",
        }}
      >
        <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem" }} role="tablist" aria-label="Filter services by practice area">
          <button
            type="button"
            role="tab"
            aria-selected={selectedCat === "ALL"}
            onClick={() => setSelectedCat("ALL")}
            className={`nd-btn ${selectedCat === "ALL" ? "nd-btn-ink" : "nd-btn-outline"}`}
            style={{ padding: "0.45rem 0.9rem", minHeight: "36px", fontSize: "0.78rem" }}
          >
            All ({services.length})
          </button>
          {categories.map((cat) => (
            <button
              key={cat.slug}
              type="button"
              role="tab"
              aria-selected={selectedCat === cat.slug}
              onClick={() => setSelectedCat(cat.slug)}
              className={`nd-btn ${selectedCat === cat.slug ? "nd-btn-ink" : "nd-btn-outline"}`}
              style={{ padding: "0.45rem 0.9rem", minHeight: "36px", fontSize: "0.78rem" }}
            >
              {cat.name.split("&")[0].trim()}
            </button>
          ))}
        </div>

        <div style={{ position: "relative", minWidth: "240px", flex: "0 1 300px" }}>
          <Search
            size={15}
            style={{ position: "absolute", left: "0.85rem", top: "50%", transform: "translateY(-50%)", color: "var(--ink-muted)" }}
          />
          <input
            type="search"
            value={filterText}
            onChange={(e) => setFilterText(e.target.value)}
            placeholder="Filter services..."
            className="nd-input"
            style={{ paddingLeft: "2.35rem", minHeight: "38px", fontSize: "0.86rem" }}
            aria-label="Filter legal services"
          />
        </div>
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fill, minmax(min(100%, 340px), 1fr))",
          borderLeft: "1px solid var(--rule-hairline)",
          borderTop: "1px solid var(--rule-hairline)",
        }}
      >
        {filtered.map((svc) => (
          <Link
            key={svc.id}
            href={localePath(locale, `/services/${svc.slug}`)}
            className="nd-service-cell"
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "0.75rem", marginBottom: "0.7rem" }}>
              <span className="nd-mono" style={{ fontSize: "0.72rem", color: "var(--accent-brass)", flexShrink: 0 }}>
                {svc.code}
              </span>
              <span className="nd-mono" style={{ fontSize: "0.66rem", color: "var(--ink-muted)", textTransform: "uppercase", textAlign: "right" }}>
                {svc.categoryName.split(",")[0].split("&")[0].trim()}
              </span>
            </div>
            <h3 className="nd-serif" style={{ fontSize: "1.48rem", margin: "0 0 0.5rem", fontWeight: 500, lineHeight: 1.15 }}>
              {svc.title}
            </h3>
            <p style={{ margin: "0 0 1.25rem", fontSize: "0.86rem", color: "var(--ink-secondary)", lineHeight: 1.56 }}>
              {svc.shortSummary}
            </p>
            <span className="nd-service-arrow">
              Read Guide <ArrowRight size={13} />
            </span>
          </Link>
        ))}
      </div>

      {filtered.length === 0 ? (
        <p style={{ padding: "2.5rem 0", color: "var(--ink-muted)", textAlign: "center" }}>
          No services match &ldquo;{filterText}&rdquo;.
        </p>
      ) : null}

      <div style={{ marginTop: "2.25rem", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "1rem" }}>
        <span className="nd-mono" style={{ fontSize: "0.76rem", color: "var(--ink-muted)" }}>
          Showing {filtered.length} of {services.length} structured practice guides
        </span>
        <Link href={localePath(locale, "/services")} className="nd-link-rule">
          {viewAllLabel} <ArrowRight size={15} />
        </Link>
      </div>
    </div>
  );
}
