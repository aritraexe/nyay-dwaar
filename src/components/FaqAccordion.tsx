"use client";

import { useState } from "react";
import { Plus, Minus } from "lucide-react";

export function FaqAccordion({ items }: { items: { id: string; question: string; answer: string }[] }) {
  const [openId, setOpenId] = useState<string | null>(items[0]?.id ?? null);

  return (
    <div style={{ borderTop: "1px solid var(--rule-strong)" }}>
      {items.map((item) => {
        const isOpen = openId === item.id;
        return (
          <div key={item.id} style={{ borderBottom: "1px solid var(--rule-hairline)" }}>
            <button
              type="button"
              aria-expanded={isOpen}
              onClick={() => setOpenId(isOpen ? null : item.id)}
              style={{
                width: "100%",
                background: "transparent",
                border: "none",
                padding: "1.25rem 0",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                gap: "1rem",
                textAlign: "left",
                cursor: "pointer",
              }}
            >
              <span className="nd-serif" style={{ fontSize: "clamp(1.18rem, 1.8vw, 1.42rem)", fontWeight: 500, color: isOpen ? "var(--accent-primary)" : "var(--ink-primary)" }}>
                {item.question}
              </span>
              <span style={{ color: "var(--accent-brass)", flexShrink: 0 }}>
                {isOpen ? <Minus size={18} /> : <Plus size={18} />}
              </span>
            </button>
            {isOpen ? (
              <div style={{ paddingBottom: "1.35rem", color: "var(--ink-secondary)", fontSize: "0.94rem", lineHeight: 1.68, maxWidth: "70ch" }}>
                {item.answer}
              </div>
            ) : null}
          </div>
        );
      })}
    </div>
  );
}
