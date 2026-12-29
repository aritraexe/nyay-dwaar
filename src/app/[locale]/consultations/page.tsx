import Link from "next/link";
import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { isLocale, localePath } from "@/lib/i18n";
import { getPublicSiteSettings } from "@/lib/queries";
import { AppointmentBooking } from "@/components/AppointmentBooking";

export const metadata: Metadata = {
  title: "Book a Consultation | Nyay Dwaar",
  description:
    "Schedule an online or in-person legal consultation through Nyay Dwaar's live availability calendar with atomic double-booking protection.",
};

export default async function ConsultationsPage({ params }: { params: Promise<{ locale: string }> }) {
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
          <span>Book Consultation</span>
        </nav>

        <div style={{ maxWidth: "62ch", marginBottom: "2.5rem" }}>
          <div className="nd-eyebrow">Appointment Scheduling</div>
          <h1 className="nd-h1" style={{ fontSize: "clamp(2.3rem, 4.4vw, 3.8rem)" }}>
            Book a Consultation
          </h1>
          <p className="nd-lead" style={{ marginTop: "1rem" }}>
            Select online video/call or in-person mode, inspect live open slots, and reserve your
            preferred window. Every booking enforces database-level double-booking prevention and
            issues a private cancellation token.
          </p>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "minmax(0, 1.45fr) minmax(0, 0.55fr)", gap: "clamp(2rem, 4vw, 3.5rem)", alignItems: "start" }} className="nd-consult-grid">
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

          <aside style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
            <div style={{ border: "1px solid var(--rule-hairline)", background: "var(--bg-surface)", padding: "1.5rem" }}>
              <h2 className="nd-serif" style={{ fontSize: "1.4rem", margin: "0 0 0.85rem" }}>Session Details</h2>
              <dl style={{ margin: 0, display: "grid", gap: "0.75rem", fontSize: "0.86rem" }}>
                <div>
                  <dt className="nd-mono" style={{ fontSize: "0.68rem", color: "var(--ink-muted)", textTransform: "uppercase" }}>Standard Duration</dt>
                  <dd style={{ margin: "0.15rem 0 0", fontWeight: 600 }}>{settings.defaultSlotMinutes} minutes</dd>
                </div>
                <div>
                  <dt className="nd-mono" style={{ fontSize: "0.68rem", color: "var(--ink-muted)", textTransform: "uppercase" }}>Time Zone</dt>
                  <dd style={{ margin: "0.15rem 0 0" }}>{settings.defaultTimezone}</dd>
                </div>
                <div>
                  <dt className="nd-mono" style={{ fontSize: "0.68rem", color: "var(--ink-muted)", textTransform: "uppercase" }}>Cancellation Policy</dt>
                  <dd style={{ margin: "0.15rem 0 0", color: "var(--ink-secondary)" }}>{settings.cancellationPolicy}</dd>
                </div>
              </dl>
            </div>
            <div className="nd-notice" style={{ fontSize: "0.84rem" }}>
              Prefer writing first? <Link href={localePath(locale, "/contact")} style={{ textDecoration: "underline", color: "var(--accent-primary)" }}>Submit a general enquiry</Link> instead.
            </div>
          </aside>
        </div>

        <style>{`@media (max-width: 920px) { .nd-consult-grid { grid-template-columns: 1fr !important; } }`}</style>
      </div>
    </div>
  );
}
