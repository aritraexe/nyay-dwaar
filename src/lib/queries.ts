import { prisma } from "./prisma";
import { Locale } from "./i18n";

export async function getPublicSiteSettings() {
  const settings = await prisma.siteSettings.findUnique({ where: { id: "default" } });
  return (
    settings ?? {
      id: "default",
      brandName: "Nyay Dwaar",
      brandTagline: "Gateway to Clear, Considered Legal Counsel",
      legalEntityName: "[PLACEHOLDER: Legal Entity Name]",
      founderInfo: "[PLACEHOLDER: Founder Profile — Pending Verification]",
      barRegistrationNote: "[PLACEHOLDER: Bar Council Registration & Enrolment Jurisdiction]",
      businessRegInfo: "[PLACEHOLDER: Registration / LLPIN / Firm Identification]",
      domainUrl: "https://example-pending-domain.in",
      primaryEmail: "[PLACEHOLDER: enquiries@domain-pending]",
      primaryPhone: "[PLACEHOLDER: +91 XXXXX XXXXX]",
      whatsappNumber: "",
      whatsappEnabled: false,
      whatsappDefaultMsg: "Hello Nyay Dwaar, I would like to enquire regarding scheduling a legal consultation.",
      businessHours: "[PLACEHOLDER: Monday to Saturday, Hours Pending Confirmation]",
      serviceableLocations: "[PLACEHOLDER: Jurisdictions & Courts Served — Pending Confirmation]",
      socialLinksJson: "{}",
      logoLightUrl: "/images/nyay-dwaar-mark.svg",
      logoDarkUrl: "/images/nyay-dwaar-mark.svg",
      defaultTheme: "light",
      allowThemeToggle: true,
      bciGateEnabled: true,
      bciComplianceMode: "STRICT",
      productionPublishLock: true,
      announcementEnabled: false,
      announcementText: "",
      enabledLocalesJson: '["en","hi","pa"]',
      consultationMode: "HYBRID",
      defaultSlotMinutes: 45,
      defaultTimezone: "Asia/Kolkata",
      minAdvanceHours: 4,
      maxAdvanceDays: 30,
      bookingBufferMinutes: 15,
      paymentMode: "DISABLED",
      consultationFeeInr: 0,
      cancellationPolicy: "[PLACEHOLDER: Cancellation & Refund Terms — Pending Counsel Approval]",
      razorpayKeyId: null,
      accentToken: "oxblood",
      enquiryRetentionDays: 730,
      applicantRetentionDays: 365,
      updatedAt: new Date(),
    }
  );
}

export async function getPublishedNav(menu: string) {
  return prisma.navigationItem.findMany({
    where: { menu, isVisible: true },
    orderBy: { sortOrder: "asc" },
  });
}

export async function getPublishedServicesWithTranslations(locale: Locale) {
  const services = await prisma.legalService.findMany({
    where: { status: "PUBLISHED" },
    include: { category: true },
    orderBy: [{ sortOrder: "asc" }, { title: "asc" }],
  });

  if (locale === "en") {
    return services.map((s) => ({ ...s, isTranslatedDraft: false }));
  }

  const translations = await prisma.translation.findMany({
    where: {
      entityType: "SERVICE",
      locale,
      entityId: { in: services.map((s) => s.id) },
    },
  });

  const tMap = new Map<string, { title?: string; shortSummary?: string; status?: string }>();
  for (const t of translations) {
    const entry = tMap.get(t.entityId) ?? {};
    if (t.fieldKey === "title") entry.title = t.value;
    if (t.fieldKey === "shortSummary") entry.shortSummary = t.value;
    entry.status = t.status;
    tMap.set(t.entityId, entry);
  }

  return services.map((s) => {
    const tr = tMap.get(s.id);
    return {
      ...s,
      title: tr?.title || s.title,
      shortSummary: tr?.shortSummary || s.shortSummary,
      isTranslatedDraft: Boolean(tr && tr.status !== "APPROVED"),
    };
  });
}

export async function getServiceDetailBySlug(slug: string, locale: Locale) {
  const service = await prisma.legalService.findFirst({
    where: { slug, status: "PUBLISHED" },
    include: {
      category: true,
      faqs: { where: { isPublished: true }, orderBy: { sortOrder: "asc" } },
      advocates: {
        include: { advocate: true },
      },
    },
  });
  if (!service) return null;

  let displayTitle = service.title;
  let displaySummary = service.shortSummary;
  let isTranslatedDraft = false;

  if (locale !== "en") {
    const trs = await prisma.translation.findMany({
      where: { entityType: "SERVICE", entityId: service.id, locale },
    });
    for (const tr of trs) {
      if (tr.fieldKey === "title" && tr.value) displayTitle = tr.value;
      if (tr.fieldKey === "shortSummary" && tr.value) displaySummary = tr.value;
      if (tr.status !== "APPROVED") isTranslatedDraft = true;
    }
  }

  return {
    ...service,
    title: displayTitle,
    shortSummary: displaySummary,
    originalTitleEn: service.title,
    isTranslatedDraft,
  };
}

export async function trackAnalyticsEvent(params: {
  eventName: string;
  path: string;
  locale?: string;
  entitySlug?: string;
  meta?: Record<string, string | number | boolean>;
}) {
  try {
    const dayBucket = new Date().toISOString().slice(0, 10);
    await prisma.analyticsEvent.create({
      data: {
        eventName: params.eventName,
        path: params.path.slice(0, 200),
        locale: params.locale ?? "en",
        entitySlug: params.entitySlug?.slice(0, 120) ?? null,
        metaJson: params.meta ? JSON.stringify(params.meta) : null,
        dayBucket,
      },
    });
  } catch {
    // Non-blocking best-effort analytics
  }
}

export async function createAdminNotification(params: {
  title: string;
  message: string;
  link?: string;
}) {
  try {
    await prisma.notification.create({
      data: {
        userId: null,
        channel: "IN_APP",
        title: params.title,
        message: params.message,
        link: params.link ?? null,
      },
    });
  } catch {
    // Non-blocking
  }
}
