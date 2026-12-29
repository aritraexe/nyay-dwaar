import Link from "next/link";
import { notFound, permanentRedirect, redirect } from "next/navigation";
import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { isLocale, localePath } from "@/lib/i18n";
import { SafeMarkdown } from "@/components/SafeMarkdown";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const page = await prisma.page.findFirst({ where: { slug, status: "PUBLISHED" } });
  if (!page) return { title: "Not Found | Nyay Dwaar" };
  return {
    title: page.seoTitle || `${page.title} | Nyay Dwaar`,
    description: page.seoDescription || page.subtitle,
    robots: page.noIndex ? { index: false, follow: false } : undefined,
  };
}

export default async function CmsCorePage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale: raw, slug } = await params;
  const locale = isLocale(raw) ? raw : "en";

  // Check active redirect rules from Admin SEO manager first
  const redir = await prisma.redirectRule.findFirst({ where: { sourcePath: `/${slug}`, isActive: true } });
  if (redir) {
    if (redir.statusCode === 301) permanentRedirect(redir.targetPath);
    redirect(redir.targetPath);
  }

  const page = await prisma.page.findFirst({ where: { slug, status: "PUBLISHED" } });
  if (!page) notFound();

  const heroImage =
    slug === "about"
      ? "/images/about-library-atrium.jpg"
      : slug === "philosophy"
      ? "/images/pillars-mediation-pavilion.jpg"
      : slug === "why-choose-us"
      ? "/images/corporate-travertine-stair.jpg"
      : null;

  return (
    <article className="nd-section" style={{ borderBottom: "none" }}>
      <div className="nd-container-narrow">
        <nav className="nd-breadcrumbs" aria-label="Breadcrumb">
          <Link href={localePath(locale, "/")}>Home</Link>
          <span>/</span>
          <span>{page.title}</span>
        </nav>

        <div style={{ display: "flex", gap: "0.5rem", marginBottom: "0.9rem" }}>
          <span className="nd-meta-tag">Institutional Record</span>
          {page.needsLegalReview ? <span className="nd-meta-tag">Pending Legal Review</span> : null}
        </div>

        <h1 className="nd-h1" style={{ fontSize: "clamp(2.2rem, 4.3vw, 3.6rem)" }}>{page.title}</h1>
        {page.subtitle ? <p className="nd-lead" style={{ marginTop: "1.1rem", marginBottom: "2rem" }}>{page.subtitle}</p> : null}

        {heroImage ? (
          <div style={{ marginBlock: "2rem", border: "1px solid var(--rule-hairline)", overflow: "hidden" }}>
            <img src={heroImage} alt={page.title} style={{ width: "100%", maxHeight: "380px", objectFit: "cover" }} />
          </div>
        ) : null}

        <SafeMarkdown content={page.bodyMarkdown} />

        <div style={{ marginTop: "3.25rem", paddingTop: "1.75rem", borderTop: "1px solid var(--rule-hairline)", display: "flex", flexWrap: "wrap", gap: "0.85rem" }}>
          <Link href={localePath(locale, "/services")} className="nd-btn nd-btn-primary">Explore 35 Services</Link>
          <Link href={localePath(locale, "/consultations")} className="nd-btn nd-btn-outline">Book Consultation</Link>
        </div>
      </div>
    </article>
  );
}
