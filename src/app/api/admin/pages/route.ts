import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { logAudit, requirePermission, verifySameOrigin } from "@/lib/auth";

export async function GET() {
  const gate = await requirePermission("content.read");
  if ("errorResponse" in gate) return gate.errorResponse;
  const [pages, navItems, faqs] = await Promise.all([
    prisma.page.findMany({ orderBy: { sortOrder: "asc" } }),
    prisma.navigationItem.findMany({ orderBy: [{ menu: "asc" }, { sortOrder: "asc" }] }),
    prisma.faq.findMany({ where: { serviceId: null }, orderBy: { sortOrder: "asc" } }),
  ]);
  return NextResponse.json({ pages, navItems, faqs });
}

export async function PATCH(request: Request) {
  if (!(await verifySameOrigin())) return NextResponse.json({ error: "Invalid origin." }, { status: 403 });
  const gate = await requirePermission("content.write");
  if ("errorResponse" in gate) return gate.errorResponse;

  const body = await request.json().catch(() => null);
  if (body?.kind === "NAV" && body.id) {
    const updated = await prisma.navigationItem.update({
      where: { id: body.id },
      data: {
        ...(body.label ? { label: String(body.label).slice(0, 80) } : {}),
        ...(body.href ? { href: String(body.href).slice(0, 200) } : {}),
        ...(typeof body.isVisible === "boolean" ? { isVisible: body.isVisible } : {}),
        ...(Number.isInteger(body.sortOrder) ? { sortOrder: body.sortOrder } : {}),
      },
    });
    return NextResponse.json({ ok: true, navItem: updated });
  }

  if (!body?.id) return NextResponse.json({ error: "Page ID required." }, { status: 400 });
  const existing = await prisma.page.findUnique({ where: { id: body.id } });
  if (!existing) return NextResponse.json({ error: "Page not found." }, { status: 404 });

  const updated = await prisma.page.update({
    where: { id: existing.id },
    data: {
      ...(body.title ? { title: String(body.title).slice(0, 200) } : {}),
      ...(body.subtitle !== undefined ? { subtitle: String(body.subtitle).slice(0, 500) } : {}),
      ...(body.bodyMarkdown !== undefined ? { bodyMarkdown: String(body.bodyMarkdown).slice(0, 20000) } : {}),
      ...(body.seoTitle !== undefined ? { seoTitle: String(body.seoTitle).slice(0, 180) } : {}),
      ...(body.seoDescription !== undefined ? { seoDescription: String(body.seoDescription).slice(0, 320) } : {}),
      ...(typeof body.noIndex === "boolean" ? { noIndex: body.noIndex } : {}),
      ...(typeof body.needsLegalReview === "boolean" ? { needsLegalReview: body.needsLegalReview } : {}),
    },
  });

  await logAudit({ actorUserId: gate.session.user.id, actorLabel: gate.session.user.email, action: "page.updated", entityType: "PAGE", entityId: existing.id, metadata: { slug: existing.slug } });
  return NextResponse.json({ ok: true, page: updated });
}
