import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isLocale, localePath } from "@/lib/i18n";
import { trackAnalyticsEvent } from "@/lib/queries";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const q = (searchParams.get("q") ?? "").trim().slice(0, 120);
  const rawLocale = searchParams.get("locale") ?? "en";
  const locale = isLocale(rawLocale) ? rawLocale : "en";

  if (q.length < 2) {
    return NextResponse.json({ query: q, results: { services: [], articles: [], advocates: [], pages: [] } });
  }

  const term = q.toLowerCase();

  // Strictly query ONLY public published records — never enquiries, applications, drafts, users, or private docs.
  const [services, articles, advocates, pages, translations] = await Promise.all([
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
      take: 20,
      orderBy: { sortOrder: "asc" },
    }),
    prisma.article.findMany({
      where: {
        status: "PUBLISHED",
        OR: [
          { title: { contains: q } },
          { excerpt: { contains: q } },
          { tagsJson: { contains: q } },
        ],
      },
      include: { category: true },
      take: 10,
      orderBy: { publishedAt: "desc" },
    }),
    prisma.advocate.findMany({
      where: {
        OR: [{ isPublished: true }, { showAsSlotOnSite: true }],
        AND: {
          OR: [
            { fullName: { contains: q } },
            { designation: { contains: q } },
            { biography: { contains: q } },
          ],
        },
      },
      take: 8,
    }),
    prisma.page.findMany({
      where: {
        status: "PUBLISHED",
        noIndex: false,
        OR: [{ title: { contains: q } }, { subtitle: { contains: q } }, { bodyMarkdown: { contains: q } }],
      },
      take: 6,
    }),
    locale !== "en"
      ? prisma.translation.findMany({
          where: { locale, entityType: "SERVICE", value: { contains: q } },
          take: 10,
        })
      : Promise.resolve([]),
  ]);

  // Also include translated service hits for hi/pa
  const extraIds = translations.map((t) => t.entityId).filter((id) => !services.some((s) => s.id === id));
  const extraServices = extraIds.length
    ? await prisma.legalService.findMany({
        where: { id: { in: extraIds }, status: "PUBLISHED" },
        include: { category: true },
      })
    : [];

  await trackAnalyticsEvent({
    eventName: "SEARCH_QUERY",
    path: "/search",
    locale,
    meta: { queryLength: term.length, hitCount: services.length + extraServices.length + articles.length },
  });

  return NextResponse.json({
    query: q,
    results: {
      services: [...services, ...extraServices].map((s) => ({
        slug: s.slug,
        title: s.title,
        summary: s.shortSummary,
        category: s.category.name,
        href: localePath(locale, `/services/${s.slug}`),
      })),
      articles: articles.map((a) => ({
        slug: a.slug,
        title: a.title,
        summary: a.excerpt,
        category: a.category.name,
        href: localePath(locale, `/knowledge/${a.slug}`),
      })),
      advocates: advocates.map((adv) => ({
        slug: adv.slug,
        title: adv.fullName,
        summary: adv.designation,
        isProvisional: adv.isProvisional,
        href: localePath(locale, `/team/${adv.slug}`),
      })),
      pages: pages
        .filter((p) => p.slug !== "home")
        .map((p) => ({
          slug: p.slug,
          title: p.title,
          summary: p.subtitle,
          href: localePath(locale, `/${p.slug}`),
        })),
    },
  });
}
