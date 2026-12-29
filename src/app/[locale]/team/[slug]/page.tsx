import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Calendar, ShieldCheck } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { isLocale, localePath } from "@/lib/i18n";
import { safeJsonParse } from "@/lib/validation";

export default async function AdvocateProfilePage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale: raw, slug } = await params;
  const locale = isLocale(raw) ? raw : "en";

  const member = await prisma.advocate.findFirst({
    where: { slug, OR: [{ isPublished: true }, { showAsSlotOnSite: true }] },
    include: {
      services: { include: { service: { select: { id: true, title: true, slug: true, code: true } } } },
      articles: { where: { status: "PUBLISHED" }, select: { id: true, slug: true, title: true } },
    },
  });
  if (!member) notFound();

  const langs = safeJsonParse<string[]>(member.languagesJson, ["English"]);

  return (
    <div className="nd-section" style={{ borderBottom: "none" }}>
      <div className="nd-container">
        <nav className="nd-breadcrumbs" aria-label="Breadcrumb">
          <Link href={localePath(locale, "/")}>Home</Link>
          <span>/</span>
          <Link href={localePath(locale, "/team")}>Advocates</Link>
          <span>/</span>
          <span>{member.fullName}</span>
        </nav>

        {member.isProvisional ? (
          <div className="nd-notice nd-notice-warn" style={{ marginBottom: "2rem", display: "flex", gap: "0.7rem", alignItems: "center" }}>
            <ShieldCheck size={17} />
            <span>
              <strong>Provisional Directory Slot:</strong> This profile awaits verified Bar Council
              enrolment details, academic credentials, and photograph uploaded by an administrator.
            </span>
          </div>
        ) : null}

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 300px), 1fr))", gap: "clamp(2rem, 4vw, 4rem)", alignItems: "start" }}>
          <div style={{ border: "1px solid var(--rule-hairline)", background: "var(--bg-elevated)" }}>
            <div
              style={{
                aspectRatio: "4 / 3",
                backgroundColor: "var(--bg-ink-band)",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                gap: "0.7rem",
                color: "var(--ink-on-dark)",
              }}
            >
              {member.photoUrl ? (
                <img src={member.photoUrl} alt={member.fullName} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
              ) : (
                <>
                  <img src="/images/nyay-dwaar-mark.svg" alt="" width={56} height={56} style={{ filter: "invert(1) opacity(0.82)" }} />
                  <span className="nd-mono" style={{ fontSize: "0.68rem", color: "var(--accent-brass-light)", letterSpacing: "0.14em", textTransform: "uppercase" }}>
                    Portrait Pending Verification
                  </span>
                </>
              )}
            </div>
            <dl style={{ margin: 0, padding: "1.4rem", display: "grid", gap: "0.85rem", fontSize: "0.84rem" }}>
              <div>
                <dt className="nd-mono" style={{ fontSize: "0.68rem", color: "var(--ink-muted)", textTransform: "uppercase" }}>Qualifications</dt>
                <dd style={{ margin: "0.2rem 0 0" }}>{member.qualifications || "Pending confirmation"}</dd>
              </div>
              <div>
                <dt className="nd-mono" style={{ fontSize: "0.68rem", color: "var(--ink-muted)", textTransform: "uppercase" }}>Enrolment Particulars</dt>
                <dd style={{ margin: "0.2rem 0 0" }}>{member.enrolmentNumber || "Pending confirmation"}</dd>
              </div>
              <div>
                <dt className="nd-mono" style={{ fontSize: "0.68rem", color: "var(--ink-muted)", textTransform: "uppercase" }}>Bar Association</dt>
                <dd style={{ margin: "0.2rem 0 0" }}>{member.barAssociation || "Pending confirmation"}</dd>
              </div>
              <div>
                <dt className="nd-mono" style={{ fontSize: "0.68rem", color: "var(--ink-muted)", textTransform: "uppercase" }}>Languages</dt>
                <dd style={{ margin: "0.3rem 0 0", display: "flex", gap: "0.4rem", flexWrap: "wrap" }}>
                  {langs.map((l) => <span key={l} className="nd-meta-tag">{l}</span>)}
                </dd>
              </div>
            </dl>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: "2rem" }}>
            <div>
              <div className="nd-eyebrow">{member.roleType}</div>
              <h1 className="nd-h1" style={{ fontSize: "clamp(2rem, 3.8vw, 3.2rem)" }}>{member.fullName}</h1>
              <p className="nd-lead" style={{ marginTop: "0.65rem" }}>{member.designation}</p>
            </div>

            <div>
              <h2 className="nd-serif" style={{ fontSize: "1.45rem", margin: "0 0 0.65rem" }}>Biography</h2>
              <p style={{ margin: 0, color: "var(--ink-secondary)", lineHeight: 1.72, maxWidth: "66ch" }}>
                {member.biography}
              </p>
            </div>

            {member.services.length > 0 ? (
              <div>
                <h2 className="nd-serif" style={{ fontSize: "1.45rem", margin: "0 0 0.9rem" }}>Associated Practice Areas</h2>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))", gap: "0.65rem" }}>
                  {member.services.map(({ service }) => (
                    <Link
                      key={service.id}
                      href={localePath(locale, `/services/${service.slug}`)}
                      style={{ padding: "0.75rem 0.95rem", border: "1px solid var(--rule-hairline)", background: "var(--bg-surface)", fontSize: "0.86rem" }}
                    >
                      <span className="nd-mono" style={{ fontSize: "0.66rem", color: "var(--accent-brass)", display: "block" }}>{service.code}</span>
                      {service.title}
                    </Link>
                  ))}
                </div>
              </div>
            ) : null}

            <div style={{ display: "flex", flexWrap: "wrap", gap: "0.85rem", alignItems: "center" }}>
              <Link href={localePath(locale, "/consultations")} className="nd-btn nd-btn-primary">
                <Calendar size={15} /> Schedule Consultation
              </Link>
              <Link href={localePath(locale, "/team")} className="nd-link-rule">
                <ArrowLeft size={14} /> Back to Directory
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
