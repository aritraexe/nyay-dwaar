"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  BarChart3,
  Briefcase,
  Calendar,
  CreditCard,
  FileText,
  Globe,
  Image as ImageIcon,
  Inbox,
  LayoutDashboard,
  LogOut,
  Menu,
  Moon,
  Scale,
  Settings,
  ShieldCheck,
  Sun,
  Users,
  X,
  BookOpen,
} from "lucide-react";
import styles from "./AdminConsole.module.css";
import { AnalyticsPanel, AppointmentsPanel, EnquiriesPanel, OverviewPanel, PaymentsPanel } from "./AdminOpsPanels";
import { ArticlesCmsPanel, MediaLibraryPanel, PagesNavPanel, ServicesCmsPanel, TranslationsPanel } from "./AdminContentPanels";
import { CareersAdminPanel, SecurityPanel, SettingsSeoPanel, TeamPanel } from "./AdminOrgPanels";

interface AdminUser {
  id: string;
  email: string;
  fullName: string;
  roleKey: string;
  roleName: string;
  mfaEnabled: boolean;
  permissions: string[];
}

const NAV_GROUPS = [
  {
    label: "Operations",
    items: [
      { id: "overview", label: "Overview & Checklist", icon: LayoutDashboard, perm: "dashboard.read" },
      { id: "enquiries", label: "Enquiries CRM", icon: Inbox, perm: "enquiries.read" },
      { id: "appointments", label: "Appointments", icon: Calendar, perm: "appointments.read" },
      { id: "payments", label: "Payments", icon: CreditCard, perm: "payments.read" },
      { id: "analytics", label: "Analytics", icon: BarChart3, perm: "analytics.read" },
    ],
  },
  {
    label: "Content & CMS",
    items: [
      { id: "services", label: "35 Legal Services", icon: Scale, perm: "content.read" },
      { id: "articles", label: "Knowledge Centre", icon: BookOpen, perm: "content.read" },
      { id: "pages", label: "Pages & Policies", icon: FileText, perm: "content.read" },
      { id: "translations", label: "Translations (EN/HI/PA)", icon: Globe, perm: "translations.manage" },
      { id: "media", label: "Media Library", icon: ImageIcon, perm: "media.manage" },
    ],
  },
  {
    label: "Organisation & Security",
    items: [
      { id: "team", label: "Advocates & Team", icon: Users, perm: "team.manage" },
      { id: "careers", label: "Careers & Résumés", icon: Briefcase, perm: "careers.manage" },
      { id: "settings", label: "Settings & SEO", icon: Settings, perm: "settings.manage" },
      { id: "security", label: "Security, MFA & Audit", icon: ShieldCheck, perm: "audit.read" },
    ],
  },
];

export function AdminConsole({ initialUser }: { initialUser: AdminUser }) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState("overview");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [dark, setDark] = useState(false);

  const hasPerm = (perm: string) =>
    initialUser.roleKey === "SUPER_ADMIN" || initialUser.permissions.includes(perm);

  const logout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  };

  const toggleTheme = () => {
    const next = !dark;
    setDark(next);
    document.documentElement.setAttribute("data-theme", next ? "dark" : "light");
  };

  const currentLabel =
    NAV_GROUPS.flatMap((g) => g.items).find((i) => i.id === activeTab)?.label ?? "Dashboard";

  return (
    <div className={styles.shell}>
      <aside className={`${styles.sidebar} ${sidebarOpen ? styles.sidebarOpen : ""}`}>
        <div className={styles.brandRow}>
          <img src="/images/nyay-dwaar-mark.svg" alt="" width={26} height={26} style={{ filter: "invert(1)" }} />
          <div>
            <div className="nd-serif" style={{ fontSize: "1.15rem", letterSpacing: "0.06em", textTransform: "uppercase", lineHeight: 1 }}>
              Nyay Dwaar
            </div>
            <div className="nd-mono" style={{ fontSize: "0.6rem", color: "var(--accent-brass-light)", marginTop: "3px" }}>
              ADMIN PLATFORM
            </div>
          </div>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className={styles.mobileMenuBtn}
            style={{ marginLeft: "auto", background: "transparent", border: "none", color: "#fff", cursor: "pointer" }}
            aria-label="Close sidebar"
          >
            <X size={18} />
          </button>
        </div>

        <nav style={{ flex: 1 }} aria-label="Admin sections">
          {NAV_GROUPS.map((group) => {
            const visible = group.items.filter((i) => hasPerm(i.perm));
            if (visible.length === 0) return null;
            return (
              <div key={group.label}>
                <div className={styles.navGroupLabel}>{group.label}</div>
                {visible.map((item) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      className={`${styles.navBtn} ${activeTab === item.id ? styles.navBtnActive : ""}`}
                      onClick={() => {
                        setActiveTab(item.id);
                        setSidebarOpen(false);
                      }}
                    >
                      <Icon size={16} />
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </div>
            );
          })}
        </nav>

        <div style={{ borderTop: "1px solid var(--rule-on-dark)", paddingTop: "1rem", marginTop: "1rem", display: "grid", gap: "0.5rem" }}>
          <div style={{ paddingInline: "0.5rem", fontSize: "0.78rem" }}>
            <div style={{ fontWeight: 600 }}>{initialUser.fullName}</div>
            <div className="nd-mono" style={{ fontSize: "0.66rem", color: "var(--accent-brass-light)" }}>{initialUser.roleName}</div>
          </div>
          <Link href="/" className={styles.navBtn} style={{ fontSize: "0.78rem" }}>
            View Public Site →
          </Link>
          <button type="button" onClick={logout} className={styles.navBtn} style={{ color: "#e39b96" }}>
            <LogOut size={15} /> Sign Out
          </button>
        </div>
      </aside>

      <div className={styles.main}>
        <header className={styles.topbar}>
          <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
            <button
              type="button"
              className={styles.mobileMenuBtn}
              onClick={() => setSidebarOpen(true)}
              style={{ background: "transparent", border: "1px solid var(--rule-hairline)", padding: "0.45rem", cursor: "pointer" }}
              aria-label="Open sidebar"
            >
              <Menu size={18} />
            </button>
            <h1 className="nd-serif" style={{ fontSize: "1.45rem", margin: 0 }}>{currentLabel}</h1>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: "0.65rem" }}>
            <span className={`${styles.badge} ${initialUser.mfaEnabled ? styles.badgeOk : styles.badgeWarn}`}>
              MFA {initialUser.mfaEnabled ? "ON" : "OFF"}
            </span>
            <button
              type="button"
              onClick={toggleTheme}
              style={{ background: "transparent", border: "1px solid var(--rule-hairline)", width: "36px", height: "36px", display: "inline-flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }}
              aria-label="Toggle theme"
            >
              {dark ? <Sun size={15} /> : <Moon size={15} />}
            </button>
          </div>
        </header>

        <main className={styles.content}>
          {activeTab === "overview" ? <OverviewPanel onNavigate={setActiveTab} /> : null}
          {activeTab === "enquiries" ? <EnquiriesPanel /> : null}
          {activeTab === "appointments" ? <AppointmentsPanel /> : null}
          {activeTab === "payments" ? <PaymentsPanel /> : null}
          {activeTab === "analytics" ? <AnalyticsPanel /> : null}
          {activeTab === "services" ? <ServicesCmsPanel /> : null}
          {activeTab === "articles" ? <ArticlesCmsPanel /> : null}
          {activeTab === "pages" ? <PagesNavPanel /> : null}
          {activeTab === "translations" ? <TranslationsPanel /> : null}
          {activeTab === "media" ? <MediaLibraryPanel /> : null}
          {activeTab === "team" ? <TeamPanel /> : null}
          {activeTab === "careers" ? <CareersAdminPanel /> : null}
          {activeTab === "settings" ? <SettingsSeoPanel /> : null}
          {activeTab === "security" ? <SecurityPanel /> : null}
        </main>
      </div>
    </div>
  );
}
