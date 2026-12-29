import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { isLocale, localePath } from "@/lib/i18n";
import { safeJsonParse } from "@/lib/validation";
import { SafeMarkdown } from "@/components/SafeMarkdown";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const article = await prisma.article.findFirst({ where: { slug, status: "PUBLISHED" } });
  if (!article) return { title: "Article Not Found | Nyay Dwaar" };
  return {
    title: article.seoTitle || `${article.title} | Nyay Dwaar`,
    description: article.seoDescription || article.excerpt,
  };
}

export default async function ArticleDetailPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale: raw, slug } = await params;
  const locale = isLocale(raw) ? raw : "en";

  const article = await prisma.article.findFirst({
    where: { slug, status: "PUBLISHED" },
    include: { category: true },
  });
  if (!article) notFound();

  const tags = safeJsonParse<string[]>(article.tagsJson, []);
  const relatedSlugs = safeJsonParse<string[]>(article.relatedServiceSlugsJson, []);
  const relatedServices = relatedSlugs.length
    ? await prisma.legalService.findMany({ where: { slug: { in: relatedSlugs }, status: "PUBLISHED" }, select: { slug: true, title: true, code: true } })
    : [];

  return (
    <article className="nd-section" style={{ borderBottom: "none" }}>
      <div className="nd-container-narrow">
        <nav className="nd-breadcrumbs" aria-label="Breadcrumb">
          <Link href={localePath(locale, "/")}>Home</Link>
          <span>/</span>
          <Link href={localePath(locale, "/knowledge")}>Knowledge</Link>
          <span>/</span>
          <span>{article.category.name}</span>
        </nav>

        <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap", marginBottom: "1rem" }}>
          <span className="nd-meta-tag">{article.kind.replace("_", " ")}</span>
          <span className="nd-meta-tag">{article.readingMinutes} min read</span>
          {article.needsLegalReview ? <span className="nd-meta-tag">Pending Legal Review</span> : null}
        </div>

        <h1 className="nd-h1" style={{ fontSize: "clamp(2rem, 4vw, 3.2rem)", lineHeight: 1.1 }}>
          {article.title}
        </h1>
        <p className="nd-lead" style={{ marginTop: "1.1rem" }}>{article.excerpt}</p>

        <div className="nd-mono" style={{ fontSize: "0.74rem", color: "var(--ink-muted)", marginTop: "1.25rem", paddingBlock: "0.85rem", borderTop: "1px solid var(--rule-hairline)", borderBottom: "1px solid var(--rule-hairline)", display: "flex", flexWrap: "wrap", gap: "1.25rem" }}>
          <span>Authorship: {article.authorDisplay}</span>
          {article.publishedAt ? <span>Published: {article.publishedAt.toISOString().slice(0, 10)}</span> : null}
        </div>

        <div style={{ marginBlock: "2rem", border: "1px solid var(--rule-hairline)", overflow: "hidden" }}>
          <img src={article.coverImageUrl} alt={article.title} style={{ width: "100%", maxHeight: "420px", objectFit: "cover" }} />
        </div>

        <SafeMarkdown content={article.contentMarkdown} />

        {tags.length > 0 ? (
          <div style={{ marginTop: "2.5rem", display: "flex", flexWrap: "wrap", gap: "0.45rem" }}>
            {tags.map((t) => <span key={t} className="nd-meta-tag">#{t}</span>)}
          </div>
        ) : null}

        {relatedServices.length > 0 ? (
          <div style={{ marginTop: "3rem", borderTop: "1px solid var(--rule-strong)", paddingTop: "2rem" }}>
            <div className="nd-eyebrow">Related Legal Services</div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "1rem" }}>
              {relatedServices.map((s) => (
                <Link
                  key={s.slug}
                  href={localePath(locale, `/services/${s.slug}`)}
                  style={{ padding: "1rem 1.15rem", border: "1px solid var(--rule-hairline)", background: "var(--bg-surface)", display: "flex", justifyContent: "space-between", alignItems: "center" }}
                >
                  <div>
                    <div className="nd-mono" style={{ fontSize: "0.66rem", color: "var(--accent-brass)" }}>{s.code}</div>
                    <div style={{ fontWeight: 600, fontSize: "0.9rem" }}>{s.title}</div>
                  </div>
                  <ArrowRight size={14} />
                </Link>
              ))}
            </div>
          </div>
        ) : null}

        <div style={{ marginTop: "2.5rem" }}>
          <Link href={localePath(locale, "/knowledge")} className="nd-link-rule">
            <ArrowLeft size={14} /> Back to Knowledge Centre
          </Link>
        </div>
      </div>
    </article>
  );
}
