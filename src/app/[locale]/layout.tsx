import { notFound } from "next/navigation";
import { getDictionary, isLocale, LOCALE_LABELS, SUPPORTED_LOCALES } from "@/lib/i18n";
import { getPublicSiteSettings, getPublishedNav } from "@/lib/queries";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { BciGateModal } from "@/components/BciGateModal";
import { ScrollProgressHairline } from "@/components/HomeInteractive";

export const dynamic = "force-dynamic";

export function generateStaticParams() {
  return SUPPORTED_LOCALES.map((locale) => ({ locale }));
}

export default async function PublicLocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale: rawLocale } = await params;
  if (!isLocale(rawLocale)) notFound();

  const [settings, headerNav, footerPractice, footerChambers, footerLegal] = await Promise.all([
    getPublicSiteSettings(),
    getPublishedNav("HEADER"),
    getPublishedNav("FOOTER_PRACTICE"),
    getPublishedNav("FOOTER_CHAMBERS"),
    getPublishedNav("FOOTER_LEGAL"),
  ]);

  const dict = getDictionary(rawLocale);
  const langAttr = LOCALE_LABELS[rawLocale].htmlLang;

  return (
    <div lang={langAttr} data-locale={rawLocale} style={{ minHeight: "100vh", display: "flex", flexDirection: "column" }}>
      <script dangerouslySetInnerHTML={{ __html: `document.documentElement.lang=${JSON.stringify(langAttr)};` }} />
      <ScrollProgressHairline />
      <SiteHeader
        locale={rawLocale}
        dict={dict}
        brandName={settings.brandName}
        logoUrl={settings.logoLightUrl}
        navItems={headerNav}
        allowThemeToggle={settings.allowThemeToggle}
        announcementEnabled={settings.announcementEnabled}
        announcementText={settings.announcementText}
      />
      <main id="main-content" style={{ flex: 1 }}>
        {children}
      </main>
      <SiteFooter
        locale={rawLocale}
        dict={dict}
        logoUrl={settings.logoDarkUrl}
        primaryEmail={settings.primaryEmail}
        primaryPhone={settings.primaryPhone}
        businessHours={settings.businessHours}
        whatsappEnabled={settings.whatsappEnabled}
        whatsappNumber={settings.whatsappNumber}
        whatsappDefaultMsg={settings.whatsappDefaultMsg}
        practiceLinks={footerPractice}
        chambersLinks={footerChambers}
        legalLinks={footerLegal}
      />
      <BciGateModal enabled={settings.bciGateEnabled} locale={rawLocale} />
    </div>
  );
}
