"use client";

import { useEffect, useState } from "react";
import { Check, Moon, Palette, Sun } from "lucide-react";
import {
  CREATIVE_DIRECTIONS,
  DEFAULT_DIRECTION,
  DirectionId,
  isDirectionId,
} from "@/lib/directions";

export function DirectionSwitcher() {
  const [direction, setDirection] = useState<DirectionId>(DEFAULT_DIRECTION);
  const [theme, setTheme] = useState<"dark" | "light">("dark");

  useEffect(() => {
    const html = document.documentElement;
    const d = html.getAttribute("data-direction");
    if (isDirectionId(d)) setDirection(d);
    const t = html.getAttribute("data-theme");
    setTheme(t === "light" ? "light" : "dark");

    // Keep switcher synced if user clicks the header theme toggle
    const observer = new MutationObserver(() => {
      const nextT = html.getAttribute("data-theme");
      setTheme(nextT === "light" ? "light" : "dark");
      const nextD = html.getAttribute("data-direction");
      if (isDirectionId(nextD)) setDirection(nextD);
    });
    observer.observe(html, { attributes: true, attributeFilter: ["data-theme", "data-direction"] });
    return () => observer.disconnect();
  }, []);

  const selectDirection = (id: DirectionId) => {
    setDirection(id);
    document.documentElement.setAttribute("data-direction", id);
    try {
      localStorage.setItem("nd_direction", id);
      document.cookie = `nd_direction=${id}; path=/; max-age=31536000; SameSite=Lax`;
    } catch {
      // ignore storage failure
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const toggleTheme = () => {
    const next = theme === "dark" ? "light" : "dark";
    setTheme(next);
    document.documentElement.setAttribute("data-theme", next);
    try {
      localStorage.setItem("nd_theme", next);
    } catch {
      // ignore
    }
  };

  return (
    <section
      id="creative-directions"
      aria-label="Client Design Direction Switcher"
      style={{
        marginTop: "2.5rem",
        paddingTop: "2rem",
        borderTop: "1px solid var(--rule-on-dark)",
      }}
    >
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "space-between",
          alignItems: "center",
          gap: "0.75rem",
          marginBottom: "1.1rem",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "0.55rem" }}>
          <Palette size={15} style={{ color: "var(--accent-brass-light)" }} />
          <span
            className="nd-mono"
            style={{
              fontSize: "0.7rem",
              letterSpacing: "0.14em",
              textTransform: "uppercase",
              color: "var(--accent-brass-light)",
            }}
          >
            Client Concept Preview — Switch Design Direction &amp; Layout
          </span>
        </div>

        <button
          type="button"
          onClick={toggleTheme}
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: "0.45rem",
            padding: "0.4rem 0.85rem",
            background: "transparent",
            border: "1px solid var(--rule-on-dark)",
            color: "var(--ink-on-dark)",
            fontSize: "0.74rem",
            fontFamily: "var(--font-mono)",
            cursor: "pointer",
            borderRadius: "3px",
          }}
        >
          {theme === "dark" ? <Sun size={13} /> : <Moon size={13} />}
          <span>{theme === "dark" ? "Preview Light Mode" : "Switch to Dark (Default)"}</span>
        </button>
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 240px), 1fr))",
          gap: "0.75rem",
        }}
      >
        {CREATIVE_DIRECTIONS.map((dir) => {
          const active = direction === dir.id;
          return (
            <button
              key={dir.id}
              type="button"
              onClick={() => selectDirection(dir.id)}
              aria-pressed={active}
              style={{
                textAlign: "left",
                padding: "0.95rem 1.05rem",
                background: active ? "rgba(255,255,255,0.08)" : "rgba(255,255,255,0.025)",
                border: active
                  ? "1px solid var(--accent-brass-light)"
                  : "1px solid var(--rule-on-dark)",
                color: "var(--ink-on-dark)",
                cursor: "pointer",
                borderRadius: "4px",
                display: "flex",
                flexDirection: "column",
                gap: "0.4rem",
                transition: "background-color 160ms ease, border-color 160ms ease",
              }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  width: "100%",
                  gap: "0.5rem",
                }}
              >
                <span style={{ display: "inline-flex", alignItems: "center", gap: "0.45rem" }}>
                  <span className="nd-mono" style={{ fontSize: "0.68rem", color: "var(--accent-brass-light)" }}>
                    {dir.index}
                  </span>
                  <strong style={{ fontSize: "0.86rem", fontWeight: 600 }}>{dir.name}</strong>
                </span>
                {active ? (
                  <span
                    className="nd-mono"
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: "0.25rem",
                      fontSize: "0.62rem",
                      color: "var(--accent-brass-light)",
                      textTransform: "uppercase",
                    }}
                  >
                    <Check size={12} /> Active
                  </span>
                ) : null}
              </div>

              <span style={{ fontSize: "0.75rem", color: "var(--ink-on-dark-muted)", lineHeight: 1.45 }}>
                {dir.tagline}
              </span>

              <div
                style={{
                  marginTop: "auto",
                  paddingTop: "0.45rem",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  width: "100%",
                }}
              >
                <span className="nd-mono" style={{ fontSize: "0.64rem", color: "var(--ink-on-dark-muted)" }}>
                  {dir.fontLabel}
                </span>
                <span style={{ display: "inline-flex", gap: "3px" }} aria-hidden="true">
                  {dir.swatches.map((hex) => (
                    <span
                      key={hex}
                      style={{
                        width: "11px",
                        height: "11px",
                        backgroundColor: hex,
                        border: "1px solid rgba(255,255,255,0.28)",
                        borderRadius: "2px",
                        display: "inline-block",
                      }}
                    />
                  ))}
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
