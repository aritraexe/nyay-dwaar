"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import styles from "./SiteChrome.module.css";
import { Locale, localePath } from "@/lib/i18n";

export function BciGateModal({ enabled, locale }: { enabled: boolean; locale: Locale }) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!enabled) return;
    try {
      if (localStorage.getItem("nd_bci_ack") !== "1") {
        setOpen(true);
      }
    } catch {
      // ignore storage failure
    }
  }, [enabled]);

  if (!open) return null;

  const accept = () => {
    try {
      localStorage.setItem("nd_bci_ack", "1");
    } catch {
      // ignore
    }
    setOpen(false);
  };

  return (
    <div
      className={styles.bciBackdrop}
      role="dialog"
      aria-modal="true"
      aria-labelledby="bci-gate-title"
    >
      <div className={styles.bciDialog}>
        <div className="nd-eyebrow">Bar Council of India · Rule 36 Notice</div>
        <h2 id="bci-gate-title" className="nd-h3" style={{ marginBottom: "0.75rem" }}>
          Informational Acknowledgement
        </h2>
        <p style={{ fontSize: "0.9rem", color: "var(--ink-secondary)", margin: 0 }}>
          Pursuant to the rules of the Bar Council of India, advocates are not permitted to solicit
          work or advertise. Before entering <strong>Nyay Dwaar</strong>, please confirm that:
        </p>
        <ul className={styles.bciList}>
          <li>
            You are accessing this website of your own accord solely for general informational
            purposes.
          </li>
          <li>
            No solicitation, personal communication, advertisement, or inducement has been made to
            create an advocate-client relationship.
          </li>
          <li>
            Content herein is not legal advice; organisation-specific placeholder records await
            client verification prior to production launch.
          </li>
        </ul>
        <div style={{ display: "flex", flexWrap: "wrap", gap: "0.75rem", alignItems: "center" }}>
          <button type="button" className="nd-btn nd-btn-primary" onClick={accept} id="bci-ack-btn">
            I Acknowledge &amp; Enter
          </button>
          <Link
            href={localePath(locale, "/disclaimer")}
            className="nd-btn nd-btn-outline"
            onClick={accept}
          >
            Read Full Disclaimer
          </Link>
        </div>
      </div>
    </div>
  );
}
