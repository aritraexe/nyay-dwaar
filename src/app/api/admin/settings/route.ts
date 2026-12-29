import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { logAudit, requirePermission, verifySameOrigin } from "@/lib/auth";

export async function GET() {
  const gate = await requirePermission("settings.manage");
  if ("errorResponse" in gate) return gate.errorResponse;
  const [settings, checklist, locations, redirects] = await Promise.all([
    prisma.siteSettings.findUnique({ where: { id: "default" } }),
    prisma.setupChecklistItem.findMany({ orderBy: { sortOrder: "asc" } }),
    prisma.officeLocation.findMany({ orderBy: { sortOrder: "asc" } }),
    prisma.redirectRule.findMany({ orderBy: { createdAt: "desc" } }),
  ]);
  return NextResponse.json({ settings, checklist, locations, redirects });
}

export async function PATCH(request: Request) {
  if (!(await verifySameOrigin())) return NextResponse.json({ error: "Invalid origin." }, { status: 403 });
  const body = await request.json().catch(() => null);

  if (body?.kind === "CHECKLIST" && body.id) {
    const gate = await requirePermission("settings.manage");
    if ("errorResponse" in gate) return gate.errorResponse;
    const item = await prisma.setupChecklistItem.update({
      where: { id: body.id },
      data: {
        isCompleted: Boolean(body.isCompleted),
        verifiedBy: body.isCompleted ? gate.session.user.fullName : null,
        completedAt: body.isCompleted ? new Date() : null,
      },
    });
    await logAudit({ actorUserId: gate.session.user.id, actorLabel: gate.session.user.email, action: "checklist.updated", entityType: "CHECKLIST", entityId: item.id, metadata: { key: item.key, isCompleted: item.isCompleted } });
    return NextResponse.json({ ok: true, item });
  }

  if (body?.kind === "REDIRECT") {
    const gate = await requirePermission("seo.manage");
    if ("errorResponse" in gate) return gate.errorResponse;
    const src = String(body.sourcePath || "").trim();
    const tgt = String(body.targetPath || "").trim();
    if (!src.startsWith("/") || !tgt.startsWith("/")) {
      return NextResponse.json({ error: "Source and target paths must start with /." }, { status: 400 });
    }
    const rule = await prisma.redirectRule.upsert({
      where: { sourcePath: src },
      update: { targetPath: tgt, statusCode: body.statusCode === 302 ? 302 : 301, isActive: Boolean(body.isActive ?? true), note: String(body.note || "").slice(0, 200) },
      create: { sourcePath: src, targetPath: tgt, statusCode: body.statusCode === 302 ? 302 : 301, note: String(body.note || "").slice(0, 200) },
    });
    return NextResponse.json({ ok: true, rule });
  }

  if (body?.kind === "LOCATION" && body.id) {
    const gate = await requirePermission("settings.manage");
    if ("errorResponse" in gate) return gate.errorResponse;
    const isPlaceholder = Boolean(body.isPlaceholder);
    if (body.isPublished && isPlaceholder) {
      return NextResponse.json({ error: "Mark the office address as verified (non-placeholder) before publishing." }, { status: 400 });
    }
    const loc = await prisma.officeLocation.update({
      where: { id: body.id },
      data: {
        ...(body.label ? { label: String(body.label).slice(0, 120) } : {}),
        ...(body.city ? { city: String(body.city).slice(0, 80) } : {}),
        ...(body.state ? { state: String(body.state).slice(0, 80) } : {}),
        ...(body.addressLine ? { addressLine: String(body.addressLine).slice(0, 300) } : {}),
        ...(body.phone !== undefined ? { phone: String(body.phone).slice(0, 40) } : {}),
        ...(body.email !== undefined ? { email: String(body.email).slice(0, 140) } : {}),
        ...(body.hours !== undefined ? { hours: String(body.hours).slice(0, 140) } : {}),
        isPlaceholder,
        isPublished: Boolean(body.isPublished),
      },
    });
    return NextResponse.json({ ok: true, location: loc });
  }

  const gate = await requirePermission("settings.manage");
  if ("errorResponse" in gate) return gate.errorResponse;

  // Guard unlocking production publish if required checklist items remain incomplete
  if (body?.productionPublishLock === false) {
    const incomplete = await prisma.setupChecklistItem.count({ where: { isRequired: true, isCompleted: false } });
    if (incomplete > 0) {
      return NextResponse.json(
        { error: `Cannot release production publish lock: ${incomplete} required setup checklist items remain incomplete.` },
        { status: 400 }
      );
    }
  }

  const allowedAccent = new Set(["oxblood", "terracotta", "slate", "bronze"]);
  const updated = await prisma.siteSettings.update({
    where: { id: "default" },
    data: {
      ...(body?.brandName ? { brandName: String(body.brandName).slice(0, 80) } : {}),
      ...(body?.brandTagline ? { brandTagline: String(body.brandTagline).slice(0, 160) } : {}),
      ...(body?.legalEntityName !== undefined ? { legalEntityName: String(body.legalEntityName).slice(0, 160) } : {}),
      ...(body?.founderInfo !== undefined ? { founderInfo: String(body.founderInfo).slice(0, 240) } : {}),
      ...(body?.barRegistrationNote !== undefined ? { barRegistrationNote: String(body.barRegistrationNote).slice(0, 240) } : {}),
      ...(body?.primaryEmail !== undefined ? { primaryEmail: String(body.primaryEmail).slice(0, 160) } : {}),
      ...(body?.primaryPhone !== undefined ? { primaryPhone: String(body.primaryPhone).slice(0, 50) } : {}),
      ...(body?.businessHours !== undefined ? { businessHours: String(body.businessHours).slice(0, 160) } : {}),
      ...(body?.whatsappNumber !== undefined ? { whatsappNumber: String(body.whatsappNumber).replace(/[^\d+]/g, "").slice(0, 20) } : {}),
      ...(typeof body?.whatsappEnabled === "boolean" ? { whatsappEnabled: body.whatsappEnabled } : {}),
      ...(body?.logoLightUrl ? { logoLightUrl: String(body.logoLightUrl).slice(0, 300) } : {}),
      ...(body?.defaultTheme === "dark" || body?.defaultTheme === "light" ? { defaultTheme: body.defaultTheme } : {}),
      ...(typeof body?.allowThemeToggle === "boolean" ? { allowThemeToggle: body.allowThemeToggle } : {}),
      ...(typeof body?.bciGateEnabled === "boolean" ? { bciGateEnabled: body.bciGateEnabled } : {}),
      ...(typeof body?.announcementEnabled === "boolean" ? { announcementEnabled: body.announcementEnabled } : {}),
      ...(body?.announcementText !== undefined ? { announcementText: String(body.announcementText).slice(0, 240) } : {}),
      ...(typeof body?.productionPublishLock === "boolean" ? { productionPublishLock: body.productionPublishLock } : {}),
      ...(body?.accentToken && allowedAccent.has(body.accentToken) ? { accentToken: body.accentToken } : {}),
      ...(body?.domainUrl !== undefined ? { domainUrl: String(body.domainUrl).slice(0, 200) } : {}),
    },
  });

  await logAudit({ actorUserId: gate.session.user.id, actorLabel: gate.session.user.email, action: "settings.updated", entityType: "SETTINGS", metadata: { accentToken: updated.accentToken, bciGateEnabled: updated.bciGateEnabled } });
  return NextResponse.json({ ok: true, settings: updated });
}
