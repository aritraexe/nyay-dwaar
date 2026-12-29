import Link from "next/link";
import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { isLocale, localePath } from "@/lib/i18n";
import { CareerApplyForm } from "@/components/CareerApplyForm";

export const metadata: Metadata = {
  title: "Career Application Portal | Nyay Dwaar",
  description: "Submit your application and résumé securely to open verified positions at Nyay Dwaar.",
};

export default async function CareerApplyPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params;
  const locale = isLocale(raw) ? raw : "en";

  const openOpps = await prisma.careerOpportunity.findMany({
    where: { status: "PUBLISHED", isPlaceholder: false },
    select: { id: true, title: true, employmentType: true },
    orderBy: { sortOrder: "asc" },
  });

  return (
    <div className="nd-section" style={{ borderBottom: "none" }}>
      <div className="nd-container-narrow">
        <nav className="nd-breadcrumbs" aria-label="Breadcrumb">
          <Link href={localePath(locale, "/")}>Home</Link>
          <span>/</span>
          <Link href={localePath(locale, "/careers")}>Careers</Link>
          <span>/</span>
          <span>Apply</span>
        </nav>

        <div className="nd-eyebrow">Candidate Portal</div>
        <h1 className="nd-h1" style={{ fontSize: "clamp(2.1rem, 4vw, 3.4rem)", marginBottom: "1rem" }}>
          Career Application
        </h1>
        <p className="nd-lead" style={{ marginBottom: "2rem" }}>
          Uploaded documents are validated by file signature and isolated in non-public storage
          protected by strict role-based recruitment permissions.
        </p>

        <div style={{ border: "1px solid var(--rule-strong)", background: "var(--bg-elevated)", padding: "clamp(1.5rem, 3.5vw, 2.5rem)" }}>
          <CareerApplyForm opportunities={openOpps} />
        </div>
      </div>
    </div>
  );
}
