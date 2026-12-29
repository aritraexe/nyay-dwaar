import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { isLocale, localePath } from "@/lib/i18n";

export const metadata: Metadata = {
  title: "Legal Knowledge Centre | Nyay Dwaar",
  description:
    "Educational notes, statutory updates (BNS/BNSS/BSA, DPDP Rules 2025, Mediation Act 2023), and plain-language procedural guides.",
};

export default async function KnowledgeCentrePage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ category?: string; q?: string }>;
}) {
  const { locale: raw } = await params;
  const { category, q } = await searchParams;
  const locale = isLocale(raw) ? raw : "en";

  const [categories, articles] = await Promise.all([
    prisma.articleCategory.findMany(),
    prisma.article.findMany({
      where: {
        status: "PUBLISHED",
        ...(category ? { category: { slug: category } } : {}),
        ...(q
          ? {
              OR: [{ title: { contains: q } }, { excerpt: { contains: q } }, { tagsJson: { contains: q } }],
            }
          : {}),
      },
      include: { category: true },
      orderBy: [{ isFeatured: "desc" }, { publishedAt: "desc" }],
    }),
  ]);

  return (
    <div className="nd-section" style={{ borderBottom: "none" }}>
      <div className="nd-container">
        <nav className="nd-breadcrumbs" aria-label="Breadcrumb">
          <Link href={localePath(locale, "/")}>Home</Link>
          <span>/</span>
          <span>Knowledge Centre</span>
        </nav>

        <div style={{ maxWidth: "62ch", marginBottom: "2.25rem" }}>
          <div className="nd-eyebrow">Publications &amp; Statutory Notes</div>
          <h1 className="nd-h1" style={{ fontSize: "clamp(2.3rem, 4.4vw, 3.8rem)" }}>
            Legal Knowledge Centre
          </h1>
          <p className="nd-lead" style={{ marginTop: "1rem" }}>
            General educational articles and transitional law summaries intended for awareness.
            Notes carry review flags until signed off by an enrolled advocate.
          </p>
        </div>

        <div style={{ display: "flex", flexWrap: "wrap", gap: "0.55rem", marginBottom: "2.5rem", paddingBottom: "1.25rem", borderBottom: "1px solid var(--rule-strong)" }}>
          <Link
            href={localePath(locale, "/knowledge")}
            className={`nd-btn ${!category ? "nd-btn-ink" : "nd-btn-outline"}`}
            style={{ minHeight: "36px", padding: "0.45rem 0.9rem", fontSize: "0.78rem" }}
          >
            All Notes
          </Link>
          {categories.map((cat) => (
            <Link
              key={cat.id}
              href={`${localePath(locale, "/knowledge")}?category=${cat.slug}`}
              className={`nd-btn ${category === cat.slug ? "nd-btn-ink" : "nd-btn-outline"}`}
              style={{ minHeight: "36px", padding: "0.45rem 0.9rem", fontSize: "0.78rem" }}
            >
              {cat.name}
            </Link>
          ))}
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(min(100%, 360px), 1fr))", gap: "2rem" }}>
          {articles.map((art) => (
            <Link
              key={art.id}
              href={localePath(locale, `/knowledge/${art.slug}`)}
              style={{ border: "1px solid var(--rule-hairline)", background: "var(--bg-elevated)", display: "flex", flexDirection: "column" }}
            >
              <div style={{ aspectRatio: "16 / 10", overflow: "hidden", borderBottom: "1px solid var(--rule-hairline)" }}>
                <img src={art.coverImageUrl} alt={art.title} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
              </div>
              <div style={{ padding: "1.5rem", display: "flex", flexDirection: "column", flex: 1 }}>
                <div style={{ display: "flex", gap: "0.45rem", flexWrap: "wrap", marginBottom: "0.75rem" }}>
                  <span className="nd-meta-tag">{art.category.name}</span>
                  <span className="nd-meta-tag">{art.readingMinutes} min read</span>
                </div>
                <h2 className="nd-serif" style={{ fontSize: "1.45rem", margin: "0 0 0.55rem", lineHeight: 1.2 }}>
                  {art.title}
                </h2>
                <p style={{ margin: "0 0 1.2rem", fontSize: "0.88rem", color: "var(--ink-secondary)", lineHeight: 1.55 }}>
                  {art.excerpt}
                </p>
                <span className="nd-link-rule" style={{ marginTop: "auto", alignSelf: "flex-start", fontSize: "0.8rem" }}>
                  Read Note <ArrowRight size={13} />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
