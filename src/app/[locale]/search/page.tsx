import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight, Search } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { isLocale, localePath } from "@/lib/i18n";

export const metadata: Metadata = {
  title: "Search | Nyay Dwaar",
  robots: { index: false, follow: true },
};

export default async function SearchPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ q?: string }>;
}) {
  const { locale: raw } = await params;
  const { q: rawQ } = await searchParams;
  const locale = isLocale(raw) ? raw : "en";
  const q = (rawQ ?? "").trim().slice(0, 120);

  const [services, articles, advocates] =
    q.length >= 2
      ? await Promise.all([
          prisma.legalService.findMany({
            where: {
              status: "PUBLISHED",
              OR: [
                { title: { contains: q } },
                { shortSummary: { contains: q } },
                { overview: { contains: q } },
                { statutesJson: { contains: q } },
              ],
            },
            include: { category: true },
            orderBy: { sortOrder: "asc" },
          }),
          prisma.article.findMany({
            where: {
              status: "PUBLISHED",
              OR: [{ title: { contains: q } }, { excerpt: { contains: q } }, { tagsJson: { contains: q } }],
            },
            include: { category: true },
          }),
          prisma.advocate.findMany({
            where: {
              OR: [{ isPublished: true }, { showAsSlotOnSite: true }],
              AND: { OR: [{ fullName: { contains: q } }, { designation: { contains: q } }] },
            },
          }),
        ])
      : [[], [], []];

  const total = services.length + articles.length + advocates.length;

  return (
    <div className="nd-section" style={{ borderBottom: "none" }}>
      <div className="nd-container-narrow">
        <div className="nd-eyebrow">Unified Public Index</div>
        <h1 className="nd-h1" style={{ fontSize: "clamp(2.2rem, 4vw, 3.4rem)", marginBottom: "1.5rem" }}>
          Search Nyay Dwaar
        </h1>

        <form method="GET" action={localePath(locale, "/search")} style={{ display: "flex", gap: "0.75rem", marginBottom: "2.5rem" }}>
          <input
            type="search"
            name="q"
            defaultValue={q}
            placeholder="Search legal services, statutes (BNS, RERA, GST), articles..."
            className="nd-input"
            aria-label="Search query"
          />
          <button type="submit" className="nd-btn nd-btn-primary">
            <Search size={16} /> Search
          </button>
        </form>

        {q.length >= 2 ? (
          <>
            <p className="nd-mono" style={{ fontSize: "0.78rem", color: "var(--ink-muted)", marginBottom: "2rem" }}>
              {total} published result{total === 1 ? "" : "s"} for &ldquo;{q}&rdquo;
            </p>

            {services.length > 0 ? (
              <section style={{ marginBottom: "2.5rem" }}>
                <h2 className="nd-serif" style={{ fontSize: "1.5rem", borderBottom: "1px solid var(--rule-strong)", paddingBottom: "0.5rem" }}>Legal Services ({services.length})</h2>
                {services.map((s) => (
                  <Link key={s.id} href={localePath(locale, `/services/${s.slug}`)} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "1rem 0", borderBottom: "1px solid var(--rule-hairline)" }}>
                    <div>
                      <div className="nd-mono" style={{ fontSize: "0.68rem", color: "var(--accent-brass)" }}>{s.code} · {s.category.name}</div>
                      <div style={{ fontWeight: 600 }}>{s.title}</div>
                      <div style={{ fontSize: "0.86rem", color: "var(--ink-secondary)" }}>{s.shortSummary}</div>
                    </div>
                    <ArrowRight size={15} />
                  </Link>
                ))}
              </section>
            ) : null}

            {articles.length > 0 ? (
              <section style={{ marginBottom: "2.5rem" }}>
                <h2 className="nd-serif" style={{ fontSize: "1.5rem", borderBottom: "1px solid var(--rule-strong)", paddingBottom: "0.5rem" }}>Knowledge Centre ({articles.length})</h2>
                {articles.map((a) => (
                  <Link key={a.id} href={localePath(locale, `/knowledge/${a.slug}`)} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "1rem 0", borderBottom: "1px solid var(--rule-hairline)" }}>
                    <div>
                      <div className="nd-mono" style={{ fontSize: "0.68rem", color: "var(--accent-brass)" }}>{a.category.name}</div>
                      <div style={{ fontWeight: 600 }}>{a.title}</div>
                    </div>
                    <ArrowRight size={15} />
                  </Link>
                ))}
              </section>
            ) : null}

            {advocates.length > 0 ? (
              <section>
                <h2 className="nd-serif" style={{ fontSize: "1.5rem", borderBottom: "1px solid var(--rule-strong)", paddingBottom: "0.5rem" }}>Advocates &amp; Team ({advocates.length})</h2>
                {advocates.map((adv) => (
                  <Link key={adv.id} href={localePath(locale, `/team/${adv.slug}`)} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "1rem 0", borderBottom: "1px solid var(--rule-hairline)" }}>
                    <div>
                      <div style={{ fontWeight: 600 }}>{adv.fullName}</div>
                      <div style={{ fontSize: "0.86rem", color: "var(--ink-secondary)" }}>{adv.designation}</div>
                    </div>
                    <ArrowRight size={15} />
                  </Link>
                ))}
              </section>
            ) : null}
          </>
        ) : (
          <p style={{ color: "var(--ink-muted)" }}>Enter at least two characters to search across published services, statutory guides, articles, and counsel directory entries.</p>
        )}
      </div>
    </div>
  );
}
