import Link from "next/link";
import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { isLocale, localePath } from "@/lib/i18n";
import { getPublicSiteSettings } from "@/lib/queries";
import { AppointmentBooking } from "@/components/AppointmentBooking";

export const metadata: Metadata = {
  title: "Online Legal Consultation | Nyay Dwaar",
  description: "Schedule a remote video or telephone legal consultation across Indian jurisdictions and overseas time zones.",
};

export default async function OnlineConsultationPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params;
  const locale = isLocale(raw) ? raw : "en";

  const [services, advocates, settings] = await Promise.all([
    prisma.legalService.findMany({ where: { status: "PUBLISHED" }, select: { id: true, title: true }, orderBy: { sortOrder: "asc" } }),
    prisma.advocate.findMany({
      where: { consultationActive: true, OR: [{ isPublished: true }, { showAsSlotOnSite: true }] },
      select: { id: true, fullName: true, isProvisional: true },
      orderBy: { sortOrder: "asc" },
    }),
    getPublicSiteSettings(),
  ]);

  return (
    <div className="nd-section" style={{ borderBottom: "none" }}>
      <div className="nd-container">
        <nav className="nd-breadcrumbs" aria-label="Breadcrumb">
          <Link href={localePath(locale, "/")}>Home</Link>
          <span>/</span>
          <span>Online Consultation</span>
        </nav>

        <div style={{ maxWidth: "62ch", marginBottom: "2.5rem" }}>
          <div className="nd-eyebrow">Remote Video &amp; Telephone Counsel</div>
          <h1 className="nd-h1" style={{ fontSize: "clamp(2.3rem, 4.4vw, 3.8rem)" }}>
            Online Legal Consultation
          </h1>
          <p className="nd-lead" style={{ marginTop: "1rem" }}>
            Designed for clients across India and NRIs overseas seeking structured discussion of
            Indian legal questions without travel.
          </p>
        </div>

        <div style={{ border: "1px solid var(--rule-strong)", background: "var(--bg-elevated)", padding: "clamp(1.5rem, 3.5vw, 2.5rem)" }}>
          <AppointmentBooking
            services={services}
            advocates={advocates}
            defaultMode="ONLINE"
            paymentMode={settings.paymentMode}
            consultationFeeInr={settings.consultationFeeInr}
            timezone={settings.defaultTimezone}
          />
        </div>
      </div>
    </div>
  );
}
