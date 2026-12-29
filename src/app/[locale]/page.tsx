import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight, ArrowUpRight, BookOpen, Calendar, Scale, Search, ShieldCheck } from "lucide-react";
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

      {/* =====================================================================
          HERO 01: MODERN CHAMBERS (NEW DEFAULT)
          Clean international appellate minimalism — upright Newsreader + Inter
          ===================================================================== */}
      <section className={`nd-hero-variant nd-hero-chambers ${styles.heroSection}`}>
        <div className="nd-container">
          <div className={styles.heroGrid} style={{ minHeight: "min(560px, 72vh)" }}>
            <div className="nd-reveal">
              <div className="nd-eyebrow">{dict.hero.eyebrow}</div>
              <h1 className="nd-h1">{dict.hero.headline}</h1>
              <p className="nd-lead" style={{ marginTop: "1.25rem", marginBottom: "2rem" }}>
                {dict.hero.subheadline}
              </p>

              <div style={{ display: "flex", flexWrap: "wrap", gap: "0.75rem", alignItems: "center" }}>
                <Link href={localePath(locale, "/services")} className="nd-btn nd-btn-primary">
                  {dict.hero.primaryCta} <ArrowRight size={15} />
                </Link>
                <Link href={localePath(locale, "/consultations")} className="nd-btn nd-btn-outline">
                  {dict.hero.secondaryCta}
                </Link>
              </div>
            </div>

            <div
              style={{
                position: "relative",
                aspectRatio: "4 / 3",
                border: "1px solid var(--rule-strong)",
                borderRadius: "var(--card-radius)",
                overflow: "hidden",
                backgroundColor: "var(--bg-surface)",
              }}
            >
              <img
                src="/images/pillars-litigation-hall.jpg"
                alt="Monumental sandstone colonnade representing Nyay Dwaar legal chambers"
                style={{ width: "100%", height: "100%", objectFit: "cover", filter: "contrast(1.04) brightness(0.92)" }}
              />
              <div
                style={{
                  position: "absolute",
                  inset: "auto 0 0 0",
                  padding: "1rem 1.25rem",
                  background: "linear-gradient(to top, rgba(7,9,11,0.88), transparent)",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  gap: "1rem",
                  color: "#f2f2ef",
                  fontSize: "0.75rem",
                }}
              >
                <span style={{ fontWeight: 500, letterSpacing: "0.02em" }}>Indian Legal Practice &amp; Advisory</span>
                <span className="nd-mono" style={{ opacity: 0.78 }}>{services.length} Guides</span>
              </div>
            </div>
          </div>

          <div className="nd-chambers-stats" style={{ marginTop: "2.5rem" }}>
            <div className="nd-chambers-stat">
              <div className="nd-mono" style={{ fontSize: "clamp(1.1rem, 3vw, 1.35rem)", fontWeight: 500, color: "var(--accent-primary)" }}>{services.length}</div>
              <div style={{ fontSize: "0.8rem", color: "var(--ink-muted)", marginTop: "0.2rem" }}>Structured practice areas</div>
            </div>
            <div className="nd-chambers-stat">
              <div className="nd-mono" style={{ fontSize: "clamp(0.95rem, 2.8vw, 1.3rem)", fontWeight: 500, whiteSpace: "nowrap" }}>EN · हिं · ਪੰ</div>
              <div style={{ fontSize: "0.8rem", color: "var(--ink-muted)", marginTop: "0.2rem" }}>Multilingual architecture</div>
            </div>
            <div className="nd-chambers-stat">
              <div className="nd-mono" style={{ fontSize: "clamp(1.02rem, 2.8vw, 1.3rem)", fontWeight: 500, whiteSpace: "nowrap" }}>BNS · BNSS</div>
              <div style={{ fontSize: "0.8rem", color: "var(--ink-muted)", marginTop: "0.2rem" }}>Updated July 2024 statutes</div>
            </div>
            <div className="nd-chambers-stat">
              <div className="nd-mono" style={{ fontSize: "clamp(1.02rem, 2.8vw, 1.3rem)", fontWeight: 500, whiteSpace: "nowrap" }}>BCI R.36</div>
              <div style={{ fontSize: "0.8rem", color: "var(--ink-muted)", marginTop: "0.2rem" }}>Informational compliance</div>
            </div>
          </div>

          <div className="nd-notice" style={{ marginTop: "1.75rem", display: "flex", alignItems: "center", gap: "0.7rem", fontSize: "0.8rem" }}>
            <ShieldCheck size={16} style={{ flexShrink: 0, color: "var(--accent-brass)" }} />
            <span>{dict.sections.provisionalNotice}</span>
          </div>
        </div>
      </section>

      {/* =====================================================================
          HERO 02: CIVIC BROADSHEET (Libre Baskerville + IBM Plex Sans)
          Swiss full-width masthead headline over 3-column media/stats/action triptych
          ===================================================================== */}
      <section className="nd-hero-variant nd-hero-broadsheet" style={{ paddingBlock: "clamp(2.5rem, 5vw, 4rem)", borderBottom: "1px solid var(--rule-hairline)" }}>
        <div className="nd-container">
          <div style={{ paddingBottom: "2rem" }}>
            <div className="nd-eyebrow">{dict.hero.eyebrow}</div>
            <h1 className="nd-h1" style={{ maxWidth: "24ch" }}>{dict.hero.headline}</h1>
          </div>

          <div className="nd-triptych">
            <div style={{ aspectRatio: "16 / 10", overflow: "hidden", borderRight: "1px solid var(--rule-hairline)" }}>
              <img
                src="/images/about-library-atrium.jpg"
                alt="Architectural law library atrium"
                style={{ width: "100%", height: "100%", objectFit: "cover" }}
              />
            </div>

            <div style={{ padding: "1.75rem 1.5rem", borderRight: "1px solid var(--rule-hairline)", display: "flex", flexDirection: "column", justifyContent: "space-between", gap: "1.25rem", background: "var(--bg-surface)" }}>
              <div className="nd-mono" style={{ fontSize: "0.7rem", letterSpacing: "0.1em", textTransform: "uppercase", color: "var(--accent-primary)" }}>
                Practice Groups
              </div>
              <ul style={{ listStyle: "none", padding: 0, margin: 0, display: "grid", gap: "0.6rem" }}>
                {categories.map((cat) => (
                  <li key={cat.id}>
                    <Link
                      href={`${localePath(locale, "/services")}?category=${cat.slug}`}
                      style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: "0.86rem", paddingBottom: "0.45rem", borderBottom: "1px solid var(--rule-hairline)" }}
                    >
                      <span>{cat.name.split("&")[0].trim()}</span>
                      <span className="nd-mono" style={{ fontSize: "0.72rem", color: "var(--ink-muted)" }}>{cat._count.services}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div style={{ padding: "1.75rem 1.5rem", display: "flex", flexDirection: "column", justifyContent: "space-between", gap: "1.25rem", background: "var(--bg-elevated)" }}>
              <p style={{ margin: 0, fontSize: "0.9rem", color: "var(--ink-secondary)", lineHeight: 1.6 }}>
                {dict.hero.subheadline}
              </p>
              <div style={{ display: "flex", flexDirection: "column", gap: "0.6rem" }}>
                <Link href={localePath(locale, "/consultations")} className="nd-btn nd-btn-primary" style={{ width: "100%" }}>
                  {dict.hero.secondaryCta}
                </Link>
                <Link href={localePath(locale, "/search")} className="nd-btn nd-btn-outline" style={{ width: "100%" }}>
                  <Search size={14} /> Search Statutes &amp; Guides
                </Link>
              </div>
            </div>
          </div>

          <div className="nd-notice" style={{ marginTop: "1.5rem", display: "flex", alignItems: "center", gap: "0.7rem", fontSize: "0.8rem" }}>
            <ShieldCheck size={16} style={{ flexShrink: 0, color: "var(--accent-brass)" }} />
            <span>{dict.sections.provisionalNotice}</span>
          </div>
        </div>
      </section>

      {/* =====================================================================
          HERO 03: ARCHITECTURAL MINIMAL (Lora + Manrope)
          Centered calm statement above panoramic courtyard frame & 3 pillar cards
          ===================================================================== */}
      <section className="nd-hero-variant nd-hero-sandstone" style={{ paddingBlock: "clamp(2.75rem, 5.5vw, 4.5rem)", borderBottom: "1px solid var(--rule-hairline)" }}>
        <div className="nd-container">
          <div style={{ textAlign: "center", maxWidth: "740px", margin: "0 auto 2.5rem" }}>
            <div className="nd-eyebrow" style={{ justifyContent: "center" }}>{dict.hero.eyebrow}</div>
            <h1 className="nd-h1">{dict.hero.headline}</h1>
            <p className="nd-lead" style={{ margin: "1.15rem auto 1.8rem" }}>
              {dict.hero.subheadline}
            </p>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "0.75rem", justifyContent: "center" }}>
              <Link href={localePath(locale, "/services")} className="nd-btn nd-btn-primary">
                {dict.hero.primaryCta} <ArrowRight size={15} />
              </Link>
              <Link href={localePath(locale, "/consultations")} className="nd-btn nd-btn-outline">
                {dict.hero.secondaryCta}
              </Link>
            </div>
          </div>

          <div style={{ aspectRatio: "21 / 9", borderRadius: "var(--card-radius)", overflow: "hidden", border: "1px solid var(--rule-hairline)" }}>
            <img
              src="/images/pillars-mediation-pavilion.jpg"
              alt="Serene minimalist travertine pavilion with quiet reflecting pool"
              style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "center 52%" }}
            />
          </div>

          <div className="nd-sandstone-cards">
            {categories.slice(0, 3).map((cat) => (
              <Link
                key={cat.id}
                href={`${localePath(locale, "/services")}?category=${cat.slug}`}
                style={{
                  padding: "1.35rem 1.4rem",
                  borderRadius: "var(--card-radius)",
                  border: "1px solid var(--rule-hairline)",
                  background: "var(--bg-surface)",
                  display: "flex",
                  flexDirection: "column",
                  gap: "0.45rem",
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <span className="nd-mono" style={{ fontSize: "0.7rem", color: "var(--accent-primary)" }}>{cat._count.services} Guides</span>
                  <ArrowUpRight size={15} style={{ color: "var(--ink-muted)" }} />
                </div>
                <h2 className="nd-serif" style={{ fontSize: "1.25rem", margin: 0 }}>{cat.name}</h2>
                <p style={{ margin: 0, fontSize: "0.84rem", color: "var(--ink-secondary)" }}>{cat.description}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* =====================================================================
          HERO 04: SOVEREIGN FOLIO (v1 PRESERVED — Cormorant + Jakarta + 3D Portal)
          ===================================================================== */}
      <section className={`nd-hero-variant nd-hero-folio ${styles.heroSection}`}>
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
                fontSize: "clamp(1.35rem, 2.5vw, 2.15rem)",
                margin: 0,
                maxWidth: "36ch",
                lineHeight: 1.24,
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
          <div style={{ maxWidth: "60ch", marginBottom: "clamp(2rem, 3.8vw, 3.25rem)" }}>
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
          <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "flex-end", gap: "1.5rem", marginBottom: "2.25rem" }}>
            <div style={{ maxWidth: "56ch" }}>
              <div className="nd-eyebrow">{dict.sections.practiceIndexLabel}</div>
              <h2 className="nd-h2">{dict.sections.practiceIndexTitle}</h2>
            </div>
            <p style={{ margin: 0, maxWidth: "40ch", fontSize: "0.88rem", color: "var(--ink-secondary)" }}>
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
              <div style={{ border: "1px solid var(--rule-hairline)", borderRadius: "var(--card-radius)", overflow: "hidden", marginBottom: "1.5rem" }}>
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
                <span className="nd-mono" style={{ color: "var(--accent-primary)", fontSize: "0.78rem" }}>01</span>
                <div>
                  <h3 className="nd-serif" style={{ fontSize: "1.32rem", margin: "0 0 0.35rem" }}>Primary Records First</h3>
                  <p style={{ margin: 0, fontSize: "0.9rem", color: "var(--ink-secondary)" }}>
                    Sound opinions depend on executed deeds, certified court records, statutory notices, and authenticated electronic evidence—not assumptions.
                  </p>
                </div>
              </div>
              <div className={styles.principleRow}>
                <span className="nd-mono" style={{ color: "var(--accent-primary)", fontSize: "0.78rem" }}>02</span>
                <div>
                  <h3 className="nd-serif" style={{ fontSize: "1.32rem", margin: "0 0 0.35rem" }}>Updated Statutory Awareness</h3>
                  <p style={{ margin: 0, fontSize: "0.9rem", color: "var(--ink-secondary)" }}>
                    Criminal, evidence, privacy, and mediation guides account for BNS/BNSS/BSA (effective 1 July 2024), DPDP Rules 2025, and the Mediation Act 2023—flagged for counsel review.
                  </p>
                </div>
              </div>
              <div className={styles.principleRow}>
                <span className="nd-mono" style={{ color: "var(--accent-primary)", fontSize: "0.78rem" }}>03</span>
                <div>
                  <h3 className="nd-serif" style={{ fontSize: "1.32rem", margin: "0 0 0.35rem" }}>No Unverified Claims or Guarantees</h3>
                  <p style={{ margin: 0, fontSize: "0.9rem", color: "var(--ink-secondary)" }}>
                    No invented success rates, fabricated reviews, or promises of guaranteed court outcomes or fund recovery. Honest legal counsel respects judicial independence.
                  </p>
                </div>
              </div>
              <div className={styles.principleRow}>
                <span className="nd-mono" style={{ color: "var(--accent-primary)", fontSize: "0.78rem" }}>04</span>
                <div>
                  <h3 className="nd-serif" style={{ fontSize: "1.32rem", margin: "0 0 0.35rem" }}>Privacy &amp; Access Discipline</h3>
                  <p style={{ margin: 0, fontSize: "0.9rem", color: "var(--ink-secondary)" }}>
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
          <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "flex-end", gap: "1rem", marginBottom: "2.25rem" }}>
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
                  borderRadius: "var(--card-radius)",
                  overflow: "hidden",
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
                <div style={{ padding: "1.6rem" }}>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem", marginBottom: "0.75rem" }}>
                    <span className="nd-meta-tag">{leadArticle.category.name}</span>
                    <span className="nd-meta-tag">{leadArticle.readingMinutes} min read</span>
                    {leadArticle.needsLegalReview ? (
                      <span className="nd-meta-tag">{dict.sections.pendingReviewBadge}</span>
                    ) : null}
                  </div>
                  <h3 className="nd-serif" style={{ fontSize: "clamp(1.38rem, 2.2vw, 1.82rem)", margin: "0 0 0.7rem" }}>
                    {leadArticle.title}
                  </h3>
                  <p style={{ margin: "0 0 1.2rem", color: "var(--ink-secondary)", fontSize: "0.91rem" }}>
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
                    paddingBlock: "1.35rem",
                    borderBottom: "1px solid var(--rule-hairline)",
                    display: "flex",
                    flexDirection: "column",
                    gap: "0.4rem",
                  }}
                >
                  <div className="nd-mono" style={{ fontSize: "0.68rem", color: "var(--accent-brass)", textTransform: "uppercase" }}>
                    {art.category.name} · {art.readingMinutes} min read
                  </div>
                  <h3 className="nd-serif" style={{ fontSize: "1.24rem", margin: 0, lineHeight: 1.24 }}>
                    {art.title}
                  </h3>
                  <p style={{ margin: 0, fontSize: "0.85rem", color: "var(--ink-secondary)" }}>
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
              <h2 className="nd-h2" style={{ marginBottom: "1.05rem" }}>
                {dict.sections.consultationTitle}
              </h2>
              <p className="nd-lead" style={{ marginBottom: "1.75rem" }}>
                {dict.sections.consultationCopy}
              </p>
              <div style={{ display: "flex", flexWrap: "wrap", gap: "0.8rem" }}>
                <Link href={localePath(locale, "/consultations")} className="nd-btn nd-btn-primary">
                  <Calendar size={16} /> {dict.sections.scheduleOnline}
                </Link>
                <Link href={localePath(locale, "/contact")} className="nd-btn nd-btn-outline">
                  <BookOpen size={16} /> {dict.sections.contactDesk}
                </Link>
              </div>
            </div>

            <div style={{ border: "1px solid var(--rule-hairline)", borderRadius: "var(--card-radius)", background: "var(--bg-elevated)", padding: "1.85rem" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "0.65rem", marginBottom: "1rem" }}>
                <Scale size={17} style={{ color: "var(--accent-primary)" }} />
                <span style={{ fontSize: "0.74rem", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.1em" }}>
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
