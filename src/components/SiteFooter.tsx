import { DirectionSwitcher } from "./DirectionSwitcher";
import Link from "next/link";
import styles from "./SiteChrome.module.css";
import { Locale, localePath, UiDictionary } from "@/lib/i18n";

interface NavItem {
  id: string;
  label: string;
  href: string;
}

export function SiteFooter({
  locale,
  dict,
  logoUrl,
  primaryEmail,
  primaryPhone,
  businessHours,
  whatsappEnabled,
  whatsappNumber,
  whatsappDefaultMsg,
  practiceLinks,
  chambersLinks,
  legalLinks,
}: {
  locale: Locale;
  dict: UiDictionary;
  logoUrl: string;
  primaryEmail: string;
  primaryPhone: string;
  businessHours: string;
  whatsappEnabled: boolean;
  whatsappNumber: string;
  whatsappDefaultMsg: string;
  practiceLinks: NavItem[];
  chambersLinks: NavItem[];
  legalLinks: NavItem[];
}) {
  const showWhatsApp = whatsappEnabled && /^\+?\d{10,15}$/.test(whatsappNumber.replace(/[^\d+]/g, ""));
  const cleanWa = whatsappNumber.replace(/[^\d]/g, "");

  return (
    <footer className={styles.footer}>
      <div className="nd-container">
        <div className={styles.footerGrid}>
          <div>
            <Link
              href={localePath(locale, "/")}
              style={{ display: "inline-flex", alignItems: "center", gap: "0.7rem", marginBottom: "1rem" }}
            >
              <img
                src={logoUrl || "/images/nyay-dwaar-mark.svg"}
                alt=""
                width={28}
                height={28}
                style={{ filter: "invert(1) brightness(1.05)" }}
              />
              <span className={styles.brandName} style={{ color: "var(--ink-on-dark)" }}>
                {dict.brandName}
              </span>
            </Link>
            <p style={{ color: "var(--ink-on-dark-muted)", fontSize: "0.9rem", maxWidth: "38ch", margin: "0 0 1rem" }}>
              {dict.tagline}
            </p>
            <div className={styles.footerPlaceholderBox}>
              <div>Email: {primaryEmail}</div>
              <div>Tel: {primaryPhone}</div>
              <div>{businessHours}</div>
              {showWhatsApp ? (
                <div style={{ marginTop: "0.6rem" }}>
                  <a
                    href={`https://wa.me/${cleanWa}?text=${encodeURIComponent(whatsappDefaultMsg)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{ color: "var(--accent-brass-light)", textDecoration: "underline" }}
                  >
                    Message via WhatsApp (Non-sensitive enquiries only)
                  </a>
                </div>
              ) : null}
            </div>
          </div>

          <div>
            <h2 className={styles.footerHeading}>{dict.footer.practiceHeading}</h2>
            <ul className={styles.footerList}>
              {practiceLinks.map((item) => (
                <li key={item.id}>
                  <Link href={localePath(locale, item.href)} className={styles.footerLink}>
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h2 className={styles.footerHeading}>{dict.footer.chambersHeading}</h2>
            <ul className={styles.footerList}>
              {chambersLinks.map((item) => (
                <li key={item.id}>
                  <Link href={localePath(locale, item.href)} className={styles.footerLink}>
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h2 className={styles.footerHeading}>{dict.footer.complianceHeading}</h2>
            <ul className={styles.footerList}>
              {legalLinks.map((item) => (
                <li key={item.id}>
                  <Link href={localePath(locale, item.href)} className={styles.footerLink}>
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Client Creative Direction & Layout Concept Switcher */}
        <DirectionSwitcher />

        <div className={styles.footerBottom} style={{ marginTop: "2rem", borderTop: "1px solid var(--rule-on-dark)" }}>
          <div style={{ maxWidth: "70ch" }}>
            <p style={{ margin: "0 0 0.35rem" }}>
              © {new Date().getUTCFullYear()} {dict.footer.copyright}
            </p>
            <p style={{ margin: 0, fontSize: "0.74rem", opacity: 0.85 }}>{dict.footer.bciFootnote}</p>
          </div>
          <div style={{ display: "flex", gap: "1.25rem", alignItems: "center" }}>
            <Link href={localePath(locale, "/disclaimer")} className={styles.footerLink}>
              BCI Rule 36
            </Link>
            <Link href="/admin" className={styles.footerLink}>
              {dict.footer.adminPortal} →
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
