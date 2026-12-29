import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getDictionary, isLocale, localePath } from "@/lib/i18n";
import { getPublishedServicesWithTranslations } from "@/lib/queries";
import { ServiceFolioIndex } from "@/components/HomeInteractive";

export const metadata: Metadata = {
  title: "Legal Services Directory — All 35 Practice Areas | Nyay Dwaar",
  description:
    "Browse all 35 structured legal practice areas at Nyay Dwaar across litigation, documentation, property, family, corporate, tax, and cyber law.",
};

export default async function ServicesDirectoryPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ category?: string }>;
}) {
  const { locale: raw } = await params;
  const { category: selectedSlug } = await searchParams;
  const locale = isLocale(raw) ? raw : "en";
  const dict = getDictionary(locale);

  const [services, categories] = await Promise.all([
    getPublishedServicesWithTranslations(locale),
    prisma.serviceCategory.findMany({ where: { isPublished: true }, orderBy: { sortOrder: "asc" } }),
  ]);

  const orderedCategories = selectedSlug
    ? [...categories].sort((a, b) => (a.slug === selectedSlug ? -1 : b.slug === selectedSlug ? 1 : a.sortOrder - b.sortOrder))
    : categories;

  return (
    <div className="nd-section" style={{ borderBottom: "none" }}>
      <div className="nd-container">
        <nav className="nd-breadcrumbs" aria-label="Breadcrumb">
          <Link href={localePath(locale, "/")}>Home</Link>
          <span>/</span>
          <span>Legal Services</span>
        </nav>

        <div style={{ maxWidth: "64ch", marginBottom: "2.75rem" }}>
          <div className="nd-eyebrow">Complete Catalogue · {services.length} Services</div>
          <h1 className="nd-h1" style={{ fontSize: "clamp(2.3rem, 4.5vw, 4rem)" }}>
            Legal Services Directory
          </h1>
          <p className="nd-lead" style={{ marginTop: "1rem" }}>
            Structured, plain-language legal guides spanning {categories.length} core disciplines.
            Every entry is centrally managed in our CMS and flagged for attorney verification prior
            to production launch.
          </p>
        </div>

        {locale !== "en" ? (
          <div className="nd-notice nd-notice-warn" style={{ marginBottom: "1.75rem" }}>
            {dict.common.languageDraftNote}
          </div>
        ) : null}

        <ServiceFolioIndex
          locale={locale}
          viewAllLabel="Book a Consultation"
          categories={orderedCategories.map((c) => ({ slug: c.slug, name: c.name }))}
          services={services.map((s) => ({
            id: s.id,
            code: s.code,
            slug: s.slug,
            title: s.title,
            shortSummary: s.shortSummary,
            categorySlug: s.category.slug,
            categoryName: s.category.name,
          }))}
        />

        {/* Editorial Category Index Below */}
        <div style={{ marginTop: "4.5rem", borderTop: "1px solid var(--rule-strong)", paddingTop: "3rem" }}>
          <h2 className="nd-h3" style={{ marginBottom: "2rem" }}>Directory by Practice Group</h2>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: "2rem" }}>
            {categories.map((cat) => {
              const catServices = services.filter((s) => s.categoryId === cat.id);
              return (
                <div key={cat.id} style={{ borderTop: "2px solid var(--accent-primary)", paddingTop: "1.1rem" }}>
                  <h3 className="nd-serif" style={{ fontSize: "1.4rem", margin: "0 0 0.45rem" }}>{cat.name}</h3>
                  <p style={{ fontSize: "0.84rem", color: "var(--ink-muted)", margin: "0 0 1rem" }}>{cat.description}</p>
                  <ul style={{ listStyle: "none", padding: 0, margin: 0, display: "grid", gap: "0.45rem" }}>
                    {catServices.map((s) => (
                      <li key={s.id}>
                        <Link
                          href={localePath(locale, `/services/${s.slug}`)}
                          style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: "0.88rem", padding: "0.28rem 0", borderBottom: "1px solid var(--rule-hairline)" }}
                        >
                          <span>{s.title}</span>
                          <ArrowRight size={13} style={{ color: "var(--accent-brass)" }} />
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
