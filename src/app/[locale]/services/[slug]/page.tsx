import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ArrowLeft, ArrowRight, Calendar, FileText, Scale, ShieldAlert } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getDictionary, isLocale, localePath } from "@/lib/i18n";
import { getPublicSiteSettings, getServiceDetailBySlug, trackAnalyticsEvent } from "@/lib/queries";
import { safeJsonParse } from "@/lib/validation";
import { FaqAccordion } from "@/components/FaqAccordion";
import { EnquiryForm } from "@/components/EnquiryForm";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale: raw, slug } = await params;
  const locale = isLocale(raw) ? raw : "en";
  const service = await getServiceDetailBySlug(slug, locale);
  if (!service) return { title: "Service Not Found | Nyay Dwaar" };

  const settings = await getPublicSiteSettings();
  const baseUrl = settings.domainUrl.replace(/\/$/, "");
  return {
    title: service.seoTitle || `${service.title} | Nyay Dwaar`,
    description: service.seoDescription || service.shortSummary,
    alternates: {
      canonical: locale === "en" ? `${baseUrl}/services/${slug}` : `${baseUrl}/${locale}/services/${slug}`,
      languages: {
        "en-IN": `${baseUrl}/services/${slug}`,
        "hi-IN": `${baseUrl}/hi/services/${slug}`,
        "pa-IN": `${baseUrl}/pa/services/${slug}`,
      },
    },
    openGraph: {
      title: `${service.title} | Nyay Dwaar`,
      description: service.shortSummary,
      images: [`${baseUrl}${service.heroImageUrl}`],
    },
  };
}

export default async function ServiceDetailPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale: raw, slug } = await params;
  const locale = isLocale(raw) ? raw : "en";
  const dict = getDictionary(locale);

  const service = await getServiceDetailBySlug(slug, locale);
  if (!service) notFound();

  await trackAnalyticsEvent({
    eventName: "SERVICE_VIEW",
    path: `/services/${slug}`,
    locale,
    entitySlug: slug,
  });

  const scopeItems = safeJsonParse<string[]>(service.scopeItemsJson, []);
  const situations = safeJsonParse<string[]>(service.situationsJson, []);
  const processSteps = safeJsonParse<{ step: string; title: string; detail: string }[]>(service.processStepsJson, []);
  const documents = safeJsonParse<string[]>(service.documentsJson, []);
  const statutes = safeJsonParse<{ act: string; note: string; transitionNote?: string }[]>(service.statutesJson, []);
  const relatedSlugs = safeJsonParse<string[]>(service.relatedSlugsJson, []);

  const [relatedServices, relatedArticles, allServices, settings] = await Promise.all([
    relatedSlugs.length
      ? prisma.legalService.findMany({
          where: { slug: { in: relatedSlugs }, status: "PUBLISHED" },
          select: { id: true, code: true, slug: true, title: true, shortSummary: true },
        })
      : Promise.resolve([]),
    prisma.article.findMany({
      where: { status: "PUBLISHED", relatedServiceSlugsJson: { contains: slug } },
      select: { id: true, slug: true, title: true, excerpt: true, readingMinutes: true },
      take: 3,
    }),
    prisma.legalService.findMany({ where: { status: "PUBLISHED" }, select: { id: true, title: true }, orderBy: { sortOrder: "asc" } }),
    getPublicSiteSettings(),
  ]);

  const baseUrl = settings.domainUrl.replace(/\/$/, "");
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: `${baseUrl}/` },
      { "@type": "ListItem", position: 2, name: "Legal Services", item: `${baseUrl}/services` },
      { "@type": "ListItem", position: 3, name: service.originalTitleEn, item: `${baseUrl}/services/${service.slug}` },
    ],
  };

  // Adaptive composition rhythm based on layoutVariant (CHAMBER | BRIEF | PROCEDURAL | ADVISORY)
  const isProcedural = service.layoutVariant === "PROCEDURAL";
  const isBrief = service.layoutVariant === "BRIEF";

  return (
    <article>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      {/* Header Band — varies subtly by service variant */}
      <header
        style={{
          backgroundColor: isBrief ? "var(--bg-ink-band)" : "var(--bg-surface)",
          color: isBrief ? "var(--ink-on-dark)" : "var(--ink-primary)",
          borderBottom: "1px solid var(--rule-hairline)",
          paddingBlock: "clamp(2.5rem, 5vw, 4.25rem)",
        }}
      >
        <div className="nd-container">
          <nav
            className="nd-breadcrumbs"
            aria-label="Breadcrumb"
            style={{ color: isBrief ? "var(--ink-on-dark-muted)" : "var(--ink-muted)" }}
          >
            <Link href={localePath(locale, "/")}>Home</Link>
            <span>/</span>
            <Link href={localePath(locale, "/services")}>Services</Link>
            <span>/</span>
            <span>{service.category.name}</span>
          </nav>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 340px), 1fr))",
              gap: "clamp(2rem, 4vw, 4rem)",
              alignItems: "center",
            }}
          >
            <div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: "0.55rem", marginBottom: "1rem" }}>
                <span className="nd-meta-tag" style={{ borderColor: isBrief ? "var(--rule-on-dark)" : "var(--rule-strong)", color: isBrief ? "var(--accent-brass-light)" : "var(--accent-brass)" }}>
                  {service.code} · {service.category.name}
                </span>
                {service.needsLegalReview ? (
                  <span className="nd-meta-tag" style={{ borderColor: isBrief ? "var(--rule-on-dark)" : "var(--rule-hairline)", color: isBrief ? "var(--ink-on-dark-muted)" : "var(--ink-muted)" }}>
                    {dict.sections.pendingReviewBadge}
                  </span>
                ) : null}
              </div>

              <h1 className="nd-h1" style={{ fontSize: "clamp(2.15rem, 4.2vw, 3.7rem)", color: "inherit" }}>
                {service.title}
              </h1>
              <p
                className="nd-lead"
                style={{
                  marginTop: "1.15rem",
                  marginBottom: "1.75rem",
                  color: isBrief ? "var(--ink-on-dark-muted)" : "var(--ink-secondary)",
                }}
              >
                {service.shortSummary}
              </p>

              <div style={{ display: "flex", flexWrap: "wrap", gap: "0.75rem" }}>
                <Link href={localePath(locale, "/consultations")} className="nd-btn nd-btn-primary">
                  <Calendar size={15} /> Book Consultation
                </Link>
                <a href="#service-enquiry" className={isBrief ? "nd-btn nd-btn-outline-light" : "nd-btn nd-btn-outline"}>
                  {dict.common.submitEnquiry}
                </a>
              </div>
            </div>

            <div style={{ border: `1px solid ${isBrief ? "var(--rule-on-dark)" : "var(--rule-hairline)"}`, overflow: "hidden", aspectRatio: "4 / 3" }}>
              <img
                src={service.heroImageUrl}
                alt={service.title}
                style={{ width: "100%", height: "100%", objectFit: "cover" }}
              />
            </div>
          </div>
        </div>
      </header>

      {/* Main Content Spread */}
      <div className="nd-section">
        <div className="nd-container">
          {service.isTranslatedDraft ? (
            <div className="nd-notice nd-notice-warn" style={{ marginBottom: "2rem" }}>
              {dict.common.languageDraftNote}
            </div>
          ) : null}

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "minmax(0, 1.35fr) minmax(0, 0.65fr)",
              gap: "clamp(2.25rem, 5vw, 4.5rem)",
              alignItems: "start",
            }}
            className="nd-svc-layout"
          >
            {/* Left Primary Reading Column */}
            <div style={{ display: "flex", flexDirection: "column", gap: "3rem" }}>
              <section>
                <div className="nd-eyebrow">{dict.common.overview}</div>
                <p style={{ fontSize: "1.06rem", lineHeight: 1.76, color: "var(--ink-primary)", margin: 0, maxWidth: "68ch" }}>
                  {service.overview}
                </p>
              </section>

              {/* Procedural Timeline placed higher for PROCEDURAL services */}
              {isProcedural && processSteps.length > 0 ? (
                <section>
                  <div className="nd-eyebrow">{dict.common.process}</div>
                  <div style={{ borderTop: "1px solid var(--rule-strong)" }}>
                    {processSteps.map((st) => (
                      <div key={st.step} style={{ display: "grid", gridTemplateColumns: "52px 1fr", gap: "1rem", paddingBlock: "1.2rem", borderBottom: "1px solid var(--rule-hairline)" }}>
                        <span className="nd-mono" style={{ color: "var(--accent-primary)", fontSize: "0.86rem", fontWeight: 600 }}>{st.step}</span>
                        <div>
                          <h3 className="nd-serif" style={{ fontSize: "1.35rem", margin: "0 0 0.28rem" }}>{st.title}</h3>
                          <p style={{ margin: 0, fontSize: "0.92rem", color: "var(--ink-secondary)" }}>{st.detail}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </section>
              ) : null}

              {/* Scope of Assistance */}
              {scopeItems.length > 0 ? (
                <section>
                  <div className="nd-eyebrow">{dict.common.scope}</div>
                  <ul style={{ listStyle: "none", padding: 0, margin: 0, borderTop: "1px solid var(--rule-strong)" }}>
                    {scopeItems.map((item, idx) => (
                      <li
                        key={idx}
                        style={{
                          padding: "0.95rem 0",
                          borderBottom: "1px solid var(--rule-hairline)",
                          display: "grid",
                          gridTemplateColumns: "28px 1fr",
                          gap: "0.65rem",
                          alignItems: "baseline",
                          fontSize: "0.96rem",
                        }}
                      >
                        <span className="nd-mono" style={{ fontSize: "0.72rem", color: "var(--accent-brass)" }}>
                          {String(idx + 1).padStart(2, "0")}
                        </span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </section>
              ) : null}

              {/* Situations */}
              {situations.length > 0 ? (
                <section>
                  <div className="nd-eyebrow">{dict.common.situations}</div>
                  <div style={{ display: "grid", gap: "0.85rem" }}>
                    {situations.map((sit, idx) => (
                      <div key={idx} style={{ padding: "1rem 1.25rem", background: "var(--bg-surface)", borderLeft: "2px solid var(--accent-primary)", fontSize: "0.94rem" }}>
                        {sit}
                      </div>
                    ))}
                  </div>
                </section>
              ) : null}

              {/* Standard Procedural Steps position for non-PROCEDURAL variants */}
              {!isProcedural && processSteps.length > 0 ? (
                <section>
                  <div className="nd-eyebrow">{dict.common.process}</div>
                  <div style={{ borderTop: "1px solid var(--rule-strong)" }}>
                    {processSteps.map((st) => (
                      <div key={st.step} style={{ display: "grid", gridTemplateColumns: "52px 1fr", gap: "1rem", paddingBlock: "1.2rem", borderBottom: "1px solid var(--rule-hairline)" }}>
                        <span className="nd-mono" style={{ color: "var(--accent-primary)", fontSize: "0.86rem", fontWeight: 600 }}>{st.step}</span>
                        <div>
                          <h3 className="nd-serif" style={{ fontSize: "1.35rem", margin: "0 0 0.28rem" }}>{st.title}</h3>
                          <p style={{ margin: 0, fontSize: "0.92rem", color: "var(--ink-secondary)" }}>{st.detail}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </section>
              ) : null}

              {/* Statutes & Transitional Provisions */}
              {statutes.length > 0 ? (
                <section>
                  <div className="nd-eyebrow">
                    <Scale size={13} /> {dict.common.statutes}
                  </div>
                  <div style={{ display: "grid", gap: "1rem" }}>
                    {statutes.map((st, idx) => (
                      <div key={idx} style={{ border: "1px solid var(--rule-hairline)", background: "var(--bg-elevated)", padding: "1.25rem" }}>
                        <h3 className="nd-serif" style={{ fontSize: "1.28rem", margin: "0 0 0.35rem", fontWeight: 600 }}>
                          {st.act}
                        </h3>
                        <p style={{ margin: 0, fontSize: "0.9rem", color: "var(--ink-secondary)" }}>{st.note}</p>
                        {st.transitionNote ? (
                          <p style={{ margin: "0.65rem 0 0", fontSize: "0.82rem", color: "var(--status-warn)", fontStyle: "italic" }}>
                            Transitional Note: {st.transitionNote}
                          </p>
                        ) : null}
                      </div>
                    ))}
                  </div>
                </section>
              ) : null}

              {/* Service FAQs */}
              {service.faqs.length > 0 ? (
                <section>
                  <div className="nd-eyebrow">{dict.common.faqs}</div>
                  <FaqAccordion items={service.faqs} />
                </section>
              ) : null}
            </div>

            {/* Right Reference Rail */}
            <aside className="nd-svc-aside" style={{ display: "flex", flexDirection: "column", gap: "2rem" }}>
              {documents.length > 0 ? (
                <div style={{ border: "1px solid var(--rule-strong)", background: "var(--bg-elevated)", padding: "1.6rem" }}>
                  <h2 className="nd-serif" style={{ fontSize: "1.4rem", margin: "0 0 1rem", display: "flex", alignItems: "center", gap: "0.5rem" }}>
                    <FileText size={17} style={{ color: "var(--accent-primary)" }} />
                    {dict.common.documents}
                  </h2>
                  <ul style={{ margin: 0, paddingLeft: "1.1rem", display: "grid", gap: "0.6rem", fontSize: "0.88rem", color: "var(--ink-secondary)" }}>
                    {documents.map((doc, i) => (
                      <li key={i}>{doc}</li>
                    ))}
                  </ul>
                </div>
              ) : null}

              {service.jurisdictionNote ? (
                <div className="nd-notice" style={{ display: "flex", gap: "0.65rem", alignItems: "flex-start" }}>
                  <ShieldAlert size={17} style={{ flexShrink: 0, marginTop: "0.15rem", color: "var(--accent-brass)" }} />
                  <span style={{ fontSize: "0.84rem" }}>{service.jurisdictionNote}</span>
                </div>
              ) : null}

              {service.advocates.length > 0 ? (
                <div style={{ borderTop: "1px solid var(--rule-strong)", paddingTop: "1.25rem" }}>
                  <div className="nd-mono" style={{ fontSize: "0.7rem", letterSpacing: "0.12em", textTransform: "uppercase", color: "var(--ink-muted)", marginBottom: "0.85rem" }}>
                    Associated Counsel Desk
                  </div>
                  {service.advocates.map(({ advocate }) => (
                    <Link
                      key={advocate.id}
                      href={localePath(locale, `/team/${advocate.slug}`)}
                      style={{ display: "block", padding: "0.75rem 0", borderBottom: "1px solid var(--rule-hairline)" }}
                    >
                      <div style={{ fontWeight: 600, fontSize: "0.9rem" }}>{advocate.fullName}</div>
                      <div style={{ fontSize: "0.78rem", color: "var(--ink-muted)" }}>{advocate.designation}</div>
                    </Link>
                  ))}
                </div>
              ) : null}

              {relatedArticles.length > 0 ? (
                <div style={{ borderTop: "1px solid var(--rule-strong)", paddingTop: "1.25rem" }}>
                  <div className="nd-mono" style={{ fontSize: "0.7rem", letterSpacing: "0.12em", textTransform: "uppercase", color: "var(--ink-muted)", marginBottom: "0.85rem" }}>
                    Related Reading
                  </div>
                  {relatedArticles.map((art) => (
                    <Link
                      key={art.id}
                      href={localePath(locale, `/knowledge/${art.slug}`)}
                      style={{ display: "block", padding: "0.65rem 0", borderBottom: "1px solid var(--rule-hairline)" }}
                    >
                      <div style={{ fontSize: "0.88rem", fontWeight: 500 }}>{art.title}</div>
                      <div className="nd-mono" style={{ fontSize: "0.68rem", color: "var(--ink-muted)", marginTop: "0.2rem" }}>
                        {art.readingMinutes} min read →
                      </div>
                    </Link>
                  ))}
                </div>
              ) : null}

              <Link href={localePath(locale, "/services")} className="nd-link-rule" style={{ alignSelf: "flex-start" }}>
                <ArrowLeft size={14} /> {dict.common.backToDirectory}
              </Link>
            </aside>
          </div>
        </div>
      </div>

      {/* Inline Service-Specific Enquiry Section */}
      <section id="service-enquiry" className="nd-section-surface">
        <div className="nd-container-narrow">
          <div className="nd-eyebrow">Structured Enquiry</div>
          <h2 className="nd-h2" style={{ marginBottom: "0.65rem" }}>
            Enquire regarding {service.title}
          </h2>
          <p className="nd-lead" style={{ marginBottom: "2rem" }}>
            Submit a brief non-sensitive summary directly to our chambers desk. You will receive a
            tracked reference number upon successful submission.
          </p>
          <EnquiryForm
            services={allServices}
            preselectedServiceId={service.id}
            sourceType="SERVICE"
            locale={locale}
          />
        </div>
      </section>

      {/* Related Services */}
      {relatedServices.length > 0 ? (
        <section className="nd-section" style={{ borderBottom: "none" }}>
          <div className="nd-container">
            <div className="nd-eyebrow">{dict.common.relatedServices}</div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: "1.5rem" }}>
              {relatedServices.map((rs) => (
                <Link
                  key={rs.id}
                  href={localePath(locale, `/services/${rs.slug}`)}
                  style={{ border: "1px solid var(--rule-hairline)", padding: "1.4rem", background: "var(--bg-elevated)" }}
                >
                  <div className="nd-mono" style={{ fontSize: "0.7rem", color: "var(--accent-brass)", marginBottom: "0.45rem" }}>{rs.code}</div>
                  <h3 className="nd-serif" style={{ fontSize: "1.4rem", margin: "0 0 0.45rem" }}>{rs.title}</h3>
                  <p style={{ margin: "0 0 0.9rem", fontSize: "0.84rem", color: "var(--ink-secondary)" }}>{rs.shortSummary}</p>
                  <span className="nd-link-rule" style={{ fontSize: "0.8rem" }}>Read Guide <ArrowRight size={13} /></span>
                </Link>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      <style>{`
        @media (max-width: 920px) {
          .nd-svc-layout {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>
    </article>
  );
}
