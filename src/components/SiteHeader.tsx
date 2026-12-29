"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Menu, Moon, Search, Sun, X, ArrowUpRight } from "lucide-react";
import styles from "./SiteChrome.module.css";
import { Locale, LOCALE_LABELS, localePath, SUPPORTED_LOCALES, UiDictionary } from "@/lib/i18n";

interface NavItem {
  id: string;
  label: string;
  href: string;
}

interface SearchHit {
  slug: string;
  title: string;
  summary: string;
  category?: string;
  href: string;
}

export function SiteHeader({
  locale,
  dict,
  brandName,
  logoUrl,
  navItems,
  allowThemeToggle,
  announcementEnabled,
  announcementText,
}: {
  locale: Locale;
  dict: UiDictionary;
  brandName: string;
  logoUrl: string;
  navItems: NavItem[];
  allowThemeToggle: boolean;
  announcementEnabled: boolean;
  announcementText: string;
}) {
  const pathname = usePathname() || "/";
  const router = useRouter();
  const [theme, setTheme] = useState<"light" | "dark">("dark");
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [hits, setHits] = useState<{
    services: SearchHit[];
    articles: SearchHit[];
    advocates: SearchHit[];
    pages: SearchHit[];
  }>({ services: [], articles: [], advocates: [], pages: [] });

  useEffect(() => {
    const html = document.documentElement;
    const sync = () => {
      const current = html.getAttribute("data-theme");
      setTheme(current === "light" ? "light" : "dark");
    };
    sync();
    const observer = new MutationObserver(sync);
    observer.observe(html, { attributes: true, attributeFilter: ["data-theme"] });
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen(true);
      }
      if (e.key === "Escape") {
        setSearchOpen(false);
        setDrawerOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    if (!searchOpen || query.trim().length < 2) {
      setHits({ services: [], articles: [], advocates: [], pages: [] });
      return;
    }
    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(query.trim())}&locale=${locale}`);
        const data = await res.json();
        if (data?.results) setHits(data.results);
      } finally {
        setLoading(false);
      }
    }, 220);
    return () => clearTimeout(timer);
  }, [query, searchOpen, locale]);

  const toggleTheme = () => {
    const next = theme === "light" ? "dark" : "light";
    setTheme(next);
    document.documentElement.setAttribute("data-theme", next);
    try {
      localStorage.setItem("nd_theme", next);
    } catch {
      // ignore storage failure
    }
  };

  // Strip current locale prefix to construct matching URL in target locale
  const normalizedSubpath = pathname.replace(/^\/(en|hi|pa)(?=\/|$)/, "") || "/";

  const localizedLabel = (fallback: string, href: string) => {
    if (href === "/services") return dict.nav.services;
    if (href === "/philosophy") return dict.nav.approach;
    if (href === "/team") return dict.nav.advocates;
    if (href === "/knowledge") return dict.nav.knowledge;
    if (href === "/about") return dict.nav.about;
    if (href === "/careers") return dict.nav.careers;
    if (href === "/contact") return dict.nav.contact;
    return fallback;
  };

  const totalHits =
    hits.services.length + hits.articles.length + hits.advocates.length + hits.pages.length;

  return (
    <>
      {announcementEnabled && announcementText ? (
        <div className={styles.announcement} role="status">
          {announcementText}
        </div>
      ) : null}

      <header className={styles.header}>
        <div className={styles.headerInner}>
          <Link href={localePath(locale, "/")} className={styles.brand} aria-label={brandName}>
            <img src={logoUrl || "/images/nyay-dwaar-mark.svg"} alt="" className={styles.brandMark} width={30} height={30} />
            <span className={styles.brandWordmark}>
              <span className={styles.brandName}>{dict.brandName}</span>
              <span className={styles.brandSub}>Legal Chambers</span>
            </span>
          </Link>

          <nav className={styles.desktopNav} aria-label="Primary navigation">
            {navItems.map((item) => {
              const target = localePath(locale, item.href);
              const isActive =
                normalizedSubpath === item.href ||
                (item.href !== "/" && normalizedSubpath.startsWith(`${item.href}/`));
              return (
                <Link
                  key={item.id}
                  href={target}
                  className={`${styles.navLink} ${isActive ? styles.navLinkActive : ""}`}
                >
                  {localizedLabel(item.label, item.href)}
                </Link>
              );
            })}
          </nav>

          <div className={styles.actions}>
            <div className={styles.localeSwitch} role="group" aria-label="Language switcher">
              {SUPPORTED_LOCALES.map((loc) => (
                <button
                  key={loc}
                  type="button"
                  onClick={() => router.push(localePath(loc, normalizedSubpath))}
                  className={`${styles.localeBtn} ${locale === loc ? styles.localeBtnActive : ""}`}
                  aria-pressed={locale === loc}
                  title={LOCALE_LABELS[loc].label}
                >
                  {LOCALE_LABELS[loc].native}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className={styles.iconBtn}
              aria-label={dict.nav.search}
              title="Search (Ctrl+K)"
            >
              <Search size={16} />
            </button>

            {allowThemeToggle ? (
              <button
                type="button"
                onClick={toggleTheme}
                className={styles.iconBtn}
                aria-label={theme === "light" ? "Switch to dark theme" : "Switch to light theme"}
              >
                {theme === "light" ? <Moon size={16} /> : <Sun size={16} />}
              </button>
            ) : null}

            <Link
              href={localePath(locale, "/consultations")}
              className={`nd-btn nd-btn-ink ${styles.consultBtn}`}
            >
              {dict.nav.bookConsultation}
            </Link>

            <button
              type="button"
              className={`${styles.iconBtn} ${styles.mobileToggle}`}
              aria-label="Open menu"
              onClick={() => setDrawerOpen(true)}
            >
              <Menu size={18} />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Navigation Drawer */}
      {drawerOpen ? (
        <div
          className={styles.drawerBackdrop}
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation menu"
          onClick={() => setDrawerOpen(false)}
        >
          <div className={styles.drawerPanel} onClick={(e) => e.stopPropagation()}>
            <div>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span className={styles.brandName}>{dict.brandName}</span>
                <button
                  type="button"
                  className={styles.iconBtn}
                  aria-label="Close menu"
                  onClick={() => setDrawerOpen(false)}
                >
                  <X size={18} />
                </button>
              </div>

              <nav className={styles.drawerNav} aria-label="Mobile navigation links">
                {navItems.map((item) => (
                  <Link
                    key={item.id}
                    href={localePath(locale, item.href)}
                    className={styles.drawerLink}
                    onClick={() => setDrawerOpen(false)}
                  >
                    <span>{localizedLabel(item.label, item.href)}</span>
                    <ArrowUpRight size={18} />
                  </Link>
                ))}
                <Link
                  href={localePath(locale, "/consultations")}
                  className={styles.drawerLink}
                  onClick={() => setDrawerOpen(false)}
                >
                  <span>{dict.nav.bookConsultation}</span>
                  <ArrowUpRight size={18} />
                </Link>
                <Link
                  href={localePath(locale, "/search")}
                  className={styles.drawerLink}
                  onClick={() => setDrawerOpen(false)}
                >
                  <span>{dict.nav.search}</span>
                  <ArrowUpRight size={18} />
                </Link>
              </nav>
            </div>

            <div style={{ marginTop: "2rem", display: "flex", flexDirection: "column", gap: "1rem" }}>
              <div style={{ display: "flex", gap: "0.5rem" }}>
                {SUPPORTED_LOCALES.map((loc) => (
                  <button
                    key={loc}
                    type="button"
                    onClick={() => {
                      setDrawerOpen(false);
                      router.push(localePath(loc, normalizedSubpath));
                    }}
                    className={`nd-btn ${locale === loc ? "nd-btn-primary" : "nd-btn-outline"}`}
                    style={{ flex: 1, padding: "0.55rem", fontSize: "0.8rem" }}
                  >
                    {LOCALE_LABELS[loc].native}
                  </button>
                ))}
              </div>
              <Link
                href="/admin"
                className="nd-mono"
                style={{ fontSize: "0.72rem", color: "var(--ink-muted)", textAlign: "center" }}
              >
                {dict.footer.adminPortal} →
              </Link>
            </div>
          </div>
        </div>
      ) : null}

      {/* Unified Quick Search Modal */}
      {searchOpen ? (
        <div
          className={styles.modalBackdrop}
          role="dialog"
          aria-modal="true"
          aria-label="Search Nyay Dwaar"
          onClick={() => setSearchOpen(false)}
        >
          <div className={styles.searchPanel} onClick={(e) => e.stopPropagation()}>
            <form
              className={styles.searchHeader}
              onSubmit={(e) => {
                e.preventDefault();
                if (query.trim()) {
                  setSearchOpen(false);
                  router.push(`${localePath(locale, "/search")}?q=${encodeURIComponent(query.trim())}`);
                }
              }}
            >
              <Search size={18} style={{ color: "var(--ink-muted)" }} />
              <input
                autoFocus
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search 35 services, statutes (BNS, NI Act, RERA), or articles..."
                className={styles.searchInput}
                aria-label="Search query"
              />
              <button
                type="button"
                className={styles.iconBtn}
                onClick={() => setSearchOpen(false)}
                aria-label="Close search"
              >
                <X size={16} />
              </button>
            </form>

            <div className={styles.searchResults}>
              {query.trim().length < 2 ? (
                <p style={{ color: "var(--ink-muted)", fontSize: "0.86rem", margin: "0.5rem 0" }}>
                  Try searching: &ldquo;cheque bounce&rdquo;, &ldquo;BNS&rdquo;, &ldquo;Will&rdquo;, &ldquo;RERA&rdquo;, &ldquo;GST&rdquo;, or &ldquo;mediation&rdquo;.
                </p>
              ) : loading ? (
                <p className="nd-mono" style={{ fontSize: "0.78rem", color: "var(--ink-muted)" }}>
                  Searching index...
                </p>
              ) : totalHits === 0 ? (
                <p style={{ fontSize: "0.9rem", color: "var(--ink-muted)" }}>
                  No published records matched &ldquo;{query}&rdquo;.
                </p>
              ) : (
                <>
                  {hits.services.map((s) => (
                    <Link
                      key={s.slug}
                      href={s.href}
                      className={styles.searchHit}
                      onClick={() => setSearchOpen(false)}
                    >
                      <div className={styles.searchHitMeta}>Service · {s.category}</div>
                      <div className={styles.searchHitTitle}>{s.title}</div>
                    </Link>
                  ))}
                  {hits.articles.map((a) => (
                    <Link
                      key={a.slug}
                      href={a.href}
                      className={styles.searchHit}
                      onClick={() => setSearchOpen(false)}
                    >
                      <div className={styles.searchHitMeta}>Knowledge · {a.category}</div>
                      <div className={styles.searchHitTitle}>{a.title}</div>
                    </Link>
                  ))}
                  {hits.advocates.map((adv) => (
                    <Link
                      key={adv.slug}
                      href={adv.href}
                      className={styles.searchHit}
                      onClick={() => setSearchOpen(false)}
                    >
                      <div className={styles.searchHitMeta}>Team Directory</div>
                      <div className={styles.searchHitTitle}>{adv.title}</div>
                    </Link>
                  ))}
                  {hits.pages.map((p) => (
                    <Link
                      key={p.slug}
                      href={p.href}
                      className={styles.searchHit}
                      onClick={() => setSearchOpen(false)}
                    >
                      <div className={styles.searchHitMeta}>Page</div>
                      <div className={styles.searchHitTitle}>{p.title}</div>
                    </Link>
                  ))}
                </>
              )}
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
