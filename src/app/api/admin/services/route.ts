import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { logAudit, requirePermission, verifySameOrigin } from "@/lib/auth";
import { slugify } from "@/lib/validation";

export async function GET() {
  const gate = await requirePermission("content.read");
  if ("errorResponse" in gate) return gate.errorResponse;

  const [services, categories] = await Promise.all([
    prisma.legalService.findMany({
      include: { category: true, _count: { select: { faqs: true, enquiries: true } } },
      orderBy: [{ sortOrder: "asc" }, { title: "asc" }],
    }),
    prisma.serviceCategory.findMany({ orderBy: { sortOrder: "asc" } }),
  ]);
  return NextResponse.json({ services, categories });
}

const upsertSchema = z.object({
  id: z.string().optional(),
  title: z.string().trim().min(2).max(160),
  slug: z.string().trim().optional(),
  code: z.string().trim().max(24).optional(),
  categoryId: z.string().min(1),
  layoutVariant: z.enum(["CHAMBER", "BRIEF", "PROCEDURAL", "ADVISORY"]).default("CHAMBER"),
  shortSummary: z.string().trim().min(10).max(500),
  overview: z.string().trim().min(10).max(6000),
  jurisdictionNote: z.string().max(1500).optional().default(""),
  status: z.enum(["DRAFT", "PUBLISHED", "ARCHIVED"]).optional(),
  isFeatured: z.boolean().optional(),
  needsLegalReview: z.boolean().optional(),
  legalReviewerNote: z.string().max(600).optional(),
  sortOrder: z.number().int().min(0).max(9999).optional(),
  seoTitle: z.string().max(180).optional(),
  seoDescription: z.string().max(320).optional(),
});

export async function POST(request: Request) {
  if (!(await verifySameOrigin())) return NextResponse.json({ error: "Invalid origin." }, { status: 403 });
  const gate = await requirePermission("content.write");
  if ("errorResponse" in gate) return gate.errorResponse;

  const parsed = upsertSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Invalid service fields.", fields: parsed.error.flatten().fieldErrors }, { status: 400 });

  const d = parsed.data;
  const slug = slugify(d.slug || d.title);
  const service = await prisma.legalService.create({
    data: {
      title: d.title,
      slug,
      code: d.code || `ND-NEW`,
      categoryId: d.categoryId,
      layoutVariant: d.layoutVariant,
      shortSummary: d.shortSummary,
      overview: d.overview,
      jurisdictionNote: d.jurisdictionNote,
      status: "DRAFT", // New services start as DRAFT until published
      isFeatured: d.isFeatured ?? false,
      needsLegalReview: true,
      sortOrder: d.sortOrder ?? 99,
      seoTitle: d.seoTitle || `${d.title} | Nyay Dwaar`,
      seoDescription: d.seoDescription || d.shortSummary,
    },
  });

  await prisma.contentRevision.create({
    data: { entityType: "SERVICE", entityId: service.id, version: 1, snapshotJson: JSON.stringify(service), summary: "Created service", authorUserId: gate.session.user.id },
  });
  await logAudit({ actorUserId: gate.session.user.id, actorLabel: gate.session.user.email, action: "service.created", entityType: "SERVICE", entityId: service.id, metadata: { slug: service.slug } });
  return NextResponse.json({ ok: true, service }, { status: 201 });
}

export async function PATCH(request: Request) {
  if (!(await verifySameOrigin())) return NextResponse.json({ error: "Invalid origin." }, { status: 403 });
  const gate = await requirePermission("content.write");
  if ("errorResponse" in gate) return gate.errorResponse;

  const body = await request.json().catch(() => null);
  if (!body?.id) return NextResponse.json({ error: "Service ID required." }, { status: 400 });

  const existing = await prisma.legalService.findUnique({ where: { id: body.id } });
  if (!existing) return NextResponse.json({ error: "Service not found." }, { status: 404 });

  // Publish state changes require content.publish permission
  if (body.status && body.status !== existing.status) {
    const pubGate = await requirePermission("content.publish");
    if ("errorResponse" in pubGate) return pubGate.errorResponse;
  }
  // Legal review sign-off requires content.review_legal permission
  let legalReviewedAt = existing.legalReviewedAt;
  if (body.needsLegalReview === false && existing.needsLegalReview === true) {
    const revGate = await requirePermission("content.review_legal");
    if ("errorResponse" in revGate) return revGate.errorResponse;
    legalReviewedAt = new Date();
  }

  const updated = await prisma.legalService.update({
    where: { id: existing.id },
    data: {
      ...(body.title ? { title: String(body.title).trim().slice(0, 160) } : {}),
      ...(body.categoryId ? { categoryId: String(body.categoryId) } : {}),
      ...(body.layoutVariant ? { layoutVariant: String(body.layoutVariant) } : {}),
      ...(body.shortSummary ? { shortSummary: String(body.shortSummary).trim().slice(0, 500) } : {}),
      ...(body.overview ? { overview: String(body.overview).trim().slice(0, 6000) } : {}),
      ...(body.jurisdictionNote !== undefined ? { jurisdictionNote: String(body.jurisdictionNote).slice(0, 1500) } : {}),
      ...(body.status ? { status: String(body.status) } : {}),
      ...(typeof body.isFeatured === "boolean" ? { isFeatured: body.isFeatured } : {}),
      ...(typeof body.needsLegalReview === "boolean" ? { needsLegalReview: body.needsLegalReview, legalReviewedAt } : {}),
      ...(body.legalReviewerNote !== undefined ? { legalReviewerNote: String(body.legalReviewerNote).slice(0, 600) } : {}),
      ...(Number.isInteger(body.sortOrder) ? { sortOrder: body.sortOrder } : {}),
      ...(body.seoTitle !== undefined ? { seoTitle: String(body.seoTitle).slice(0, 180) } : {}),
      ...(body.seoDescription !== undefined ? { seoDescription: String(body.seoDescription).slice(0, 320) } : {}),
    },
  });

  const revCount = await prisma.contentRevision.count({ where: { entityType: "SERVICE", entityId: existing.id } });
  await prisma.contentRevision.create({
    data: {
      entityType: "SERVICE",
      entityId: existing.id,
      version: revCount + 1,
      snapshotJson: JSON.stringify(updated),
      summary: `Updated by ${gate.session.user.fullName}`,
      authorUserId: gate.session.user.id,
    },
  });
  await logAudit({ actorUserId: gate.session.user.id, actorLabel: gate.session.user.email, action: "service.updated", entityType: "SERVICE", entityId: existing.id, metadata: { slug: updated.slug, status: updated.status } });
  return NextResponse.json({ ok: true, service: updated });
}
