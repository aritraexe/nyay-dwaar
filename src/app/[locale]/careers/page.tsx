import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight, Briefcase, ShieldCheck } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { isLocale, localePath } from "@/lib/i18n";

export const metadata: Metadata = {
  title: "Careers & Internships | Nyay Dwaar",
  description: "Explore verified legal career opportunities, research fellowships, and internships at Nyay Dwaar.",
};

export default async function CareersPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params;
  const locale = isLocale(raw) ? raw : "en";

  const [publishedOpps, closedOpps] = await Promise.all([
    prisma.careerOpportunity.findMany({
      where: { status: "PUBLISHED", isPlaceholder: false },
      orderBy: { sortOrder: "asc" },
    }),
    prisma.careerOpportunity.findMany({
      where: { status: { in: ["CLOSED", "ARCHIVED"] }, isPlaceholder: false },
      orderBy: { updatedAt: "desc" },
      take: 6,
    }),
  ]);

  return (
    <div className="nd-section" style={{ borderBottom: "none" }}>
      <div className="nd-container">
        <nav className="nd-breadcrumbs" aria-label="Breadcrumb">
          <Link href={localePath(locale, "/")}>Home</Link>
          <span>/</span>
          <span>Careers</span>
        </nav>

        <div style={{ maxWidth: "62ch", marginBottom: "2.5rem" }}>
          <div className="nd-eyebrow">Recruitment &amp; Internships</div>
          <h1 className="nd-h1" style={{ fontSize: "clamp(2.3rem, 4.4vw, 3.8rem)" }}>
            Careers at Nyay Dwaar
          </h1>
          <p className="nd-lead" style={{ marginTop: "1rem" }}>
            We do not publish fictional vacancies. Verified legal roles, clerkships, and law
            school internships appear here immediately when opened through our recruitment system.
          </p>
        </div>

        {publishedOpps.length === 0 ? (
          <div style={{ border: "1px solid var(--rule-strong)", background: "var(--bg-elevated)", padding: "clamp(2rem, 4vw, 3rem)", maxWidth: "740px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "0.65rem", color: "var(--accent-brass)", marginBottom: "0.85rem" }}>
              <Briefcase size={20} />
              <span className="nd-mono" style={{ fontSize: "0.74rem", textTransform: "uppercase", letterSpacing: "0.12em" }}>
                No Live Vacancies Currently Open
              </span>
            </div>
            <h2 className="nd-serif" style={{ fontSize: "1.75rem", margin: "0 0 0.75rem" }}>
              Recruitment templates are prepared inside the administrative platform.
            </h2>
            <p style={{ color: "var(--ink-secondary)", fontSize: "0.94rem", lineHeight: 1.65, margin: "0 0 1.5rem" }}>
              In line with our strict honesty standard, draft position templates stay unpublished
              until an actual vacancy, location, eligibility window, and deadline are approved by
              Nyay Dwaar leadership.
            </p>
            <div className="nd-notice" style={{ display: "flex", gap: "0.65rem", alignItems: "center", marginBottom: "1.5rem", fontSize: "0.84rem" }}>
              <ShieldCheck size={17} style={{ color: "var(--accent-brass)", flexShrink: 0 }} />
              <span>Candidate résumés submitted to open roles are isolated in non-public private storage with role-gated audit downloads.</span>
            </div>
            <Link href={localePath(locale, "/careers/apply")} className="nd-btn nd-btn-outline">
              View Application Portal
            </Link>
          </div>
        ) : (
          <div style={{ borderTop: "1px solid var(--rule-strong)" }}>
            {publishedOpps.map((opp) => (
              <Link
                key={opp.id}
                href={localePath(locale, `/careers/${opp.slug}`)}
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr auto",
                  gap: "1rem",
                  alignItems: "center",
                  paddingBlock: "1.6rem",
                  borderBottom: "1px solid var(--rule-hairline)",
                }}
              >
                <div>
                  <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap", marginBottom: "0.45rem" }}>
                    <span className="nd-meta-tag">{opp.employmentType.replace("_", " ")}</span>
                    <span className="nd-meta-tag">{opp.department}</span>
                    <span className="nd-meta-tag">{opp.location}</span>
                  </div>
                  <h2 className="nd-serif" style={{ fontSize: "1.65rem", margin: "0 0 0.35rem" }}>{opp.title}</h2>
                  <p style={{ margin: 0, color: "var(--ink-secondary)", fontSize: "0.9rem" }}>{opp.summary}</p>
                </div>
                <span className="nd-link-rule">
                  View Role <ArrowRight size={14} />
                </span>
              </Link>
            ))}
          </div>
        )}

        {closedOpps.length > 0 ? (
          <div style={{ marginTop: "3.5rem" }}>
            <h2 className="nd-h3" style={{ marginBottom: "1rem" }}>Recently Closed Roles</h2>
            {closedOpps.map((c) => (
              <div key={c.id} style={{ padding: "0.9rem 0", borderBottom: "1px solid var(--rule-hairline)", color: "var(--ink-muted)", fontSize: "0.9rem" }}>
                {c.title} — <span className="nd-mono" style={{ fontSize: "0.72rem" }}>{c.status}</span>
              </div>
            ))}
          </div>
        ) : null}
      </div>
    </div>
  );
}
