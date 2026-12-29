import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight, BookOpen, Calendar, Scale, ShieldCheck } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getDictionary, isLocale, localePath } from "@/lib/i18n";
import { getPublicSiteSettings, getPublishedServicesWithTranslations, trackAnalyticsEvent } from "@/lib/queries";
import { DwaarPortal3D } from "@/components/DwaarPortal3D";
import { PracticePillarsStage, ServiceFolioIndex } from "@/components/HomeInteractive";
import styles from "./Home.module.css";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale: raw } = await params;
  const locale = isLocale(raw) ? raw : "en";
  const settings = await getPublicSiteSettings();
  const baseUrl = settings.domainUrl.replace(/\/$/, "");
  const dict = getDictionary(locale);

  return {
    title: `${dict.brandName} — ${dict.tagline}`,
    description: dict.hero.subheadline,
    alternates: {
      canonical: locale === "en" ? `${baseUrl}/` : `${baseUrl}/${locale}`,
      languages: {
        "en-IN": `${baseUrl}/`,
        "hi-IN": `${baseUrl}/hi`,
        "pa-IN": `${baseUrl}/pa`,
      },
    },
    openGraph: {
      title: `${dict.brandName} — ${dict.tagline}`,
      description: dict.hero.subheadline,
      images: [`${baseUrl}/images/hero-dwaar-courtyard.jpg`],
    },
  };
}

export default async function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params;
  const locale = isLocale(raw) ? raw : "en";
  const dict = getDictionary(locale);

  const [services, categories, articles, settings] = await Promise.all([
    getPublishedServicesWithTranslations(locale),
    prisma.serviceCategory.findMany({
      where: { isPublished: true },
      orderBy: { sortOrder: "asc" },
      include: { _count: { select: { services: { where: { status: "PUBLISHED" } } } } },
    }),
    prisma.article.findMany({
      where: { status: "PUBLISHED" },
      include: { category: true },
      orderBy: [{ isFeatured: "desc" }, { publishedAt: "desc" }],
      take: 4,
    }),
    getPublicSiteSettings(),
  ]);

  await trackAnalyticsEvent({ eventName: "PAGE_VIEW", path: "/", locale });

  const baseUrl = settings.domainUrl.replace(/\/$/, "");
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: settings.brandName,
    url: baseUrl,
    description: dict.hero.subheadline,
    inLanguage: locale === "hi" ? "hi-IN" : locale === "pa" ? "pa-IN" : "en-IN",
  };

  const leadArticle = articles[0];
  const secondaryArticles = articles.slice(1);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* 1. MONUMENTAL HERO WITH LIVE 3D ARCHITECTURAL DWAAR PORTAL */}
      <section className={styles.heroSection}>
        <div className="nd-container">
          <div className={styles.heroGrid}>
            <div className="nd-reveal">
              <div className="nd-eyebrow">{dict.hero.eyebrow}</div>
              <h1 className="nd-h1">{dict.hero.headline}</h1>
              <p className="nd-lead" style={{ marginTop: "1.45rem", marginBottom: "2.1rem" }}>
                {dict.hero.subheadline}
              </p>

              <div style={{ display: "flex", flexWrap: "wrap", gap: "0.85rem", alignItems: "center" }}>
                <Link href={localePath(locale, "/services")} className="nd-btn nd-btn-primary">
                  {dict.hero.primaryCta} <ArrowRight size={16} />
                </Link>
                <Link href={localePath(locale, "/consultations")} className="nd-btn nd-btn-outline">
                  {dict.hero.secondaryCta}
                </Link>
              </div>

              <div className={styles.heroMetaStrip}>
                <div>
                  <div className="nd-mono" style={{ fontSize: "1.25rem", fontWeight: 500, color: "var(--accent-primary)" }}>
                    {services.length}
                  </div>
                  <div style={{ fontSize: "0.78rem", color: "var(--ink-muted)", marginTop: "0.15rem" }}>
                    Structured practice guides
                  </div>
                </div>
                <div>
                  <div className="nd-mono" style={{ fontSize: "1.25rem", fontWeight: 500, color: "var(--ink-primary)" }}>
                    EN · हिं · ਪੰ
                  </div>
                  <div style={{ fontSize: "0.78rem", color: "var(--ink-muted)", marginTop: "0.15rem" }}>
                    Multilingual framework
                  </div>
                </div>
                <div>
                  <div className="nd-mono" style={{ fontSize: "1.25rem", fontWeight: 500, color: "var(--ink-primary)" }}>
                    BCI R.36
                  </div>
                  <div style={{ fontSize: "0.78rem", color: "var(--ink-muted)", marginTop: "0.15rem" }}>
                    Informational compliance
                  </div>
                </div>
              </div>
            </div>

            <div className={styles.heroStageWrap}>
              <DwaarPortal3D />
              <div className={styles.heroStageCorner}>
                <span>{dict.hero.fallbackCaption}</span>
                <span>Drag / Move Cursor</span>
              </div>
            </div>
          </div>

          <div className="nd-notice" style={{ marginTop: "1.75rem", display: "flex", alignItems: "center", gap: "0.75rem", fontSize: "0.82rem" }}>
            <ShieldCheck size={17} style={{ flexShrink: 0, color: "var(--accent-brass)" }} />
            <span>{dict.sections.provisionalNotice}</span>
          </div>
        </div>
      </section>

      {/* 2. CINEMATIC ARCHITECTURAL COURTYARD BAND */}
      <section className={styles.archBanner} aria-label="Architectural identity banner">
        <img
          src="/images/hero-dwaar-courtyard.jpg"
          alt="Sunlit Dholpur sandstone threshold opening onto a quiet inner courtyard"
        />
        <div className={styles.archBannerScrim}>
          <div className="nd-container">
            <p
              className="nd-serif"
              style={{
                color: "var(--ink-on-dark)",
                fontSize: "clamp(1.45rem, 2.8vw, 2.45rem)",
                margin: 0,
                maxWidth: "34ch",
                lineHeight: 1.2,
              }}
            >
              “Dwaar” signifies a threshold—between uncertainty and informed procedure, between conflict and calm statutory clarity.
            </p>
          </div>
        </div>
      </section>

      {/* 3. FOUR PRACTICE PILLARS — DARK MINERAL INK STAGE */}
      <section className="nd-section-dark">
        <div className="nd-container">
          <div style={{ maxWidth: "60ch", marginBottom: "clamp(2.25rem, 4vw, 3.5rem)" }}>
            <div className="nd-eyebrow" style={{ color: "var(--accent-brass-light)" }}>
              {dict.sections.pillarsLabel}
            </div>
            <h2 className="nd-h2" style={{ color: "var(--ink-on-dark)" }}>
              {dict.sections.pillarsTitle}
            </h2>
          </div>

          <PracticePillarsStage
            locale={locale}
            categories={categories.map((c) => ({
              id: c.id,
              slug: c.slug,
              name: c.name,
              description: c.description,
              editorialImage: c.editorialImage,
              serviceCount: c._count.services,
            }))}
          />
        </div>
      </section>

      {/* 4. COMPLETE INTERACTIVE 35-SERVICE FOLIO INDEX */}
      <section className="nd-section">
        <div className="nd-container">
          <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "flex-end", gap: "1.5rem", marginBottom: "2.5rem" }}>
            <div style={{ maxWidth: "56ch" }}>
              <div className="nd-eyebrow">{dict.sections.practiceIndexLabel}</div>
              <h2 className="nd-h2">{dict.sections.practiceIndexTitle}</h2>
            </div>
            <p style={{ margin: 0, maxWidth: "40ch", fontSize: "0.9rem", color: "var(--ink-secondary)" }}>
              Each guide outlines typical scope, procedural stages, document considerations, and current Indian statutory frameworks (including BNS/BNSS/BSA transitions).
            </p>
          </div>

          {locale !== "en" ? (
            <div className="nd-notice nd-notice-warn" style={{ marginBottom: "1.5rem", fontSize: "0.84rem" }}>
              {dict.common.languageDraftNote}
            </div>
          ) : null}

          <ServiceFolioIndex
            locale={locale}
            viewAllLabel={dict.sections.viewAllServices}
            categories={categories.map((c) => ({ slug: c.slug, name: c.name }))}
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
        </div>
      </section>

      {/* 5. APPROACH & INSTITUTIONAL ETHOS SPREAD */}
      <section className="nd-section-surface">
        <div className="nd-container">
          <div className={styles.approachGrid}>
            <div>
              <div className="nd-eyebrow">{dict.sections.approachLabel}</div>
              <h2 className="nd-h2" style={{ marginBottom: "1.5rem" }}>
                {dict.sections.approachTitle}
              </h2>
              <div style={{ border: "1px solid var(--rule-hairline)", overflow: "hidden", marginBottom: "1.5rem" }}>
                <img
                  src="/images/about-library-atrium.jpg"
                  alt="Quiet private law library atrium with sandstone columns and linen-bound volumes"
                  style={{ width: "100%", aspectRatio: "16 / 10", objectFit: "cover" }}
                />
              </div>
              <Link href={localePath(locale, "/philosophy")} className="nd-link-rule">
                Read Our Philosophy &amp; Principles <ArrowRight size={15} />
              </Link>
            </div>

            <div>
              <div className={styles.principleRow}>
                <span className="nd-mono" style={{ color: "var(--accent-primary)", fontSize: "0.78rem" }}>I</span>
                <div>
                  <h3 className="nd-serif" style={{ fontSize: "1.45rem", margin: "0 0 0.35rem" }}>Primary Records First</h3>
                  <p style={{ margin: 0, fontSize: "0.92rem", color: "var(--ink-secondary)" }}>
                    Sound opinions depend on executed deeds, certified court records, statutory notices, and authenticated electronic evidence—not assumptions.
                  </p>
                </div>
              </div>
              <div className={styles.principleRow}>
                <span className="nd-mono" style={{ color: "var(--accent-primary)", fontSize: "0.78rem" }}>II</span>
                <div>
                  <h3 className="nd-serif" style={{ fontSize: "1.45rem", margin: "0 0 0.35rem" }}>Updated Statutory Awareness</h3>
                  <p style={{ margin: 0, fontSize: "0.92rem", color: "var(--ink-secondary)" }}>
                    Criminal, evidence, privacy, and mediation guides account for BNS/BNSS/BSA (effective 1 July 2024), DPDP Rules 2025, and the Mediation Act 2023—flagged for counsel review.
                  </p>
                </div>
              </div>
              <div className={styles.principleRow}>
                <span className="nd-mono" style={{ color: "var(--accent-primary)", fontSize: "0.78rem" }}>III</span>
                <div>
                  <h3 className="nd-serif" style={{ fontSize: "1.45rem", margin: "0 0 0.35rem" }}>No Unverified Claims or Guarantees</h3>
                  <p style={{ margin: 0, fontSize: "0.92rem", color: "var(--ink-secondary)" }}>
                    No invented success rates, fabricated reviews, or promises of guaranteed court outcomes or fund recovery. Honest legal counsel respects judicial independence.
                  </p>
                </div>
              </div>
              <div className={styles.principleRow}>
                <span className="nd-mono" style={{ color: "var(--accent-primary)", fontSize: "0.78rem" }}>IV</span>
                <div>
                  <h3 className="nd-serif" style={{ fontSize: "1.45rem", margin: "0 0 0.35rem" }}>Privacy &amp; Access Discipline</h3>
                  <p style={{ margin: 0, fontSize: "0.92rem", color: "var(--ink-secondary)" }}>
                    Enquiries, bookings, and candidate résumés are stored inside a role-gated backend database with private file isolation and full auditability.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 6. LEGAL KNOWLEDGE CENTRE */}
      <section className="nd-section">
        <div className="nd-container">
          <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "flex-end", gap: "1rem", marginBottom: "2.5rem" }}>
            <div style={{ maxWidth: "56ch" }}>
              <div className="nd-eyebrow">{dict.sections.knowledgeLabel}</div>
              <h2 className="nd-h2">{dict.sections.knowledgeTitle}</h2>
            </div>
            <Link href={localePath(locale, "/knowledge")} className="nd-link-rule">
              Visit Knowledge Centre <ArrowRight size={15} />
            </Link>
          </div>

          <div className={styles.articlesGrid}>
            {leadArticle ? (
              <Link
                href={localePath(locale, `/knowledge/${leadArticle.slug}`)}
                style={{
                  display: "flex",
                  flexDirection: "column",
                  border: "1px solid var(--rule-hairline)",
                  background: "var(--bg-elevated)",
                }}
              >
                <div style={{ aspectRatio: "16 / 9", overflow: "hidden", borderBottom: "1px solid var(--rule-hairline)" }}>
                  <img
                    src={leadArticle.coverImageUrl}
                    alt={leadArticle.title}
                    style={{ width: "100%", height: "100%", objectFit: "cover" }}
                  />
                </div>
                <div style={{ padding: "1.75rem" }}>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem", marginBottom: "0.75rem" }}>
                    <span className="nd-meta-tag">{leadArticle.category.name}</span>
                    <span className="nd-meta-tag">{leadArticle.readingMinutes} min read</span>
                    {leadArticle.needsLegalReview ? (
                      <span className="nd-meta-tag">{dict.sections.pendingReviewBadge}</span>
                    ) : null}
                  </div>
                  <h3 className="nd-serif" style={{ fontSize: "clamp(1.5rem, 2.4vw, 2rem)", margin: "0 0 0.75rem" }}>
                    {leadArticle.title}
                  </h3>
                  <p style={{ margin: "0 0 1.25rem", color: "var(--ink-secondary)", fontSize: "0.94rem" }}>
                    {leadArticle.excerpt}
                  </p>
                  <span className="nd-link-rule">
                    {dict.sections.readArticle} <ArrowRight size={14} />
                  </span>
                </div>
              </Link>
            ) : null}

            <div style={{ display: "flex", flexDirection: "column", borderTop: "1px solid var(--rule-strong)" }}>
              {secondaryArticles.map((art) => (
                <Link
                  key={art.id}
                  href={localePath(locale, `/knowledge/${art.slug}`)}
                  style={{
                    paddingBlock: "1.4rem",
                    borderBottom: "1px solid var(--rule-hairline)",
                    display: "flex",
                    flexDirection: "column",
                    gap: "0.45rem",
                  }}
                >
                  <div className="nd-mono" style={{ fontSize: "0.68rem", color: "var(--accent-brass)", textTransform: "uppercase" }}>
                    {art.category.name} · {art.readingMinutes} min read
                  </div>
                  <h3 className="nd-serif" style={{ fontSize: "1.35rem", margin: 0, lineHeight: 1.2 }}>
                    {art.title}
                  </h3>
                  <p style={{ margin: 0, fontSize: "0.86rem", color: "var(--ink-secondary)" }}>
                    {art.excerpt}
                  </p>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 7. CONSULTATION & ENQUIRY BAND */}
      <section className="nd-section-surface" style={{ borderBottom: "none" }}>
        <div className="nd-container">
          <div className={styles.consultBand}>
            <div>
              <div className="nd-eyebrow">{dict.sections.consultationLabel}</div>
              <h2 className="nd-h2" style={{ marginBottom: "1.1rem" }}>
                {dict.sections.consultationTitle}
              </h2>
              <p className="nd-lead" style={{ marginBottom: "1.8rem" }}>
                {dict.sections.consultationCopy}
              </p>
              <div style={{ display: "flex", flexWrap: "wrap", gap: "0.85rem" }}>
                <Link href={localePath(locale, "/consultations")} className="nd-btn nd-btn-primary">
                  <Calendar size={16} /> {dict.sections.scheduleOnline}
                </Link>
                <Link href={localePath(locale, "/contact")} className="nd-btn nd-btn-outline">
                  <BookOpen size={16} /> {dict.sections.contactDesk}
                </Link>
              </div>
            </div>

            <div style={{ border: "1px solid var(--rule-hairline)", background: "var(--bg-elevated)", padding: "2rem" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "0.65rem", marginBottom: "1rem" }}>
                <Scale size={18} style={{ color: "var(--accent-primary)" }} />
                <span className="nd-mono" style={{ fontSize: "0.72rem", textTransform: "uppercase", letterSpacing: "0.1em" }}>
                  Configuration Status
                </span>
              </div>
              <dl style={{ margin: 0, display: "grid", gap: "0.85rem", fontSize: "0.86rem" }}>
                <div style={{ display: "flex", justifyContent: "space-between", paddingBottom: "0.65rem", borderBottom: "1px solid var(--rule-hairline)" }}>
                  <dt style={{ color: "var(--ink-muted)" }}>Consultation Modes</dt>
                  <dd style={{ margin: 0, fontWeight: 600 }}>{settings.consultationMode}</dd>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", paddingBottom: "0.65rem", borderBottom: "1px solid var(--rule-hairline)" }}>
                  <dt style={{ color: "var(--ink-muted)" }}>Standard Slot Duration</dt>
                  <dd style={{ margin: 0, fontWeight: 600 }}>{settings.defaultSlotMinutes} minutes</dd>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", paddingBottom: "0.65rem", borderBottom: "1px solid var(--rule-hairline)" }}>
                  <dt style={{ color: "var(--ink-muted)" }}>Payment Gateway</dt>
                  <dd className="nd-mono" style={{ margin: 0, fontSize: "0.76rem" }}>{settings.paymentMode}</dd>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between" }}>
                  <dt style={{ color: "var(--ink-muted)" }}>Time Zone</dt>
                  <dd className="nd-mono" style={{ margin: 0, fontSize: "0.76rem" }}>{settings.defaultTimezone}</dd>
                </div>
              </dl>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
