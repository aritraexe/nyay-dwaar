import Link from "next/link";
import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { isLocale, localePath } from "@/lib/i18n";
import { FaqAccordion } from "@/components/FaqAccordion";

export const metadata: Metadata = {
  title: "Frequently Asked Questions | Nyay Dwaar",
  description: "Common questions regarding consultations, disclaimers, placeholders, privacy, and multilingual content on Nyay Dwaar.",
};

export default async function FaqPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params;
  const locale = isLocale(raw) ? raw : "en";

  const faqs = await prisma.faq.findMany({
    where: { isPublished: true, serviceId: null },
    orderBy: { sortOrder: "asc" },
  });

  return (
    <div className="nd-section" style={{ borderBottom: "none" }}>
      <div className="nd-container-narrow">
        <nav className="nd-breadcrumbs" aria-label="Breadcrumb">
          <Link href={localePath(locale, "/")}>Home</Link>
          <span>/</span>
          <span>FAQs</span>
        </nav>

        <div className="nd-eyebrow">Guidance</div>
        <h1 className="nd-h1" style={{ fontSize: "clamp(2.2rem, 4.2vw, 3.5rem)", marginBottom: "1rem" }}>
          Frequently Asked Questions
        </h1>
        <p className="nd-lead" style={{ marginBottom: "2.5rem" }}>
          General platform and consultation questions. Topic-specific FAQs are also available inside
          each of our 35 individual legal service pages.
        </p>

        <FaqAccordion items={faqs} />

        <div style={{ marginTop: "3rem", display: "flex", gap: "0.85rem", flexWrap: "wrap" }}>
          <Link href={localePath(locale, "/contact")} className="nd-btn nd-btn-primary">Ask a Question</Link>
          <Link href={localePath(locale, "/services")} className="nd-btn nd-btn-outline">Browse 35 Services</Link>
        </div>
      </div>
    </div>
  );
}
