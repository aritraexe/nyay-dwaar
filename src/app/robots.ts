import type { MetadataRoute } from "next";
import { getPublicSiteSettings } from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function robots(): Promise<MetadataRoute.Robots> {
  const settings = await getPublicSiteSettings();
  const baseUrl = settings.domainUrl.replace(/\/$/, "");
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/admin", "/admin/", "/api/", "/hi/search", "/pa/search", "/search"],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
