import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { logAudit, requirePermission, verifySameOrigin } from "@/lib/auth";
import { slugify } from "@/lib/validation";

export async function GET() {
  const gate = await requirePermission("content.read");
  if ("errorResponse" in gate) return gate.errorResponse;
  const [articles, categories] = await Promise.all([
    prisma.article.findMany({ include: { category: true, authorAdvocate: { select: { id: true, fullName: true } } }, orderBy: { updatedAt: "desc" } }),
    prisma.articleCategory.findMany(),
  ]);
  return NextResponse.json({ articles, categories });
}

const createSchema = z.object({
  title: z.string().trim().min(4).max(200),
  slug: z.string().optional(),
  categoryId: z.string().min(1),
  kind: z.enum(["EDUCATIONAL", "LEGAL_UPDATE", "GUIDE"]).default("EDUCATIONAL"),
  excerpt: z.string().trim().min(10).max(500),
  contentMarkdown: z.string().trim().min(20).max(20000),
  readingMinutes: z.number().int().min(1).max(60).default(5),
  isFeatured: z.boolean().optional().default(false),
});

export async function POST(request: Request) {
  if (!(await verifySameOrigin())) return NextResponse.json({ error: "Invalid origin." }, { status: 403 });
  const gate = await requirePermission("content.write");
  if ("errorResponse" in gate) return gate.errorResponse;
  const parsed = createSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Invalid article fields." }, { status: 400 });

  const d = parsed.data;
  const article = await prisma.article.create({
    data: {
      title: d.title,
      slug: slugify(d.slug || d.title),
      categoryId: d.categoryId,
      kind: d.kind,
      excerpt: d.excerpt,
      contentMarkdown: d.contentMarkdown,
      readingMinutes: d.readingMinutes,
      isFeatured: d.isFeatured,
      status: "DRAFT",
      needsLegalReview: true,
      seoTitle: `${d.title} | Nyay Dwaar Knowledge Centre`,
      seoDescription: d.excerpt,
    },
  });
  await logAudit({ actorUserId: gate.session.user.id, actorLabel: gate.session.user.email, action: "article.created", entityType: "ARTICLE", entityId: article.id });
  return NextResponse.json({ ok: true, article }, { status: 201 });
}

export async function PATCH(request: Request) {
  if (!(await verifySameOrigin())) return NextResponse.json({ error: "Invalid origin." }, { status: 403 });
  const gate = await requirePermission("content.write");
  if ("errorResponse" in gate) return gate.errorResponse;
  const body = await request.json().catch(() => null);
  if (!body?.id) return NextResponse.json({ error: "Article ID required." }, { status: 400 });

  const existing = await prisma.article.findUnique({ where: { id: body.id } });
  if (!existing) return NextResponse.json({ error: "Article not found." }, { status: 404 });

  if (body.status && body.status !== existing.status) {
    const pubGate = await requirePermission("content.publish");
    if ("errorResponse" in pubGate) return pubGate.errorResponse;
  }

  const nextStatus = body.status ? String(body.status) : existing.status;
  const updated = await prisma.article.update({
    where: { id: existing.id },
    data: {
      ...(body.title ? { title: String(body.title).trim().slice(0, 200) } : {}),
      ...(body.excerpt ? { excerpt: String(body.excerpt).trim().slice(0, 500) } : {}),
      ...(body.contentMarkdown ? { contentMarkdown: String(body.contentMarkdown).slice(0, 20000) } : {}),
      ...(typeof body.isFeatured === "boolean" ? { isFeatured: body.isFeatured } : {}),
      ...(typeof body.needsLegalReview === "boolean" ? { needsLegalReview: body.needsLegalReview } : {}),
      status: nextStatus,
      ...(nextStatus === "PUBLISHED" && !existing.publishedAt ? { publishedAt: new Date() } : {}),
      revisedAt: new Date(),
    },
  });
  await logAudit({ actorUserId: gate.session.user.id, actorLabel: gate.session.user.email, action: "article.updated", entityType: "ARTICLE", entityId: existing.id, metadata: { status: nextStatus } });
  return NextResponse.json({ ok: true, article: updated });
}
