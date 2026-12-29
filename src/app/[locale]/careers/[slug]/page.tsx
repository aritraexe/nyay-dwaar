import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { isLocale, localePath } from "@/lib/i18n";
import { safeJsonParse } from "@/lib/validation";
import { CareerApplyForm } from "@/components/CareerApplyForm";

export default async function CareerDetailPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale: raw, slug } = await params;
  const locale = isLocale(raw) ? raw : "en";

  const opp = await prisma.careerOpportunity.findFirst({
    where: { slug, status: "PUBLISHED", isPlaceholder: false },
  });
  if (!opp) notFound();

  const responsibilities = safeJsonParse<string[]>(opp.responsibilitiesJson, []);
  const requirements = safeJsonParse<string[]>(opp.requirementsJson, []);

  return (
    <div className="nd-section" style={{ borderBottom: "none" }}>
      <div className="nd-container-narrow">
        <nav className="nd-breadcrumbs" aria-label="Breadcrumb">
          <Link href={localePath(locale, "/")}>Home</Link>
          <span>/</span>
          <Link href={localePath(locale, "/careers")}>Careers</Link>
          <span>/</span>
          <span>{opp.title}</span>
        </nav>

        <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap", marginBottom: "0.85rem" }}>
          <span className="nd-meta-tag">{opp.employmentType.replace("_", " ")}</span>
          <span className="nd-meta-tag">{opp.department}</span>
          <span className="nd-meta-tag">{opp.location}</span>
        </div>

        <h1 className="nd-h1" style={{ fontSize: "clamp(2rem, 4vw, 3.2rem)" }}>{opp.title}</h1>
        <p className="nd-lead" style={{ marginTop: "1rem" }}>{opp.description}</p>

        {responsibilities.length > 0 ? (
          <section style={{ marginTop: "2.25rem" }}>
            <h2 className="nd-serif" style={{ fontSize: "1.5rem", marginBottom: "0.65rem" }}>Key Responsibilities</h2>
            <ul style={{ paddingLeft: "1.2rem", color: "var(--ink-secondary)", lineHeight: 1.7 }}>
              {responsibilities.map((r, i) => <li key={i}>{r}</li>)}
            </ul>
          </section>
        ) : null}

        {requirements.length > 0 ? (
          <section style={{ marginTop: "1.75rem" }}>
            <h2 className="nd-serif" style={{ fontSize: "1.5rem", marginBottom: "0.65rem" }}>Eligibility &amp; Qualifications</h2>
            <ul style={{ paddingLeft: "1.2rem", color: "var(--ink-secondary)", lineHeight: 1.7 }}>
              {requirements.map((r, i) => <li key={i}>{r}</li>)}
            </ul>
          </section>
        ) : null}

        <section style={{ marginTop: "3rem", border: "1px solid var(--rule-strong)", background: "var(--bg-elevated)", padding: "2rem" }}>
          <div className="nd-eyebrow">Secure Application</div>
          <h2 className="nd-h3" style={{ marginBottom: "1.25rem" }}>Apply for {opp.title}</h2>
          <CareerApplyForm opportunities={[{ id: opp.id, title: opp.title, employmentType: opp.employmentType }]} preselectedId={opp.id} />
        </section>

        <div style={{ marginTop: "2rem" }}>
          <Link href={localePath(locale, "/careers")} className="nd-link-rule">
            <ArrowLeft size={14} /> Back to Careers
          </Link>
        </div>
      </div>
    </div>
  );
}
