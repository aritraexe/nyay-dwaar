import type { MetadataRoute } from "next";
import { prisma } from "@/lib/prisma";
import { getPublicSiteSettings } from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const settings = await getPublicSiteSettings();
  const baseUrl = settings.domainUrl.replace(/\/$/, "");
  const [services, articles, pages] = await Promise.all([
    prisma.legalService.findMany({ where: { status: "PUBLISHED" }, select: { slug: true, updatedAt: true } }),
    prisma.article.findMany({ where: { status: "PUBLISHED" }, select: { slug: true, updatedAt: true } }),
    prisma.page.findMany({ where: { status: "PUBLISHED", noIndex: false }, select: { slug: true, updatedAt: true } }),
  ]);

  const staticPaths = [
    "",
    "/services",
    "/team",
    "/careers",
    "/consultations",
    "/online-consultation",
    "/knowledge",
    "/contact",
    "/faq",
  ];

  const entries: MetadataRoute.Sitemap = [];
  for (const p of staticPaths) {
    entries.push({
      url: `${baseUrl}${p || "/"}`,
      lastModified: new Date(),
      alternates: {
        languages: {
          "en-IN": `${baseUrl}${p || "/"}`,
          "hi-IN": `${baseUrl}/hi${p}`,
          "pa-IN": `${baseUrl}/pa${p}`,
        },
      },
    });
  }

  for (const pg of pages) {
    if (["home", "contact", "faq"].includes(pg.slug)) continue;
    entries.push({
      url: `${baseUrl}/${pg.slug}`,
      lastModified: pg.updatedAt,
      alternates: {
        languages: {
          "en-IN": `${baseUrl}/${pg.slug}`,
          "hi-IN": `${baseUrl}/hi/${pg.slug}`,
          "pa-IN": `${baseUrl}/pa/${pg.slug}`,
        },
      },
    });
  }

  for (const s of services) {
    entries.push({
      url: `${baseUrl}/services/${s.slug}`,
      lastModified: s.updatedAt,
      alternates: {
        languages: {
          "en-IN": `${baseUrl}/services/${s.slug}`,
          "hi-IN": `${baseUrl}/hi/services/${s.slug}`,
          "pa-IN": `${baseUrl}/pa/services/${s.slug}`,
        },
      },
    });
  }

  for (const a of articles) {
    entries.push({
      url: `${baseUrl}/knowledge/${a.slug}`,
      lastModified: a.updatedAt,
    });
  }

  return entries;
}
