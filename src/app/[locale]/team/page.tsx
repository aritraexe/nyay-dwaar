import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight, ShieldCheck } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { isLocale, localePath } from "@/lib/i18n";
import { safeJsonParse } from "@/lib/validation";

export const metadata: Metadata = {
  title: "Advocates & Legal Team Directory | Nyay Dwaar",
  description:
    "View verified Nyay Dwaar legal team profiles and provisional directory slots awaiting Bar Council enrolment verification.",
};

function initialsFrom(name: string): string {
  const words = name.replace(/\[.*?\]/g, "").trim().split(/\s+/).filter(Boolean);
  return words.slice(0, 2).map((w) => w[0]?.toUpperCase() ?? "").join("") || "ND";
}

export default async function TeamDirectoryPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params;
  const locale = isLocale(raw) ? raw : "en";

  const members = await prisma.advocate.findMany({
    where: { OR: [{ isPublished: true }, { showAsSlotOnSite: true }] },
    include: { services: { include: { service: { select: { title: true, slug: true } } } } },
    orderBy: { sortOrder: "asc" },
  });

  const hasOnlyProvisional = members.every((m) => m.isProvisional);

  return (
    <div className="nd-section" style={{ borderBottom: "none" }}>
      <div className="nd-container">
        <nav className="nd-breadcrumbs" aria-label="Breadcrumb">
          <Link href={localePath(locale, "/")}>Home</Link>
          <span>/</span>
          <span>Advocates &amp; Team</span>
        </nav>

        <div style={{ maxWidth: "62ch", marginBottom: "2.25rem" }}>
          <div className="nd-eyebrow">Chambers Directory</div>
          <h1 className="nd-h1" style={{ fontSize: "clamp(2.3rem, 4.4vw, 3.8rem)" }}>
            Advocates &amp; Legal Team
          </h1>
          <p className="nd-lead" style={{ marginTop: "1rem" }}>
            Factual directory structured to display Bar Council Rule 36 Schedule particulars —
            qualifications, enrolment details, broad practice areas, and languages spoken.
          </p>
        </div>

        {hasOnlyProvisional ? (
          <div className="nd-notice nd-notice-warn" style={{ marginBottom: "2.5rem", display: "flex", gap: "0.75rem", alignItems: "flex-start" }}>
            <ShieldCheck size={18} style={{ flexShrink: 0, marginTop: "0.15rem" }} />
            <span>
              <strong>Transparency Notice:</strong> No fabricated names, stock portraits, or
              invented Bar enrolment numbers are published on Nyay Dwaar. The monogram plates below
              represent reserved directory slots ready for verified onboarding via the Admin Panel.
            </span>
          </div>
        ) : null}

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(min(100%, 310px), 1fr))", gap: "1.75rem" }}>
          {members.map((m) => {
            const langs = safeJsonParse<string[]>(m.languagesJson, ["English"]);
            return (
              <Link
                key={m.id}
                href={localePath(locale, `/team/${m.slug}`)}
                style={{
                  border: "1px solid var(--rule-hairline)",
                  background: "var(--bg-elevated)",
                  display: "flex",
                  flexDirection: "column",
                }}
              >
                <div
                  style={{
                    aspectRatio: "4 / 3",
                    backgroundColor: "var(--bg-ink-band)",
                    borderBottom: "1px solid var(--rule-hairline)",
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: "0.65rem",
                    position: "relative",
                    overflow: "hidden",
                  }}
                >
                  {m.photoUrl ? (
                    <img src={m.photoUrl} alt={m.fullName} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                  ) : (
                    <>
                      <div
                        className="nd-serif"
                        style={{
                          width: "76px",
                          height: "76px",
                          border: "1px solid var(--accent-brass-light)",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          fontSize: "1.8rem",
                          color: "var(--ink-on-dark)",
                          letterSpacing: "0.08em",
                        }}
                      >
                        {initialsFrom(m.fullName)}
                      </div>
                      <span className="nd-mono" style={{ fontSize: "0.65rem", letterSpacing: "0.14em", textTransform: "uppercase", color: "var(--accent-brass-light)" }}>
                        {m.isProvisional ? "Provisional Slot" : m.roleType}
                      </span>
                    </>
                  )}
                </div>

                <div style={{ padding: "1.45rem", display: "flex", flexDirection: "column", flex: 1 }}>
                  <div className="nd-mono" style={{ fontSize: "0.68rem", color: "var(--accent-brass)", textTransform: "uppercase", marginBottom: "0.4rem" }}>
                    {m.roleType}
                  </div>
                  <h2 className="nd-serif" style={{ fontSize: "1.48rem", margin: "0 0 0.35rem" }}>{m.fullName}</h2>
                  <p style={{ margin: "0 0 0.9rem", fontSize: "0.86rem", color: "var(--ink-secondary)" }}>{m.designation}</p>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: "0.4rem", marginBottom: "1rem" }}>
                    {langs.map((l) => (
                      <span key={l} className="nd-meta-tag">{l}</span>
                    ))}
                  </div>
                  <span className="nd-link-rule" style={{ marginTop: "auto", alignSelf: "flex-start", fontSize: "0.8rem" }}>
                    View Profile <ArrowRight size={13} />
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}
