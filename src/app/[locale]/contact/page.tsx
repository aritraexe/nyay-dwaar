import Link from "next/link";
import type { Metadata } from "next";
import { Mail, MapPin, Phone, Clock } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { isLocale, localePath } from "@/lib/i18n";
import { getPublicSiteSettings } from "@/lib/queries";
import { EnquiryForm } from "@/components/EnquiryForm";

export const metadata: Metadata = {
  title: "Contact Nyay Dwaar | Legal Enquiries",
  description: "Submit a validated, confidential legal enquiry directly through the Nyay Dwaar backend.",
};

export default async function ContactPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params;
  const locale = isLocale(raw) ? raw : "en";

  const [services, settings, publishedLocations] = await Promise.all([
    prisma.legalService.findMany({ where: { status: "PUBLISHED" }, select: { id: true, title: true }, orderBy: { sortOrder: "asc" } }),
    getPublicSiteSettings(),
    prisma.officeLocation.findMany({ where: { isPublished: true, isPlaceholder: false }, orderBy: { sortOrder: "asc" } }),
  ]);

  const showWhatsApp = settings.whatsappEnabled && /^\+?\d{10,15}$/.test(settings.whatsappNumber.replace(/[^\d+]/g, ""));
  const cleanWa = settings.whatsappNumber.replace(/[^\d]/g, "");

  return (
    <div className="nd-section" style={{ borderBottom: "none" }}>
      <div className="nd-container">
        <nav className="nd-breadcrumbs" aria-label="Breadcrumb">
          <Link href={localePath(locale, "/")}>Home</Link>
          <span>/</span>
          <span>Contact</span>
        </nav>

        <div style={{ maxWidth: "62ch", marginBottom: "2.75rem" }}>
          <div className="nd-eyebrow">Chambers Desk</div>
          <h1 className="nd-h1" style={{ fontSize: "clamp(2.3rem, 4.4vw, 3.8rem)" }}>
            Contact Nyay Dwaar
          </h1>
          <p className="nd-lead" style={{ marginTop: "1rem" }}>
            Submit your enquiry directly through our secure server-validated form. Every confirmed
            submission generates a unique reference number — we never rely on mailto fallbacks.
          </p>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "minmax(0, 1.35fr) minmax(0, 0.65fr)", gap: "clamp(2rem, 4.5vw, 4rem)", alignItems: "start" }} className="nd-contact-grid">
          <div style={{ border: "1px solid var(--rule-strong)", background: "var(--bg-elevated)", padding: "clamp(1.5rem, 3.5vw, 2.5rem)" }}>
            <EnquiryForm services={services} sourceType="CONTACT" locale={locale} />
          </div>

          <aside style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
            <div style={{ border: "1px solid var(--rule-hairline)", background: "var(--bg-surface)", padding: "1.75rem" }}>
              <h2 className="nd-serif" style={{ fontSize: "1.45rem", margin: "0 0 1.15rem" }}>Chambers Particulars</h2>
              <div style={{ display: "grid", gap: "1rem", fontSize: "0.88rem" }}>
                <div style={{ display: "flex", gap: "0.65rem" }}>
                  <Mail size={16} style={{ color: "var(--accent-primary)", flexShrink: 0, marginTop: "0.2rem" }} />
                  <div>
                    <div className="nd-mono" style={{ fontSize: "0.68rem", color: "var(--ink-muted)", textTransform: "uppercase" }}>Email</div>
                    <div>{settings.primaryEmail}</div>
                  </div>
                </div>
                <div style={{ display: "flex", gap: "0.65rem" }}>
                  <Phone size={16} style={{ color: "var(--accent-primary)", flexShrink: 0, marginTop: "0.2rem" }} />
                  <div>
                    <div className="nd-mono" style={{ fontSize: "0.68rem", color: "var(--ink-muted)", textTransform: "uppercase" }}>Telephone</div>
                    <div>{settings.primaryPhone}</div>
                  </div>
                </div>
                <div style={{ display: "flex", gap: "0.65rem" }}>
                  <Clock size={16} style={{ color: "var(--accent-primary)", flexShrink: 0, marginTop: "0.2rem" }} />
                  <div>
                    <div className="nd-mono" style={{ fontSize: "0.68rem", color: "var(--ink-muted)", textTransform: "uppercase" }}>Hours</div>
                    <div>{settings.businessHours}</div>
                  </div>
                </div>
                <div style={{ display: "flex", gap: "0.65rem" }}>
                  <MapPin size={16} style={{ color: "var(--accent-primary)", flexShrink: 0, marginTop: "0.2rem" }} />
                  <div>
                    <div className="nd-mono" style={{ fontSize: "0.68rem", color: "var(--ink-muted)", textTransform: "uppercase" }}>Office Location</div>
                    {publishedLocations.length > 0 ? (
                      publishedLocations.map((loc) => (
                        <div key={loc.id} style={{ marginTop: "0.25rem" }}>
                          <strong>{loc.label}</strong> — {loc.addressLine}, {loc.city}, {loc.state} {loc.postalCode}
                        </div>
                      ))
                    ) : (
                      <div style={{ color: "var(--ink-muted)" }}>[PLACEHOLDER: Verified Office Address Pending Publication]</div>
                    )}
                  </div>
                </div>
              </div>

              {showWhatsApp ? (
                <a
                  href={`https://wa.me/${cleanWa}?text=${encodeURIComponent(settings.whatsappDefaultMsg)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="nd-btn nd-btn-outline"
                  style={{ width: "100%", marginTop: "1.4rem" }}
                >
                  Message on WhatsApp
                </a>
              ) : null}
            </div>

            <div className="nd-notice" style={{ fontSize: "0.82rem" }}>
              Need a scheduled video or chamber slot? <Link href={localePath(locale, "/consultations")} style={{ color: "var(--accent-primary)", textDecoration: "underline" }}>Open the live Appointment Calendar</Link>.
            </div>
          </aside>
        </div>

        <style>{`@media (max-width: 900px) { .nd-contact-grid { grid-template-columns: 1fr !important; } }`}</style>
      </div>
    </div>
  );
}
