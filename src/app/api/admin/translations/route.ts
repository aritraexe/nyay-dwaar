import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { logAudit, requirePermission, verifySameOrigin } from "@/lib/auth";

export async function GET(request: Request) {
  const gate = await requirePermission("translations.manage");
  if ("errorResponse" in gate) return gate.errorResponse;

  const { searchParams } = new URL(request.url);
  const locale = searchParams.get("locale") || "hi";
  const status = searchParams.get("status") || "ALL";

  const [translations, services] = await Promise.all([
    prisma.translation.findMany({
      where: {
        locale,
        ...(status !== "ALL" ? { status } : {}),
      },
      orderBy: [{ entityType: "asc" }, { fieldKey: "asc" }],
    }),
    prisma.legalService.findMany({ select: { id: true, title: true, slug: true, shortSummary: true } }),
  ]);

  const svcMap = new Map(services.map((s) => [s.id, s]));
  const enriched = translations.map((t) => ({
    ...t,
    sourceLabel: svcMap.get(t.entityId)?.title ?? t.entityId,
    sourceText:
      t.fieldKey === "title"
        ? svcMap.get(t.entityId)?.title ?? ""
        : t.fieldKey === "shortSummary"
        ? svcMap.get(t.entityId)?.shortSummary ?? ""
        : "",
  }));

  return NextResponse.json({ translations: enriched });
}

const patchSchema = z.object({
  id: z.string().min(1),
  value: z.string().trim().min(1).max(6000),
  status: z.enum(["COMPLETE", "INCOMPLETE", "DRAFT_PENDING_REVIEW", "APPROVED", "NEEDS_UPDATE"]),
});

export async function PATCH(request: Request) {
  if (!(await verifySameOrigin())) return NextResponse.json({ error: "Invalid origin." }, { status: 403 });
  const gate = await requirePermission("translations.manage");
  if ("errorResponse" in gate) return gate.errorResponse;

  const parsed = patchSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Invalid translation payload." }, { status: 400 });

  if (parsed.data.status === "APPROVED") {
    const revGate = await requirePermission("content.review_legal");
    if ("errorResponse" in revGate) return revGate.errorResponse;
  }

  const updated = await prisma.translation.update({
    where: { id: parsed.data.id },
    data: {
      value: parsed.data.value,
      status: parsed.data.status,
      ...(parsed.data.status === "APPROVED"
        ? { reviewedByLabel: gate.session.user.fullName, reviewedAt: new Date() }
        : {}),
    },
  });

  await logAudit({ actorUserId: gate.session.user.id, actorLabel: gate.session.user.email, action: "translation.updated", entityType: "TRANSLATION", entityId: updated.id, metadata: { locale: updated.locale, status: updated.status } });
  return NextResponse.json({ ok: true, translation: updated });
}
